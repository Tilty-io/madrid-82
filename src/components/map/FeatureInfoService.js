import { getThemeColor } from './map-config.js';
import {
    emptyFeatureCollection,
    featureCollectionFromFeature,
    getPropertyValue,
} from './geojson-utils.js';
import { formatPopupValue } from './formatters.js';

const INFO_LINK_FIELD = 'info_link';
const INFO_WINDOW_URL_FIELD = 'info_window_url';
const DESCRIPTION_FIELD = 'description';
const SAFE_URL_PROTOCOL = 'https:';
const DESCRIPTION_ALLOWED_TAGS = new Set([
    'A',
    'B',
    'BR',
    'CODE',
    'EM',
    'I',
    'LI',
    'OL',
    'P',
    'STRONG',
    'U',
    'UL',
]);
const DESCRIPTION_BLOCKED_TAGS = new Set([
    'EMBED',
    'IFRAME',
    'MATH',
    'OBJECT',
    'SCRIPT',
    'STYLE',
    'SVG',
]);
const DESCRIPTION_LINK_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

/**
 * Normalise une URL issue des propriétés GeoJSON.
 * @param {unknown} value Valeur brute.
 * @returns {string} URL exploitable ou chaîne vide.
 */
function normalizeInfoUrl(value) {
    const rawUrl = String(value ?? '').trim();

    if (!rawUrl) {
        return '';
    }

    try {
        const url = new URL(rawUrl);

        return url.protocol === SAFE_URL_PROTOCOL ? url.href : '';
    } catch {
        return '';
    }
}

/**
 * Normalise un lien présent dans une description HTML.
 * @param {unknown} value Valeur brute de l'attribut `href`.
 * @returns {string} URL sûre ou chaîne vide.
 */
function normalizeDescriptionUrl(value) {
    const rawUrl = String(value ?? '').trim();

    if (!rawUrl) {
        return '';
    }

    try {
        const url = new URL(rawUrl, window.location.origin);

        return DESCRIPTION_LINK_PROTOCOLS.has(url.protocol) ? url.href : '';
    } catch {
        return '';
    }
}

/**
 * Nettoie le HTML d'une description GeoJSON avant son rendu par Alpine.
 * @param {unknown} value Valeur HTML brute.
 * @returns {string} HTML limité aux balises éditoriales sûres.
 */
function sanitizeDescriptionHtml(value) {
    const template = document.createElement('template');
    template.innerHTML = String(value ?? '');

    for (const element of [...template.content.querySelectorAll('*')]) {
        if (DESCRIPTION_BLOCKED_TAGS.has(element.tagName)) {
            element.remove();
            continue;
        }

        if (!DESCRIPTION_ALLOWED_TAGS.has(element.tagName)) {
            element.replaceWith(...element.childNodes);
            continue;
        }

        const href = element.tagName === 'A'
            ? normalizeDescriptionUrl(element.getAttribute('href'))
            : '';

        for (const attribute of [...element.attributes]) {
            element.removeAttribute(attribute.name);
        }

        if (element.tagName === 'A' && href) {
            element.setAttribute('href', href);

            if (href.startsWith('http:') || href.startsWith('https:')) {
                element.setAttribute('target', '_blank');
                element.setAttribute('rel', 'noopener noreferrer');
            }
        }
    }

    return template.innerHTML.trim();
}

/**
 * Service responsable de la sélection cartographique et des fiches d'information.
 */
export class FeatureInfoService {
    /**
     * @param {object} options Options.
     * @param {string} options.instanceId Préfixe unique de carte.
     */
    constructor({ instanceId }) {
        /** @type {string} */
        this.sourceId = `${instanceId}-selected-feature-source`;

        /** @type {string[]} */
        this.layerIds = [
            `${instanceId}-selected-feature-fill`,
            `${instanceId}-selected-feature-line`,
            `${instanceId}-selected-feature-point`,
        ];
    }

    /**
     * Crée la source et les couches MapLibre utilisées pour surligner l'entité active.
     * @param {import('maplibre-gl').Map | null} map Carte MapLibre active.
     * @returns {void}
     */
    ensureSelectedFeatureLayer(map) {
        if (!map) {
            return;
        }

        if (!map.getSource(this.sourceId)) {
            map.addSource(this.sourceId, {
                type: 'geojson',
                data: emptyFeatureCollection(),
            });
        }

        if (!map.getLayer(this.layerIds[0])) {
            map.addLayer({
                id: this.layerIds[0],
                type: 'fill',
                source: this.sourceId,
                filter: ['==', ['geometry-type'], 'Polygon'],
                paint: {
                    'fill-color': getThemeColor('--color-warning'),
                    'fill-opacity': 0.32,
                },
            });
        }

        if (!map.getLayer(this.layerIds[1])) {
            map.addLayer({
                id: this.layerIds[1],
                type: 'line',
                source: this.sourceId,
                filter: ['in', ['geometry-type'], ['literal', ['LineString', 'Polygon']]],
                paint: {
                    'line-color': getThemeColor('--color-warning'),
                    'line-opacity': 1,
                    'line-width': ['interpolate', ['linear'], ['zoom'], 8, 3, 14, 6],
                },
            });
        }

        if (!map.getLayer(this.layerIds[2])) {
            map.addLayer({
                id: this.layerIds[2],
                type: 'circle',
                source: this.sourceId,
                filter: ['==', ['geometry-type'], 'Point'],
                paint: {
                    'circle-color': getThemeColor('--color-warning'),
                    'circle-opacity': 0.28,
                    'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, 10, 14, 18],
                    'circle-stroke-color': getThemeColor('--color-warning'),
                    'circle-stroke-width': 3,
                },
            });
        }

        this.moveSelectedFeatureLayersToTop(map);
    }

    /**
     * Replace la surbrillance au-dessus des couches dynamiques.
     * @param {import('maplibre-gl').Map | null} map Carte MapLibre active.
     * @returns {void}
     */
    moveSelectedFeatureLayersToTop(map) {
        if (!map) {
            return;
        }

        for (const layerId of this.layerIds) {
            if (map.getLayer(layerId)) {
                map.moveLayer(layerId);
            }
        }
    }

    /**
     * Met à jour la source de surbrillance.
     * @param {import('maplibre-gl').Map | null} map Carte MapLibre active.
     * @param {GeoJSON.Feature} feature Entité cliquée.
     * @returns {void}
     */
    updateSelectedFeature(map, feature) {
        this.ensureSelectedFeatureLayer(map);
        map?.getSource(this.sourceId)?.setData(featureCollectionFromFeature(feature));
        this.moveSelectedFeatureLayersToTop(map);
    }

    /**
     * Vide la source de surbrillance.
     * @param {import('maplibre-gl').Map | null} map Carte MapLibre active.
     * @returns {void}
     */
    clearSelectedFeature(map) {
        map?.getSource(this.sourceId)?.setData(emptyFeatureCollection());
    }

    /**
     * Déduit la position du clic dans le conteneur carte.
     * @param {import('maplibre-gl').Map} map Carte MapLibre active.
     * @param {object} event Événement MapLibre.
     * @returns {{ x: number, y: number }} Position locale.
     */
    getFeatureInfoClickPoint(map, event) {
        if (typeof event.point?.x === 'number' && typeof event.point?.y === 'number') {
            return {
                x: event.point.x,
                y: event.point.y,
            };
        }

        const originalEvent = event.originalEvent;
        const mapRect = map.getCanvas().getBoundingClientRect();

        if (typeof originalEvent?.clientX === 'number' && typeof originalEvent?.clientY === 'number') {
            return {
                x: originalEvent.clientX - mapRect.left,
                y: originalEvent.clientY - mapRect.top,
            };
        }

        return { x: 16, y: 16 };
    }

    /**
     * Construit le modèle d'affichage d'une fiche d'information.
     * @param {object} layer Couche propriétaire.
     * @param {object} properties Propriétés GeoJSON.
     * @param {{ x: number, y: number }} point Position locale.
     * @returns {object} Données consommées par Alpine.
     */
    buildFeatureInfo(layer, properties, point) {
        const title = layer.popup.titleField
            ? getPropertyValue(properties, layer.popup.titleField)
            : layer.popup.title;
        const infoWindowUrl = normalizeInfoUrl(getPropertyValue(properties, INFO_WINDOW_URL_FIELD));

        return {
            layerId: layer.id,
            layerLabel: layer.label,
            title: title || layer.label,
            x: point.x,
            y: point.y,
            rows: layer.popup.fields
                .map((field) => ({
                    field,
                    value: getPropertyValue(properties, field.key),
                }))
                .filter(({ value }) => value !== undefined && value !== null)
                .map(({ field, value }) => this.buildFeatureInfoRow(field, value))
                .filter(Boolean),
            infoWindow: infoWindowUrl
                ? {
                    url: infoWindowUrl,
                    title: title || layer.label,
                }
                : null,
        };
    }

    /**
     * Construit une ligne de fiche en distinguant les liens et descriptions HTML.
     * @param {{ key: string, label: string, format: string }} field Champ de fiche.
     * @param {unknown} value Valeur brute.
     * @returns {object | null} Ligne prête pour Alpine.
     */
    buildFeatureInfoRow(field, value) {
        const normalizedKey = field.key.toLowerCase();

        if (normalizedKey === INFO_WINDOW_URL_FIELD) {
            return null;
        }

        if (normalizedKey === INFO_LINK_FIELD) {
            const href = normalizeInfoUrl(value);

            if (!href) {
                return null;
            }

            return {
                key: field.key,
                label: field.label,
                value: 'Ouvrir le lien',
                type: 'link',
                href,
            };
        }

        if (normalizedKey === DESCRIPTION_FIELD) {
            const html = sanitizeDescriptionHtml(value);

            if (!html) {
                return null;
            }

            return {
                key: field.key,
                label: field.label,
                value: html,
                type: 'html',
                href: '',
            };
        }

        return {
            key: field.key,
            label: field.label,
            value: formatPopupValue(value, field.format),
            type: 'text',
            href: '',
        };
    }

    /**
     * Calcule un style inline qui garde la fiche visible dans la carte.
     * @param {object | null} featureInfo Données de fiche actives.
     * @param {HTMLElement} root Élément racine de carte.
     * @returns {string} Style CSS.
     */
    getPanelStyle(featureInfo, root) {
        if (!featureInfo) {
            return '';
        }

        const margin = 12;
        const offset = 12;
        const maxPanelWidth = featureInfo.infoWindow ? 608 : 352;
        const maxPanelHeight = featureInfo.infoWindow ? 640 : 512;
        const panelWidth = Math.min(maxPanelWidth, root.clientWidth - margin * 2);
        const panelHeight = Math.min(maxPanelHeight, root.clientHeight - margin * 2);
        const left = Math.min(
            Math.max(margin, featureInfo.x + offset),
            Math.max(margin, root.clientWidth - panelWidth - margin),
        );
        const top = Math.min(
            Math.max(margin, featureInfo.y + offset),
            Math.max(margin, root.clientHeight - panelHeight - margin),
        );

        return `left: ${left}px; top: ${top}px;`;
    }

    /**
     * Liste les sous-couches MapLibre interactives.
     * @param {import('maplibre-gl').Map | null} map Carte MapLibre active.
     * @param {object[]} layers Couches métier.
     * @returns {string[]} IDs MapLibre interrogeables.
     */
    getInteractiveMapLayerIds(map, layers) {
        return layers
            .filter((layer) => layer.enabled && !layer.isLoading && !layer.loadError)
            .flatMap((layer) => layer.interactiveLayerIds)
            .filter((mapLayerId) => map?.getLayer(mapLayerId));
    }

    /**
     * Indique si un clic sur la carte doit fermer la fiche courante.
     * @param {import('maplibre-gl').Map | null} map Carte MapLibre active.
     * @param {object | null} featureInfo Fiche affichée.
     * @param {object} event Événement de clic MapLibre.
     * @param {object[]} layers Couches métier.
     * @returns {boolean} `true` quand aucune entité interactive n'a été cliquée.
     */
    shouldCloseOnEmptyMapClick(map, featureInfo, event, layers) {
        if (!map || !featureInfo) {
            return false;
        }

        const interactiveLayerIds = this.getInteractiveMapLayerIds(map, layers);
        const clickedFeatures =
            interactiveLayerIds.length > 0
                ? map.queryRenderedFeatures(event.point, { layers: interactiveLayerIds })
                : [];

        return clickedFeatures.length === 0;
    }
}
