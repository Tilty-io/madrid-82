import {
    OPACITY_PAINT_PROPERTIES_BY_TYPE,
    getThemeColor,
} from './map-config.js';
import { clampLayerOpacity } from './formatters.js';

/**
 * Multiplie l'opacité de base par l'opacité globale.
 * @param {number | Array} baseValue Valeur paint MapLibre d'origine.
 * @param {number} opacity Opacité globale.
 * @returns {number | Array} Valeur MapLibre prête à appliquer.
 */
export function buildOpacityPaintValue(baseValue, opacity) {
    const safeOpacity = clampLayerOpacity(opacity);

    if (typeof baseValue === 'number') {
        return baseValue * safeOpacity;
    }

    return ['*', baseValue, safeOpacity];
}

/**
 * Construit une lecture MapLibre insensible à la casse à partir des variantes détectées.
 * @param {string[]} fields Noms de propriétés dans leur ordre d'apparition.
 * @returns {Array} Expression MapLibre.
 */
export function buildPropertyExpression(fields) {
    const propertyExpressions = fields.map((field) => ['get', field]);

    if (propertyExpressions.length === 1) {
        return propertyExpressions[0];
    }

    return ['coalesce', ...propertyExpressions, ''];
}

/**
 * Construit l'expression MapLibre qui colore une couche par catégorie.
 * @param {object} layer Couche normalisée.
 * @returns {string | Array} Couleur simple ou expression `match`.
 */
export function buildCategoricalColorExpression(layer) {
    const fields = layer.categoricalProperties?.length
        ? layer.categoricalProperties
        : [layer.categoricalProperty].filter(Boolean);

    if (fields.length === 0 || !layer.legend?.items?.length) {
        return layer.baseColor;
    }

    return [
        'match',
        buildPropertyExpression(fields),
        ...layer.legend.items.flatMap((item) => [item.value, item.color]),
        layer.fallbackColor,
    ];
}

/**
 * Construit l'expression MapLibre qui réutilise une couleur portée par le GeoJSON.
 * @param {object} layer Couche normalisée.
 * @returns {string | Array} Couleur simple ou expression `match`.
 */
export function buildGeoJsonColorExpression(layer) {
    const fields = layer.geoJsonColorProperties?.length
        ? layer.geoJsonColorProperties
        : [layer.geoJsonColorProperty].filter(Boolean);

    if (fields.length === 0 || !layer.geoJsonColorItems?.length) {
        return layer.baseColor;
    }

    return [
        'match',
        ['to-string', buildPropertyExpression(fields)],
        ...layer.geoJsonColorItems.flatMap((item) => [String(item.value), item.color]),
        layer.baseColor || layer.fallbackColor,
    ];
}

/**
 * Construit l'expression de couleur principale d'une couche.
 * @param {object} layer Couche normalisée.
 * @returns {string | Array} Couleur simple ou expression MapLibre.
 */
export function buildLayerColorExpression(layer) {
    if (layer.categoricalProperty) {
        return buildCategoricalColorExpression(layer);
    }

    return buildGeoJsonColorExpression(layer);
}

/**
 * Retire le canal alpha d'une couleur sans modifier sa teinte.
 * @param {unknown} color Couleur CSS normalisée.
 * @param {string} fallback Couleur opaque de secours.
 * @returns {string} Couleur CSS opaque.
 */
export function buildOpaqueColor(color, fallback) {
    const value = String(color || '').trim();

    if (value.toLowerCase() === 'transparent') {
        return fallback;
    }

    const shortHex = value.match(/^#?([\da-f]{3})[\da-f]$/i);
    const longHex = value.match(/^#?([\da-f]{6})[\da-f]{2}$/i);

    if (shortHex) {
        return `#${shortHex[1]}`;
    }

    if (longHex) {
        return `#${longHex[1]}`;
    }

    const commaAlpha = value.match(/^(rgba|hsla)\((.*)\)$/i);

    if (commaAlpha) {
        const components = commaAlpha[2].split(',');

        if (components.length === 4) {
            return `${commaAlpha[1].slice(0, -1)}(${components.slice(0, 3).join(',')})`;
        }
    }

    if (/^(?:rgb|hsl)a?\(/i.test(value) && /\//.test(value)) {
        return value.replace(/\s*\/\s*[^)]+(?=\))/, '');
    }

    return value || fallback;
}

/** Luminance maximale conservée pour un contour issu d'une couleur très claire. */
const MAX_POLYGON_OUTLINE_LUMINANCE = 0.32;

/** Seuil à partir duquel une couleur est considérée comme trop claire pour un contour. */
const LIGHT_POLYGON_COLOR_LUMINANCE = 0.55;

/**
 * Convertit une couleur CSS opaque en composantes RVB grâce au moteur du navigateur.
 * @param {string} color Couleur CSS valide.
 * @returns {{ red: number, green: number, blue: number } | null} Composantes RVB ou `null`.
 */
function parseCssColorToRgb(color) {
    if (typeof document === 'undefined') {
        return null;
    }

    const context = document.createElement('canvas').getContext('2d');

    if (!context) {
        return null;
    }

    context.fillStyle = color;

    const normalizedColor = context.fillStyle;
    const hexMatch = normalizedColor.match(/^#([\da-f]{6})$/i);

    if (hexMatch) {
        return {
            red: Number.parseInt(hexMatch[1].slice(0, 2), 16),
            green: Number.parseInt(hexMatch[1].slice(2, 4), 16),
            blue: Number.parseInt(hexMatch[1].slice(4, 6), 16),
        };
    }

    const rgbMatch = normalizedColor.match(
        /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i,
    );

    if (!rgbMatch) {
        return null;
    }

    return {
        red: Number(rgbMatch[1]),
        green: Number(rgbMatch[2]),
        blue: Number(rgbMatch[3]),
    };
}

/**
 * Calcule la luminance relative d'une couleur selon la formule WCAG.
 * @param {{ red: number, green: number, blue: number }} color Composantes RVB.
 * @returns {number} Luminance comprise entre 0 et 1.
 */
function getRelativeLuminance({ red, green, blue }) {
    const toLinear = (component) => {
        const value = component / 255;

        return value <= 0.04045
            ? value / 12.92
            : ((value + 0.055) / 1.055) ** 2.4;
    };

    return (0.2126 * toLinear(red))
        + (0.7152 * toLinear(green))
        + (0.0722 * toLinear(blue));
}

/**
 * Sérialise des composantes RVB sous forme hexadécimale opaque.
 * @param {{ red: number, green: number, blue: number }} color Composantes RVB.
 * @returns {string} Couleur hexadécimale.
 */
function rgbToHex({ red, green, blue }) {
    const componentToHex = (component) => Math.round(component)
        .toString(16)
        .padStart(2, '0');

    return `#${componentToHex(red)}${componentToHex(green)}${componentToHex(blue)}`;
}

/**
 * Assombrit uniquement les couleurs trop claires pour garantir un contour visible.
 * @param {unknown} color Couleur CSS normalisée.
 * @param {string} fallback Couleur opaque de secours.
 * @returns {string} Couleur de contour opaque et suffisamment contrastée.
 */
export function buildPolygonOutlineColor(color, fallback) {
    const opaqueColor = buildOpaqueColor(color, fallback);
    const rgbColor = parseCssColorToRgb(opaqueColor);

    if (!rgbColor || getRelativeLuminance(rgbColor) <= LIGHT_POLYGON_COLOR_LUMINANCE) {
        return opaqueColor;
    }

    let minimumFactor = 0;
    let maximumFactor = 1;

    for (let iteration = 0; iteration < 12; iteration += 1) {
        const factor = (minimumFactor + maximumFactor) / 2;
        const candidate = {
            red: rgbColor.red * factor,
            green: rgbColor.green * factor,
            blue: rgbColor.blue * factor,
        };

        if (getRelativeLuminance(candidate) > MAX_POLYGON_OUTLINE_LUMINANCE) {
            maximumFactor = factor;
        } else {
            minimumFactor = factor;
        }
    }

    return rgbToHex({
        red: rgbColor.red * minimumFactor,
        green: rgbColor.green * minimumFactor,
        blue: rgbColor.blue * minimumFactor,
    });
}

/**
 * Construit la couleur opaque utilisée pour les contours de polygones.
 * @param {object} layer Couche normalisée.
 * @returns {string | Array} Couleur simple ou expression MapLibre.
 */
export function buildPolygonOutlineColorExpression(layer) {
    const fallback = layer.fallbackColor || getThemeColor('--color-base-content');
    const categoricalFields = layer.categoricalProperties?.length
        ? layer.categoricalProperties
        : [layer.categoricalProperty].filter(Boolean);
    const colorFields = layer.geoJsonColorProperties?.length
        ? layer.geoJsonColorProperties
        : [layer.geoJsonColorProperty].filter(Boolean);

    if (categoricalFields.length > 0 && layer.legend?.items?.length) {
        return [
            'match',
            buildPropertyExpression(categoricalFields),
            ...layer.legend.items.flatMap((item) => [
                item.value,
                buildPolygonOutlineColor(item.color, fallback),
            ]),
            fallback,
        ];
    }

    if (colorFields.length > 0 && layer.geoJsonColorItems?.length) {
        return [
            'match',
            ['to-string', buildPropertyExpression(colorFields)],
            ...layer.geoJsonColorItems.flatMap((item) => [
                String(item.value),
                buildPolygonOutlineColor(item.color, fallback),
            ]),
            fallback,
        ];
    }

    return fallback;
}

/**
 * Service dédié aux opérations MapLibre sur les couches métier.
 */
export class MapLayerService {
    /**
     * @param {object} options Dépendances injectées.
     * @param {() => import('maplibre-gl').Map | null} options.getMap Accès à la carte.
     * @param {(layer: object, event: object) => void} options.onOpenFeatureInfo Handler de clic.
     * @param {() => void} options.onMoveSelectedFeatureLayersToTop Restaure la surbrillance.
     */
    constructor({ getMap, onOpenFeatureInfo, onMoveSelectedFeatureLayersToTop }) {
        this.getMap = getMap;
        this.onOpenFeatureInfo = onOpenFeatureInfo;
        this.onMoveSelectedFeatureLayersToTop = onMoveSelectedFeatureLayersToTop;
    }

    /**
     * Retourne la carte courante ou échoue clairement.
     * @returns {import('maplibre-gl').Map} Carte MapLibre active.
     */
    requireMap() {
        const map = this.getMap();

        if (!map) {
            throw new Error("La carte n'est pas encore initialisée.");
        }

        return map;
    }

    /**
     * Ajoute une couche métier complète à MapLibre.
     * @param {object} layer Couche normalisée.
     * @param {GeoJSON.FeatureCollection} geojson Données à exposer.
     * @param {object[]} layers Collection Alpine à mettre à jour.
     * @param {number} index Position à remplacer.
     * @returns {void}
     */
    addRuntimeLayer(layer, geojson, layers, index = layers.length) {
        const map = this.requireMap();

        if (map.getSource(layer.sourceId)) {
            layer.geojson = geojson;
            layer.isLoading = false;
            layers.splice(index, 1, layer);
            this.setLayerVisibility(layer);

            return;
        }

        layer.geojson = geojson;

        map.addSource(layer.sourceId, {
            type: 'geojson',
            data: geojson,
            generateId: true,
        });

        const visibility = layer.enabled ? 'visible' : 'none';
        const colorExpression = buildLayerColorExpression(layer);
        const polygonOutlineColorExpression = buildPolygonOutlineColorExpression(layer);

        if (layer.geometryGroups.includes('polygon')) {
            this.addMapLayer(layer, {
                id: `${layer.mapId}-fill`,
                type: 'fill',
                source: layer.sourceId,
                filter: ['==', ['geometry-type'], 'Polygon'],
                layout: { visibility },
                paint: {
                    'fill-color': colorExpression,
                    'fill-opacity': layer.categoricalProperty || layer.geoJsonColorProperty ? 0.52 : 0.18,
                },
            });

            this.addMapLayer(layer, {
                id: `${layer.mapId}-outline`,
                type: 'line',
                source: layer.sourceId,
                filter: ['==', ['geometry-type'], 'Polygon'],
                layout: { visibility },
                paint: {
                    'line-color': polygonOutlineColorExpression,
                    'line-opacity': 1,
                    'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1, 13, 2],
                },
            });

            layer.interactiveLayerIds.push(`${layer.mapId}-fill`);

            if (layer.labelFields.length > 0) {
                this.addLabelLayer(layer, {
                    id: `${layer.mapId}-polygon-label`,
                    visibility,
                    geometryType: 'Polygon',
                });
            }
        }

        if (layer.geometryGroups.includes('line')) {
            this.addMapLayer(layer, {
                id: `${layer.mapId}-line`,
                type: 'line',
                source: layer.sourceId,
                filter: ['==', ['geometry-type'], 'LineString'],
                layout: {
                    visibility,
                    'line-cap': 'round',
                    'line-join': 'round',
                },
                paint: {
                    'line-color': colorExpression,
                    'line-opacity': 0.9,
                    'line-width': ['interpolate', ['linear'], ['zoom'], 8, 2, 13, 5],
                },
            });

            layer.interactiveLayerIds.push(`${layer.mapId}-line`);
        }

        if (layer.geometryGroups.includes('point')) {
            this.addMapLayer(layer, {
                id: `${layer.mapId}-point`,
                type: 'circle',
                source: layer.sourceId,
                filter: ['==', ['geometry-type'], 'Point'],
                layout: { visibility },
                paint: {
                    'circle-color': colorExpression,
                    'circle-radius': ['interpolate', ['linear'], ['zoom'], 9, 5, 14, 9],
                    'circle-stroke-color': getThemeColor('--color-base-100'),
                    'circle-stroke-width': 2,
                },
            });

            layer.interactiveLayerIds.push(`${layer.mapId}-point`);

            if (layer.labelFields.length > 0) {
                this.addLabelLayer(layer, {
                    id: `${layer.mapId}-point-label`,
                    visibility,
                    geometryType: 'Point',
                    textAnchor: 'top',
                    textOffset: [0, 1],
                    allowOverlap: true,
                });
            }
        }

        layers.splice(index, 1, layer);
        this.addFeatureInfoHandlers(layer);
        this.onMoveSelectedFeatureLayersToTop();
    }

    /**
     * Ajoute une couche de texte alimentée par la propriété GeoJSON `label`.
     * @param {object} layer Couche métier.
     * @param {object} options Options du libellé.
     * @param {string} options.id Identifiant MapLibre.
     * @param {'visible' | 'none'} options.visibility Visibilité initiale.
     * @param {'Point' | 'Polygon'} options.geometryType Type de géométrie ciblé.
     * @param {string} [options.textAnchor='center'] Ancrage du texte.
     * @param {number[]} [options.textOffset=[0, 0]] Décalage du texte.
     * @param {boolean} [options.allowOverlap=false] Autorisation du chevauchement.
     * @returns {void}
     */
    addLabelLayer(layer, {
        id,
        visibility,
        geometryType,
        textAnchor = 'center',
        textOffset = [0, 0],
        allowOverlap = false,
    }) {
        const labelExpression = [
            'to-string',
            ['coalesce', ...layer.labelFields.map((field) => ['get', field]), ''],
        ];
        const labelFilter = [
            'any',
            ...layer.labelFields.map((field) => ['has', field]),
        ];

        this.addMapLayer(layer, {
            id,
            type: 'symbol',
            source: layer.sourceId,
            filter: [
                'all',
                ['==', ['geometry-type'], geometryType],
                labelFilter,
            ],
            layout: {
                visibility,
                'text-field': labelExpression,
                'text-font': ['Open Sans Semibold'],
                'text-size': 12,
                'text-anchor': textAnchor,
                'text-offset': textOffset,
                'text-allow-overlap': allowOverlap,
            },
            paint: {
                'text-color': getThemeColor('--color-base-content'),
                'text-halo-color': getThemeColor('--color-base-100'),
                'text-halo-width': 1.4,
            },
        });
    }

    /**
     * Ajoute une sous-couche MapLibre.
     * @param {object} layer Couche métier.
     * @param {object} mapLayer Définition MapLibre.
     * @returns {void}
     */
    addMapLayer(layer, mapLayer) {
        const map = this.requireMap();

        if (map.getLayer(mapLayer.id)) {
            return;
        }

        this.registerLayerOpacityPaintProperties(layer, mapLayer);
        map.addLayer(mapLayer);
        layer.mapLayerIds.push(mapLayer.id);
    }

    /**
     * Mémorise les valeurs paint de base.
     * @param {object} layer Couche métier.
     * @param {object} mapLayer Définition MapLibre.
     * @returns {void}
     */
    registerLayerOpacityPaintProperties(layer, mapLayer) {
        const propertyNames = OPACITY_PAINT_PROPERTIES_BY_TYPE[mapLayer.type] || [];

        if (propertyNames.length === 0) {
            return;
        }

        mapLayer.paint = { ...(mapLayer.paint || {}) };

        for (const property of propertyNames) {
            const baseValue = mapLayer.paint[property] ?? 1;

            layer.opacityPaintProperties.push({
                mapLayerId: mapLayer.id,
                property,
                baseValue,
            });
            mapLayer.paint[property] = buildOpacityPaintValue(baseValue, layer.opacity);
        }
    }

    /**
     * Branche les handlers d'ouverture de fiche.
     * @param {object} layer Couche interactive.
     * @returns {void}
     */
    addFeatureInfoHandlers(layer) {
        const map = this.requireMap();

        layer.eventHandlers = layer.eventHandlers || [];

        for (const mapLayerId of layer.interactiveLayerIds) {
            if (!map.getLayer(mapLayerId)) {
                continue;
            }

            const clickHandler = (event) => this.onOpenFeatureInfo(layer, event);
            const mouseEnterHandler = () => {
                map.getCanvas().style.cursor = 'pointer';
            };
            const mouseLeaveHandler = () => {
                map.getCanvas().style.cursor = '';
            };

            map.on('click', mapLayerId, clickHandler);
            map.on('mouseenter', mapLayerId, mouseEnterHandler);
            map.on('mouseleave', mapLayerId, mouseLeaveHandler);
            layer.eventHandlers.push(
                { type: 'click', mapLayerId, handler: clickHandler },
                { type: 'mouseenter', mapLayerId, handler: mouseEnterHandler },
                { type: 'mouseleave', mapLayerId, handler: mouseLeaveHandler },
            );
        }
    }

    /**
     * Applique la visibilité courante à toutes les sous-couches.
     * @param {object} layer Couche métier.
     * @returns {void}
     */
    setLayerVisibility(layer) {
        const map = this.getMap();

        if (!map) {
            return;
        }

        const visibility = layer.enabled ? 'visible' : 'none';

        for (const mapLayerId of layer.mapLayerIds) {
            if (map.getLayer(mapLayerId)) {
                map.setLayoutProperty(mapLayerId, 'visibility', visibility);
            }
        }
    }

    /**
     * Applique l'opacité globale aux propriétés paint enregistrées.
     * @param {object} layer Couche métier.
     * @returns {void}
     */
    applyLayerOpacity(layer) {
        const map = this.getMap();

        if (!map) {
            return;
        }

        for (const target of layer.opacityPaintProperties) {
            if (map.getLayer(target.mapLayerId)) {
                map.setPaintProperty(
                    target.mapLayerId,
                    target.property,
                    buildOpacityPaintValue(target.baseValue, layer.opacity),
                );
            }
        }
    }
}
