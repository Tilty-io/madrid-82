import { DEFAULT_LAYER_OPACITY } from './map-config.js';

/**
 * Transforme une valeur libre en identifiant compatible avec MapLibre.
 * @param {unknown} value Valeur source.
 * @param {string} fallback Valeur de secours.
 * @returns {string} Identifiant ASCII stable.
 */
export function normalizeId(value, fallback) {
    const normalized = String(value || fallback || 'layer')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

    return normalized || 'layer';
}

/**
 * Déduit un libellé depuis une URL de fichier.
 * @param {string} url URL absolue ou relative.
 * @returns {string} Libellé sans extension.
 */
export function fileLabelFromUrl(url) {
    try {
        const pathname = new URL(url, window.location.origin).pathname;
        const fileName = pathname.split('/').filter(Boolean).pop() || 'Couche';

        return fileName.replace(/\.[^.]+$/, '').replaceAll('-', ' ');
    } catch {
        return 'Couche';
    }
}

/**
 * Retourne le nom de champ à afficher dans les fiches et légendes.
 * @param {string} key Nom technique.
 * @returns {string} Libellé affichable.
 */
export function formatFieldLabel(key) {
    const normalizedKey = key.toLowerCase();

    if (normalizedKey === 'description') {
        return 'Description';
    }

    if (normalizedKey === 'info_link') {
        return 'Lien';
    }

    return key;
}

/**
 * Déduit un format d'affichage simple à partir du nom de champ.
 * @param {string} key Nom de propriété GeoJSON.
 * @returns {'areaM2' | 'number' | 'text'} Format utilisé.
 */
export function inferFieldFormat(key) {
    if (/surf_m2|area/i.test(key)) {
        return 'areaM2';
    }

    if (/surf|popu|perimeter|perimetre|length|longueur/i.test(key)) {
        return 'number';
    }

    return 'text';
}

/**
 * Formate une valeur brute de popup avec la locale française.
 * @param {unknown} value Valeur issue des propriétés GeoJSON.
 * @param {'areaM2' | 'number' | 'text'} format Format attendu.
 * @returns {string} Valeur prête à afficher.
 */
export function formatPopupValue(value, format) {
    if (value === undefined || value === null || value === '') {
        return '-';
    }

    if (format === 'areaM2') {
        const number = Number(value);

        if (Number.isFinite(number)) {
            return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(number)} m²`;
        }
    }

    if (format === 'number') {
        const number = Number(value);

        if (Number.isFinite(number)) {
            return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(number);
        }
    }

    return String(value);
}

/**
 * Ramène une opacité quelconque dans l'intervalle accepté.
 * @param {unknown} value Valeur entrée.
 * @returns {number} Nombre entre 0 et 1.
 */
export function clampLayerOpacity(value) {
    const opacity = Number(value);

    if (!Number.isFinite(opacity)) {
        return DEFAULT_LAYER_OPACITY;
    }

    return Math.min(1, Math.max(0, opacity));
}

/**
 * Convertit une opacité MapLibre en pourcentage entier.
 * @param {number} opacity Opacité entre 0 et 1.
 * @returns {number} Pourcentage.
 */
export function opacityToPercent(opacity) {
    return Math.round(clampLayerOpacity(opacity) * 100);
}

/**
 * Formate une opacité pour l'interface.
 * @param {number} opacity Opacité entre 0 et 1.
 * @returns {string} Pourcentage affichable.
 */
export function formatLayerOpacity(opacity) {
    return `${opacityToPercent(opacity)}%`;
}

/**
 * Normalise le poids déclaré pour une couche.
 * @param {unknown} value Taille brute en octets.
 * @returns {number | null} Taille entière positive ou `null`.
 */
export function normalizeFileSizeBytes(value) {
    const bytes = Number(value);

    if (!Number.isFinite(bytes) || bytes < 0) {
        return null;
    }

    return Math.round(bytes);
}
