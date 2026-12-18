import { BASEMAPS, EXPORT_IMAGE_SIZE } from './map-config.js';
import { getFeatures } from './geojson-utils.js';
import {
    canvasToPngBlob,
    cloneJson,
    downloadBlob,
    getExportDateSlug,
    waitForMapIdle,
    waitForNextPaint,
} from './browser.js';

/**
 * Service responsable des exports navigateur.
 */
export class MapExportService {
    /**
     * @param {object} options Dépendances nécessaires.
     * @param {typeof import('maplibre-gl')} options.maplibregl Module MapLibre.
     */
    constructor({ maplibregl }) {
        this.maplibregl = maplibregl;
    }

    /**
     * Filtre les couches visibles qui contiennent des entités exportables.
     * @param {object[]} layers Couches métier.
     * @returns {object[]} Couches prêtes pour l'export.
     */
    visibleExportLayers(layers) {
        return layers.filter(
            (layer) =>
                layer.enabled &&
                !layer.isLoading &&
                !layer.loadError &&
                layer.geojson &&
                getFeatures(layer.geojson).length > 0,
        );
    }

    /**
     * Indique si au moins une donnée GeoJSON visible peut être exportée.
     * @param {object[]} layers Couches métier.
     * @returns {boolean} Disponibilité de l'export.
     */
    canExportGeoJson(layers) {
        return this.visibleExportLayers(layers).length > 0;
    }

    /**
     * Fusionne les entités visibles dans une FeatureCollection téléchargée.
     * @param {object[]} layers Couches métier.
     * @returns {Promise<void>} Résolue quand le téléchargement est déclenché.
     */
    async downloadVisibleGeoJson(layers) {
        await waitForNextPaint();

        const features = this.visibleExportLayers(layers).flatMap((layer) =>
            getFeatures(layer.geojson).map((feature) => cloneJson(feature)),
        );

        if (features.length === 0) {
            throw new Error('Aucune couche visible ne contient de donnée GeoJSON exportable.');
        }

        const geojson = {
            type: 'FeatureCollection',
            features,
        };
        const blob = new Blob([`${JSON.stringify(geojson, null, 2)}\n`], {
            type: 'application/geo+json;charset=utf-8',
        });

        downloadBlob(blob, `carte-couches-visibles-${getExportDateSlug()}.geojson`);
    }

    /**
     * Construit un style autonome pour la carte d'export.
     * @param {object} options Options d'export.
     * @param {import('maplibre-gl').Map} options.map Carte MapLibre visible.
     * @param {object[]} options.layers Couches métier.
     * @param {string} options.basemap Fond actif.
     * @param {object[]} options.basemaps Fonds disponibles.
     * @returns {object} Style MapLibre cloné et ajusté.
     */
    buildExportStyle({ map, layers, basemap, basemaps = BASEMAPS }) {
        const style = cloneJson(map.getStyle());

        style.sources = style.sources || {};

        const styleLayersById = new Map((style.layers || []).map((layer) => [layer.id, layer]));

        for (const candidate of basemaps) {
            const styleLayer = styleLayersById.get(candidate.layerId);

            if (styleLayer) {
                styleLayer.layout = {
                    ...(styleLayer.layout || {}),
                    visibility: candidate.id === basemap ? 'visible' : 'none',
                };
            }
        }

        for (const layer of layers) {
            const isVisible = layer.enabled && !layer.isLoading && !layer.loadError;
            const visibility = isVisible ? 'visible' : 'none';

            if (layer.geojson && layer.sourceId) {
                style.sources[layer.sourceId] = {
                    ...(style.sources[layer.sourceId] || {}),
                    type: 'geojson',
                    data: cloneJson(layer.geojson),
                };
            }

            for (const mapLayerId of layer.mapLayerIds) {
                const styleLayer = styleLayersById.get(mapLayerId);

                if (styleLayer) {
                    styleLayer.layout = {
                        ...(styleLayer.layout || {}),
                        visibility,
                    };
                }
            }
        }

        return style;
    }

    /**
     * Crée le conteneur hors écran utilisé par la carte d'export PNG.
     * @returns {HTMLDivElement} Conteneur DOM à supprimer après usage.
     */
    createExportContainer() {
        const container = document.createElement('div');

        container.setAttribute('aria-hidden', 'true');
        container.className = 'pointer-events-none fixed overflow-hidden';
        container.style.left = '-10000px';
        container.style.top = '0';
        container.style.width = `${EXPORT_IMAGE_SIZE}px`;
        container.style.height = `${EXPORT_IMAGE_SIZE}px`;

        document.body.append(container);

        return container;
    }

    /**
     * Rerend la carte visible dans un canvas carré et télécharge le PNG.
     * @param {object} options Options d'export.
     * @param {import('maplibre-gl').Map} options.map Carte MapLibre visible.
     * @param {object[]} options.layers Couches métier.
     * @param {string} options.basemap Fond actif.
     * @param {object[]} options.basemaps Fonds disponibles.
     * @returns {Promise<void>} Résolue quand le téléchargement est déclenché.
     */
    async downloadMapPng({ map, layers, basemap, basemaps = BASEMAPS }) {
        await waitForNextPaint();

        let container = null;
        let exportMap = null;

        try {
            const bounds = map.getBounds();
            const style = this.buildExportStyle({ map, layers, basemap, basemaps });

            container = this.createExportContainer();
            exportMap = new this.maplibregl.Map({
                container,
                style,
                center: map.getCenter(),
                zoom: map.getZoom(),
                bearing: map.getBearing(),
                pitch: map.getPitch(),
                attributionControl: false,
                interactive: false,
                preserveDrawingBuffer: true,
                pixelRatio: 1,
                fadeDuration: 0,
            });

            exportMap.fitBounds(bounds, {
                bearing: map.getBearing(),
                duration: 0,
                linear: true,
                padding: 0,
                pitch: map.getPitch(),
            });

            await waitForMapIdle(exportMap);

            const canvas = exportMap.getCanvas();

            if (canvas.width < EXPORT_IMAGE_SIZE || canvas.height < EXPORT_IMAGE_SIZE) {
                throw new Error("L'image générée est inférieure à 2000 px de côté.");
            }

            const blob = await canvasToPngBlob(canvas);

            downloadBlob(blob, `carte-${getExportDateSlug()}.png`);
        } finally {
            exportMap?.remove();
            container?.remove();
        }
    }
}
