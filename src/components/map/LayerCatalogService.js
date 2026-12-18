import {
    DEFAULT_LAYER_OPACITY,
    getThemeColor,
    getThemePalette,
    publicAssetUrl,
} from './map-config.js';
import {
    collectCategoryItems,
    getFeatures,
    getGeometryGroups,
    getPropertyKeyVariants,
    getPropertyKeys,
    getPropertyValue,
    isMostlyTextField,
} from './geojson-utils.js';
import {
    fileLabelFromUrl,
    formatFieldLabel,
    inferFieldFormat,
    normalizeFileSizeBytes,
    normalizeId,
} from './formatters.js';

const CATEGORY_FIELD_PRIORITY = ['TYPO', 'TYPE', 'CATEGORIE', 'CATEGORY', 'CLASS', 'CLASSE', 'NATURE'];
const TITLE_FIELD_PRIORITY = ['NOM', 'NAME', 'TYPO', 'label'];
const MAP_LABEL_FIELD = 'label';
const POPUP_HIDDEN_FIELDS = new Set(['NAME', 'NOM', 'TYPE', 'LABEL', 'COLOR', 'COLOUR', 'COULEUR']);
const COLOR_FIELD_PRIORITY = [
    'COLOR',
    'COULEUR',
    'COLOUR',
    'FILL',
    'FILL_COLOR',
    'fillColor',
    'FILL_COLOUR',
    'fillColour',
];
const EXTERNAL_URL_PATTERN = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;
const MAX_GEOJSON_COLOR_VALUES = 256;

/**
 * Transforme une valeur HTML en booléen.
 * @param {string | undefined} value Valeur d'attribut `data-*`.
 * @param {boolean} fallback Valeur utilisée si l'attribut est absent.
 * @returns {boolean} Booléen normalisé.
 */
function htmlBoolean(value, fallback = false) {
    if (value === undefined || value === '') {
        return fallback;
    }

    return ['true', '1', 'yes', 'oui'].includes(String(value || '').toLowerCase());
}

/**
 * Normalise une couleur issue des propriétés GeoJSON.
 * @param {unknown} value Valeur brute.
 * @returns {string | null} Couleur CSS exploitable.
 */
function normalizeGeoJsonColor(value) {
    if (value === undefined || value === null) {
        return null;
    }

    const color = String(value).trim();

    if (!color) {
        return null;
    }

    const hexColor = color.startsWith('#') ? color.slice(1) : color;

    if (/^(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(hexColor)) {
        return `#${hexColor}`;
    }

    if (
        /^(?:rgb|rgba|hsl|hsla)\(/i.test(color)
        && typeof CSS !== 'undefined'
        && CSS.supports?.('color', color)
    ) {
        return color;
    }

    if (/^[a-z]+$/i.test(color) && typeof CSS !== 'undefined' && CSS.supports?.('color', color)) {
        return color;
    }

    return null;
}

/**
 * Service responsable du catalogue de couches alimenté par le HTML.
 */
export class LayerCatalogService {
    /**
     * @param {object} options Options de configuration.
     * @param {string} options.instanceId Préfixe unique de carte.
     */
    constructor({ instanceId }) {
        /** @type {string} */
        this.instanceId = instanceId;
    }

    /**
     * Lit les groupes et les couches dans leur ordre de déclaration HTML.
     * @param {HTMLElement} root Élément racine de la carte.
     * @returns {Array<object>} Entrées ordonnées du catalogue.
     */
    readHtmlLayerCatalog(root) {
        let groupIndex = 0;
        let layerIndex = 0;

        return [...root.querySelectorAll('[data-map-layer-group], [data-map-layer]')]
            .reduce((entries, element) => {
                if (element.matches('[data-map-layer-group]')) {
                    groupIndex += 1;
                    entries.push({
                        type: 'group',
                        id: `group-${groupIndex}`,
                        label: element.textContent?.trim() || 'Groupe de couches',
                    });

                    return entries;
                }

                const url = element.dataset.url || '';

                if (!url) {
                    return entries;
                }

                const title = element.querySelector('[data-map-layer-title]')?.textContent?.trim();
                const description = element.querySelector('[data-map-layer-description]')?.textContent?.trim();

                entries.push({
                    type: 'layer',
                    id: element.dataset.id || '',
                    url,
                    label: title || fileLabelFromUrl(url),
                    description: description || '',
                    fileSizeBytes: normalizeFileSizeBytes(element.dataset.fileSizeBytes),
                    defaultVisible: htmlBoolean(element.dataset.defaultVisible),
                    index: layerIndex,
                });
                layerIndex += 1;

                return entries;
            }, []);
    }

    /**
     * Lit uniquement les définitions `[data-map-layer]`.
     * @param {HTMLElement} root Élément racine de la carte.
     * @returns {Array<object>} Entrées de couches.
     */
    readHtmlLayerEntries(root) {
        return this.readHtmlLayerCatalog(root)
            .filter((entry) => entry.type === 'layer')
            .map(({ type, ...entry }) => entry);
    }

    /**
     * Charge un JSON distant et transforme les erreurs HTTP.
     * @param {string} url URL à charger.
     * @param {RequestInit} options Options `fetch`.
     * @returns {Promise<unknown>} Corps JSON parsé.
     */
    async fetchJson(url, options = {}) {
        const response = await fetch(url, options);

        if (!response.ok) {
            throw new Error(`Impossible de charger ${url} (${response.status})`);
        }

        return response.json();
    }

    /**
     * Résout les chemins publics déclarés dans le HTML.
     * @param {string} url URL déclarée.
     * @returns {string} URL prête à charger.
     */
    resolveLayerUrl(url) {
        const rawUrl = String(url || '');

        if (!rawUrl || EXTERNAL_URL_PATTERN.test(rawUrl)) {
            return rawUrl;
        }

        return publicAssetUrl(rawUrl);
    }

    /**
     * Charge le GeoJSON associé à une entrée HTML.
     * @param {object} entry Entrée de couche.
     * @returns {Promise<unknown>} GeoJSON brut.
     */
    async loadGeoJson(entry) {
        return this.fetchJson(this.resolveLayerUrl(entry.url));
    }

    /**
     * Prépare une couche déclarée en HTML sans charger son GeoJSON.
     * @param {object} entry Entrée brute.
     * @param {number} index Position de la couche.
     * @returns {object} Couche en attente.
     */
    buildPendingLayer(entry, index) {
        const id = normalizeId(entry.id || entry.label || fileLabelFromUrl(entry.url), `layer-${index + 1}`);
        const palette = getThemePalette();

        return {
            id,
            mapId: `${this.instanceId}-${id}`,
            manifestEntry: entry,
            label: entry.label || fileLabelFromUrl(entry.url),
            description: entry.description || '',
            fileSizeBytes: normalizeFileSizeBytes(entry.fileSizeBytes),
            enabled: Boolean(entry.defaultVisible),
            sourceUrl: this.resolveLayerUrl(entry.url),
            mapLayerIds: [],
            interactiveLayerIds: [],
            opacityPaintProperties: [],
            geometryGroups: [],
            opacity: DEFAULT_LAYER_OPACITY,
            opacityMenuOpen: false,
            legendExpanded: false,
            swatchColor: palette[index % palette.length] || getThemeColor('--color-primary'),
            baseColor: palette[index % palette.length] || getThemeColor('--color-primary'),
            fallbackColor: getThemeColor('--color-base-content'),
            geoJsonColorProperty: null,
            geoJsonColorProperties: [],
            geoJsonColorItems: [],
            geojson: null,
            categoricalProperty: null,
            categoricalProperties: [],
            legend: null,
            popup: {
                title: entry.label || fileLabelFromUrl(entry.url),
                titleField: null,
                fields: [],
            },
            labelFields: [],
            isLoading: false,
            loadError: null,
        };
    }

    /**
     * Prépare une couche complète à partir de son GeoJSON.
     * @param {object} entry Entrée brute.
     * @param {GeoJSON.FeatureCollection} geojson Données chargées.
     * @param {number} index Index de couleur.
     * @returns {object} Couche prête à ajouter.
     */
    buildRuntimeLayer(entry, geojson, index) {
        const features = getFeatures(geojson);
        const propertyKeys = getPropertyKeys(features);
        const geometryGroups = getGeometryGroups(features);
        const id = normalizeId(entry.id || geojson.name || fileLabelFromUrl(entry.url), `layer-${index + 1}`);
        const label = entry.label || geojson.name || fileLabelFromUrl(entry.url);
        const titleField = this.pickTitleField(propertyKeys);
        const supportsCategorization = geometryGroups.some((group) => ['line', 'polygon'].includes(group));
        const categorical = supportsCategorization ? this.pickCategoricalField(features, propertyKeys) : null;
        const geoJsonColors = this.pickGeoJsonColorField(features, propertyKeys);
        const categories = categorical
            ? this.withLayerColors(categorical.items, {
                features,
                categoryFields: categorical.fields,
                geoJsonColors,
            })
            : [];
        const palette = getThemePalette();
        const baseColor = palette[index % palette.length] || getThemeColor('--color-primary');

        return {
            id,
            mapId: `${this.instanceId}-${id}`,
            label,
            description: entry.description || '',
            fileSizeBytes: normalizeFileSizeBytes(entry.fileSizeBytes),
            enabled: Boolean(entry.defaultVisible),
            sourceId: `${this.instanceId}-${id}-source`,
            sourceUrl: this.resolveLayerUrl(entry.url),
            mapLayerIds: [],
            interactiveLayerIds: [],
            opacityPaintProperties: [],
            geometryGroups,
            opacity: DEFAULT_LAYER_OPACITY,
            opacityMenuOpen: false,
            legendExpanded: false,
            swatchColor: categories[0]?.color || geoJsonColors?.items?.[0]?.color || baseColor,
            baseColor,
            fallbackColor: getThemeColor('--color-base-content'),
            geoJsonColorProperty: geoJsonColors?.field || null,
            geoJsonColorProperties: geoJsonColors?.fields || [],
            geoJsonColorItems: geoJsonColors?.items || [],
            categoricalProperty: categorical?.field || null,
            categoricalProperties: categorical?.fields || [],
            legend: this.buildLayerLegend({ categorical, categories, label, baseColor, geoJsonColors }),
            popup: {
                title: label,
                titleField,
                fields: this.buildPopupFields(features, propertyKeys),
            },
            labelFields: this.pickLabelFields(propertyKeys),
        };
    }

    /**
     * Choisit un champ catégoriel pertinent.
     * @param {Array<GeoJSON.Feature>} features Entités à analyser.
     * @param {string[]} propertyKeys Clés disponibles.
     * @returns {{ field: string, fields: string[], items: Array<object> } | null} Champ retenu.
     */
    pickCategoricalField(features, propertyKeys) {
        for (const field of CATEGORY_FIELD_PRIORITY) {
            const fields = getPropertyKeyVariants(propertyKeys, field);

            if (fields.length === 0) {
                continue;
            }

            const items = collectCategoryItems(features, fields);

            if (items.length >= 2 && items.length <= 64) {
                return { field: fields[0], fields, items };
            }
        }

        const visitedFields = new Set();

        for (const field of propertyKeys) {
            const normalizedField = field.toLowerCase();

            if (visitedFields.has(normalizedField)) {
                continue;
            }

            visitedFields.add(normalizedField);
            const fields = getPropertyKeyVariants(propertyKeys, field);

            if (/id|code|numero|num_|fid/i.test(field) || !isMostlyTextField(features, fields)) {
                continue;
            }

            const items = collectCategoryItems(features, fields);

            if (items.length >= 2 && items.length <= 24) {
                return { field: fields[0], fields, items };
            }
        }

        return null;
    }

    /**
     * Choisit un champ couleur exploitable depuis les propriétés GeoJSON.
     * @param {Array<GeoJSON.Feature>} features Entités à analyser.
     * @param {string[]} propertyKeys Clés disponibles.
     * @returns {{ field: string, fields: string[], items: Array<object> } | null} Champ couleur retenu.
     */
    pickGeoJsonColorField(features, propertyKeys) {
        for (const field of COLOR_FIELD_PRIORITY) {
            const fields = getPropertyKeyVariants(propertyKeys, field);

            if (fields.length === 0) {
                continue;
            }

            const items = this.collectGeoJsonColorItems(features, fields);

            if (items.length > 0) {
                return { field: fields[0], fields, items };
            }
        }

        return null;
    }

    /**
     * Choisit le champ de titre le plus parlant.
     * @param {string[]} propertyKeys Clés disponibles.
     * @returns {string | null} Nom du champ.
     */
    pickTitleField(propertyKeys) {
        for (const field of TITLE_FIELD_PRIORITY) {
            const [firstVariant] = getPropertyKeyVariants(propertyKeys, field);

            if (firstVariant) {
                return firstVariant;
            }
        }

        return null;
    }

    /**
     * Choisit les variantes du champ réservé aux libellés affichés sur la carte.
     * @param {string[]} propertyKeys Clés disponibles.
     * @returns {string[]} Noms de champs, dans leur ordre de priorité.
     */
    pickLabelFields(propertyKeys) {
        return getPropertyKeyVariants(propertyKeys, MAP_LABEL_FIELD);
    }

    /**
     * Construit la liste de champs affichables en fiche.
     * @param {Array<GeoJSON.Feature>} features Entités à analyser.
     * @param {string[]} propertyKeys Clés disponibles.
     * @returns {Array<{ key: string, label: string, format: string }>} Champs.
     */
    buildPopupFields(features, propertyKeys) {
        const fields = [];
        const visitedFields = new Set();

        for (const key of propertyKeys) {
            const normalizedKey = key.toLowerCase();

            if (visitedFields.has(normalizedKey) || POPUP_HIDDEN_FIELDS.has(key.toUpperCase())) {
                continue;
            }

            visitedFields.add(normalizedKey);

            const hasValue = features.some((feature) => {
                const value = getPropertyValue(feature.properties, key);

                return value !== undefined && value !== null && value !== '';
            });

            if (!hasValue) {
                continue;
            }

            fields.push({
                key,
                label: formatFieldLabel(key),
                format: inferFieldFormat(key),
            });
        }

        return fields;
    }

    /**
     * Extrait les couleurs distinctes d'un champ GeoJSON.
     * @param {Array<GeoJSON.Feature>} features Entités à parcourir.
     * @param {string | string[]} field Nom ou variantes du champ couleur.
     * @returns {Array<{ value: string, label: string, color: string, count: number }>} Couleurs valides.
     */
    collectGeoJsonColorItems(features, field) {
        const values = new Map();

        for (const feature of features) {
            const rawValue = getPropertyValue(feature.properties, field);
            const color = normalizeGeoJsonColor(rawValue);

            if (!color) {
                continue;
            }

            const value = String(rawValue);
            const key = value.trim();
            const existing = values.get(key);

            if (existing) {
                existing.count += 1;
            } else {
                if (values.size >= MAX_GEOJSON_COLOR_VALUES) {
                    return [];
                }

                values.set(key, {
                    value,
                    label: key,
                    color,
                    count: 1,
                });
            }
        }

        return [...values.values()];
    }

    /**
     * Associe une couleur GeoJSON à chaque valeur catégorielle.
     * @param {Array<GeoJSON.Feature>} features Entités à parcourir.
     * @param {string | string[]} categoryField Champ ou variantes de catégorie.
     * @param {string | string[]} colorField Champ ou variantes de couleur.
     * @returns {Map<string, string>} Couleur dominante par catégorie.
     */
    collectColorsByCategory(features, categoryField, colorField) {
        const colorsByCategory = new Map();

        for (const feature of features) {
            const category = getPropertyValue(feature.properties, categoryField);
            const color = normalizeGeoJsonColor(getPropertyValue(feature.properties, colorField));

            if (category === undefined || category === null || category === '' || !color) {
                continue;
            }

            const categoryKey = String(category);
            const categoryColors = colorsByCategory.get(categoryKey) || new Map();

            categoryColors.set(color, (categoryColors.get(color) || 0) + 1);
            colorsByCategory.set(categoryKey, categoryColors);
        }

        return new Map(
            [...colorsByCategory.entries()].map(([category, colorCounts]) => {
                const [color] = [...colorCounts.entries()].sort((a, b) => b[1] - a[1])[0] || [];

                return [category, color];
            }).filter((entry) => entry[1]),
        );
    }

    /**
     * Trie les valeurs de légende et leur affecte une couleur stable.
     * @param {Array<object>} items Valeurs catégorielles détectées.
     * @param {object} options Options de couleur.
     * @param {Array<GeoJSON.Feature>} options.features Entités à parcourir.
     * @param {string[]} options.categoryFields Variantes du champ de catégorie.
     * @param {{ field: string, fields: string[], items: Array<object> } | null} options.geoJsonColors Couleurs détectées.
     * @returns {Array<object>} Valeurs enrichies.
     */
    withLayerColors(items, { features, categoryFields, geoJsonColors }) {
        const palette = getThemePalette();
        const geoJsonColorsByCategory = geoJsonColors
            ? this.collectColorsByCategory(features, categoryFields, geoJsonColors.fields)
            : new Map();

        return [...items]
            .sort((a, b) => a.label.localeCompare(b.label, 'fr'))
            .map((item, index) => ({
                ...item,
                color: geoJsonColorsByCategory.get(String(item.value))
                    || palette[index % palette.length]
                    || getThemeColor('--color-primary'),
            }));
    }

    /**
     * Construit la légende d'une couche.
     * @param {object} options Options de légende.
     * @param {{ field: string } | null} options.categorical Champ catégoriel.
     * @param {Array<object>} options.categories Catégories colorées.
     * @param {string} options.label Libellé de couche.
     * @param {string} options.baseColor Couleur simple.
     * @param {{ field: string, items: Array<object> } | null} options.geoJsonColors Couleurs détectées.
     * @returns {{ title: string, items: Array<object> }} Légende.
     */
    buildLayerLegend({ categorical, categories, label, baseColor, geoJsonColors }) {
        if (categorical && categories.length > 0) {
            return {
                title: formatFieldLabel(categorical.field),
                items: categories,
            };
        }

        if (geoJsonColors?.items?.length > 0) {
            return {
                title: formatFieldLabel(geoJsonColors.field),
                items: geoJsonColors.items,
            };
        }

        return {
            title: 'Symbologie',
            items: [
                {
                    label,
                    color: baseColor,
                },
            ],
        };
    }
}
