import { cloneJson } from './browser.js';

/**
 * Lit prudemment les features d'une FeatureCollection.
 * @param {unknown} geojson Objet potentiellement GeoJSON.
 * @returns {Array<GeoJSON.Feature>} Liste de features.
 */
export function getFeatures(geojson) {
    return Array.isArray(geojson?.features) ? geojson.features : [];
}

/**
 * Fabrique une FeatureCollection vide.
 * @returns {GeoJSON.FeatureCollection} Collection sans entité.
 */
export function emptyFeatureCollection() {
    return {
        type: 'FeatureCollection',
        features: [],
    };
}

/**
 * Isole une entité cliquée dans une FeatureCollection.
 * @param {GeoJSON.Feature | null | undefined} feature Entité sélectionnée.
 * @returns {GeoJSON.FeatureCollection} Collection compatible MapLibre.
 */
export function featureCollectionFromFeature(feature) {
    if (!feature?.geometry) {
        return emptyFeatureCollection();
    }

    return {
        type: 'FeatureCollection',
        features: [
            {
                type: 'Feature',
                geometry: cloneJson(feature.geometry),
                properties: cloneJson(feature.properties || {}),
            },
        ],
    };
}

/**
 * Échantillonne les clés de propriétés disponibles.
 * @param {Array<GeoJSON.Feature>} features Entités à inspecter.
 * @returns {string[]} Clés uniques.
 */
export function getPropertyKeys(features) {
    const keys = new Set();

    for (const feature of features.slice(0, 500)) {
        for (const key of Object.keys(feature.properties || {})) {
            keys.add(key);
        }
    }

    return [...keys];
}

/**
 * Retourne les variantes d'un nom de propriété sans tenir compte de la casse.
 * @param {string[]} propertyKeys Clés disponibles.
 * @param {string} field Nom recherché.
 * @returns {string[]} Variantes dans leur ordre d'apparition.
 */
export function getPropertyKeyVariants(propertyKeys, field) {
    const normalizedField = String(field || '').toLowerCase();

    return propertyKeys.filter((key) => key.toLowerCase() === normalizedField);
}

/**
 * Lit la première propriété correspondant à un ou plusieurs noms sans casse.
 * @param {object | null | undefined} properties Propriétés d'une entité.
 * @param {string | string[]} fields Noms recherchés, dans leur ordre de priorité.
 * @returns {unknown} Première valeur trouvée ou `undefined`.
 */
export function getPropertyValue(properties, fields) {
    const entries = Object.entries(properties || {});
    const requestedFields = Array.isArray(fields) ? fields : [fields];

    for (const field of requestedFields) {
        const normalizedField = String(field || '').toLowerCase();
        const entry = entries.find(([key]) => key.toLowerCase() === normalizedField);

        if (entry) {
            return entry[1];
        }
    }

    return undefined;
}

/**
 * Déduit les familles géométriques utiles à MapLibre.
 * @param {Array<GeoJSON.Feature>} features Entités à analyser.
 * @returns {Array<'polygon' | 'line' | 'point'>} Groupes présents.
 */
export function getGeometryGroups(features) {
    const groups = new Set();

    for (const feature of features) {
        const type = feature.geometry?.type;

        if (type === 'Polygon' || type === 'MultiPolygon') {
            groups.add('polygon');
        } else if (type === 'LineString' || type === 'MultiLineString') {
            groups.add('line');
        } else if (type === 'Point' || type === 'MultiPoint') {
            groups.add('point');
        }
    }

    return ['polygon', 'line', 'point'].filter((group) => groups.has(group));
}

/**
 * Compte les valeurs distinctes d'un champ pour construire une légende.
 * @param {Array<GeoJSON.Feature>} features Entités à parcourir.
 * @param {string | string[]} field Nom ou variantes de propriété.
 * @returns {Array<{ value: unknown, label: string, count: number }>} Valeurs.
 */
export function collectCategoryItems(features, field) {
    const values = new Map();

    for (const feature of features) {
        const rawValue = getPropertyValue(feature.properties, field);

        if (rawValue === undefined || rawValue === null || rawValue === '') {
            continue;
        }

        const key = String(rawValue);
        const existing = values.get(key);

        if (existing) {
            existing.count += 1;
        } else {
            values.set(key, {
                value: rawValue,
                label: key,
                count: 1,
            });
        }
    }

    return [...values.values()];
}

/**
 * Détermine si un champ est plutôt textuel que numérique.
 * @param {Array<GeoJSON.Feature>} features Entités à échantillonner.
 * @param {string | string[]} field Nom ou variantes de propriété.
 * @returns {boolean} `true` si le champ convient à une légende.
 */
export function isMostlyTextField(features, field) {
    let textValues = 0;
    let numericValues = 0;

    for (const feature of features.slice(0, 300)) {
        const value = getPropertyValue(feature.properties, field);

        if (value === undefined || value === null || value === '') {
            continue;
        }

        if (typeof value === 'number' || !Number.isNaN(Number(value))) {
            numericValues += 1;
        } else {
            textValues += 1;
        }
    }

    return textValues > 0 && textValues >= numericValues;
}
