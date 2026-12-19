/**
 * Configuration partagée du composant carte.
 */

const PUBLIC_BASE_URL = import.meta.env?.BASE_URL || './';

const THEME_PALETTE_VARS = [
    '--color-primary',
    '--color-error',
    '--color-info',
    '--color-warning',
    '--color-accent',
    '--color-success',
    '--color-secondary',
    '--color-neutral',
    '--color-base-content',
];

/**
 * Construit une URL vers `public` en respectant le `base` Vite.
 * @param {string} path Chemin public.
 * @returns {string} URL compatible avec le build courant.
 */
export function publicAssetUrl(path) {
    const normalizedBase = PUBLIC_BASE_URL.endsWith('/') ? PUBLIC_BASE_URL : `${PUBLIC_BASE_URL}/`;
    const normalizedPath = String(path || '').replace(/^\/+/, '');

    return `${normalizedBase}${normalizedPath}`;
}

/**
 * Lit une couleur du thème DaisyUI.
 * @param {string} variableName Nom de variable CSS.
 * @returns {string} Couleur CSS calculée.
 */
export function getThemeColor(variableName) {
    const rootValue = window
        .getComputedStyle(document.documentElement)
        .getPropertyValue(variableName)
        .trim();

    return rootValue || window.getComputedStyle(document.body).color;
}

/**
 * Retourne une palette stable basée sur les couleurs sémantiques du thème.
 * @returns {string[]} Palette utilisable par MapLibre.
 */
export function getThemePalette() {
    return THEME_PALETTE_VARS.map((variableName) => getThemeColor(variableName)).filter(Boolean);
}

/**
 * Fonds de carte disponibles dans la barre d'outils.
 */
export const BASEMAPS = [
    {
        id: 'default',
        label: 'Default',
        sourceId: 'basemap-default',
        layerId: 'basemap-default',
        tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    },
    {
        id: 'sat',
        label: 'Satellite',
        sourceId: 'basemap-sat',
        layerId: 'basemap-sat',
        tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        ],
        attribution: 'Tiles &copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community',
    },
    {
        id: 'terrain',
        label: 'Terrain',
        sourceId: 'basemap-terrain',
        layerId: 'basemap-terrain',
        tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        ],
        attribution: 'Tiles &copy; Esri',
    },
];

/** Taille carrée de l'image PNG exportée côté navigateur. */
export const EXPORT_IMAGE_SIZE = 2000;

/** Temps maximum accordé à la carte temporaire d'export. */
export const EXPORT_IDLE_TIMEOUT_MS = 30000;

/** Opacité initiale d'une couche MapLibre. */
export const DEFAULT_LAYER_OPACITY = 1;

/** Propriétés d'opacité à ajuster selon le type de couche MapLibre. */
export const OPACITY_PAINT_PROPERTIES_BY_TYPE = {
    circle: ['circle-opacity', 'circle-stroke-opacity'],
    fill: ['fill-opacity'],
    line: ['line-opacity'],
    symbol: ['text-opacity'],
};

/** @enum {string} */
export const MAP_ERRORS = {
    MAP_INIT: 'ERR-xMAP01',
    LAYER_LOAD: 'ERR-xMAP02',
    GEOJSON_EXPORT: 'ERR-xMAP04',
    PNG_EXPORT: 'ERR-xMAP05',
};

/**
 * Construit le style MapLibre minimal contenant les fonds raster.
 * @param {string} activeBasemap Fond visible au chargement.
 * @returns {object} Style MapLibre.
 */
export function createMapStyle(activeBasemap = 'default') {
    return {
        version: 8,
        glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
        sources: Object.fromEntries(
            BASEMAPS.map((basemap) => [
                basemap.sourceId,
                {
                    type: 'raster',
                    tiles: basemap.tiles,
                    tileSize: 256,
                    attribution: basemap.attribution,
                },
            ]),
        ),
        layers: BASEMAPS.map((basemap) => ({
            id: basemap.layerId,
            type: 'raster',
            source: basemap.sourceId,
            layout: {
                visibility: basemap.id === activeBasemap ? 'visible' : 'none',
            },
        })),
    };
}
