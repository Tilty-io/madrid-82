import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
    BASEMAPS,
    MAP_ERRORS,
    createMapStyle,
} from './map-config.js';
import { FeatureInfoService } from './FeatureInfoService.js';
import { LayerCatalogService } from './LayerCatalogService.js';
import { MapExportService } from './MapExportService.js';
import { MapLayerService } from './MapLayerService.js';
import {
    clampLayerOpacity,
    formatLayerOpacity,
    opacityToPercent,
} from './formatters.js';

const MAP_CONFIG_ATTRIBUTES = [
    'data-map-center-lng',
    'data-map-center-lat',
    'data-map-zoom',
    'data-map-min-zoom',
    'data-map-max-zoom',
    'data-map-pitch',
    'data-map-basemap',
    'data-map-bounds-west',
    'data-map-bounds-south',
    'data-map-bounds-east',
    'data-map-bounds-north',
];
const MAPLIBRE_MIN_ZOOM = 0;
const MAPLIBRE_MAX_ZOOM = 24;
const DEFAULT_MIN_ZOOM = 0;
const DEFAULT_MAX_ZOOM = 22;
const MIN_LONGITUDE = -180;
const MAX_LONGITUDE = 180;
const MIN_LATITUDE = -85.051129;
const MAX_LATITUDE = 85.051129;
const MAP_REINITIALIZE_DELAY = 120;
/** @type {Record<string, string>} */
const MAP_LOCALE_FR = Object.freeze({
    'CooperativeGesturesHandler.WindowsHelpText': 'Utilisez Ctrl + la molette pour zoomer sur la carte',
    'CooperativeGesturesHandler.MacHelpText': 'Utilisez ⌘ + la molette pour zoomer sur la carte',
    'CooperativeGesturesHandler.MobileHelpText': 'Utilisez deux doigts pour déplacer la carte',
});

/**
 * Parse un nombre depuis le HTML avec fallback.
 * @param {unknown} value Valeur brute.
 * @param {number} fallback Valeur de secours.
 * @returns {number} Nombre exploitable.
 */
function parseHtmlNumber(value, fallback) {
    const rawValue = String(value ?? '').trim();

    if (!rawValue) {
        return fallback;
    }

    const parsed = Number(rawValue);

    return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Parse un nombre optionnel depuis le HTML.
 * @param {unknown} value Valeur brute.
 * @returns {number | null} Nombre exploitable ou `null`.
 */
function parseOptionalHtmlNumber(value) {
    const rawValue = String(value ?? '').trim();

    if (!rawValue) {
        return null;
    }

    const parsed = Number(rawValue);

    return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Contraint un nombre dans un intervalle.
 * @param {number} value Valeur à borner.
 * @param {number} min Valeur minimale.
 * @param {number} max Valeur maximale.
 * @returns {number} Valeur bornée.
 */
function clampNumber(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

/**
 * Lit et borne une valeur de zoom MapLibre.
 * @param {unknown} value Valeur HTML.
 * @param {number} fallback Valeur de secours.
 * @returns {number} Zoom normalisé.
 */
function normalizeZoom(value, fallback) {
    return clampNumber(parseHtmlNumber(value, fallback), MAPLIBRE_MIN_ZOOM, MAPLIBRE_MAX_ZOOM);
}

/**
 * Range les bornes de zoom dans l'ordre attendu.
 * @param {number} minZoom Zoom minimum.
 * @param {number} maxZoom Zoom maximum.
 * @returns {[number, number]} Intervalle normalisé.
 */
function normalizeZoomRange(minZoom, maxZoom) {
    return [
        Math.min(minZoom, maxZoom),
        Math.max(minZoom, maxZoom),
    ];
}

/**
 * Lit une emprise MapLibre depuis les attributs HTML.
 * @param {DOMStringMap} dataset Attributs `data-*` de la carte.
 * @returns {[[number, number], [number, number]] | null} Emprise sud-ouest / nord-est.
 */
function readHtmlMaxBounds(dataset) {
    const west = parseOptionalHtmlNumber(dataset.mapBoundsWest);
    const south = parseOptionalHtmlNumber(dataset.mapBoundsSouth);
    const east = parseOptionalHtmlNumber(dataset.mapBoundsEast);
    const north = parseOptionalHtmlNumber(dataset.mapBoundsNorth);

    if ([west, south, east, north].some((coordinate) => coordinate === null)) {
        return null;
    }

    const boundedWest = clampNumber(west, MIN_LONGITUDE, MAX_LONGITUDE);
    const boundedEast = clampNumber(east, MIN_LONGITUDE, MAX_LONGITUDE);
    const boundedSouth = clampNumber(south, MIN_LATITUDE, MAX_LATITUDE);
    const boundedNorth = clampNumber(north, MIN_LATITUDE, MAX_LATITUDE);
    const minLng = Math.min(boundedWest, boundedEast);
    const maxLng = Math.max(boundedWest, boundedEast);
    const minLat = Math.min(boundedSouth, boundedNorth);
    const maxLat = Math.max(boundedSouth, boundedNorth);

    if (minLng === maxLng || minLat === maxLat) {
        return null;
    }

    return [
        [minLng, minLat],
        [maxLng, maxLat],
    ];
}

/**
 * Replace le centre dans l'emprise autorisée.
 * @param {[number, number]} center Centre lu depuis le HTML.
 * @param {[[number, number], [number, number]] | null} bounds Emprise autorisée.
 * @returns {[number, number]} Centre normalisé.
 */
function clampCenterToBounds(center, bounds) {
    if (!bounds) {
        return center;
    }

    return [
        clampNumber(center[0], bounds[0][0], bounds[1][0]),
        clampNumber(center[1], bounds[0][1], bounds[1][1]),
    ];
}

/**
 * Composant Alpine pilotant une carte MapLibre déclarée en HTML.
 */
export class InteractiveMap {
    static nextInstanceId = 1;

    constructor() {
        /** @type {string} */
        this.instanceId = `interactive-map-${InteractiveMap.nextInstanceId}`;
        InteractiveMap.nextInstanceId += 1;

        /** @type {import('maplibre-gl').Map | null} */
        this.map = null;

        /** @type {ResizeObserver | null} */
        this.resizeObserver = null;

        /** @type {MutationObserver | null} */
        this.htmlMutationObserver = null;

        /** @type {number | null} */
        this.reinitializeTimer = null;

        /** @type {number} */
        this.lifecycleRevision = 0;

        /** @type {[number, number]} */
        this.center = [2.9963, 42.8477];

        /** @type {number} */
        this.zoom = 12;

        /** @type {number} */
        this.minZoom = DEFAULT_MIN_ZOOM;

        /** @type {number} */
        this.maxZoom = DEFAULT_MAX_ZOOM;

        /** @type {[[number, number], [number, number]] | null} */
        this.maxBounds = null;

        /** @type {number} */
        this.pitch = 0;

        /** @type {string} */
        this.basemap = 'default';

        /** @type {object[]} */
        this.basemaps = BASEMAPS.map((basemap) => ({ ...basemap }));

        /** @type {object[]} */
        this.sigLayers = [];

        /** @type {Array<{ id: string, panelId: string, label: string, isGroup: boolean, expanded: boolean, layerIndexes: number[] }>} */
        this.layerMenuSections = [];

        /** @type {Array<{ label: string, url: string, message: string }>} */
        this.layerLoadErrors = [];

        /** @type {boolean} */
        this.isExportingGeoJson = false;

        /** @type {boolean} */
        this.isExportingPng = false;

        /** @type {string} */
        this.exportError = '';

        /** @type {object | null} */
        this.featureInfo = null;

        /** @type {string | null} */
        this.openToolbarMenu = null;

        /** @type {LayerCatalogService | null} */
        this.layerCatalogService = null;

        /** @type {FeatureInfoService | null} */
        this.featureInfoService = null;

        /** @type {MapExportService | null} */
        this.mapExportService = null;

        /** @type {MapLayerService | null} */
        this.mapLayerService = null;
    }

    /**
     * Initialise le composant Alpine et la carte MapLibre.
     * @returns {void}
     */
    init() {
        if (this.map) {
            return;
        }

        this.startHtmlMutationObserver();
        this.initializeMapFromHtml();
    }

    /**
     * Initialise MapLibre depuis le DOM courant.
     * @returns {void}
     */
    initializeMapFromHtml() {
        const revision = this.lifecycleRevision;

        this.syncHtmlConfiguration();
        this.ensureServices();
        this.loadHtmlLayerDefinitions();

        this.$nextTick(() => {
            if (revision !== this.lifecycleRevision || this.map) {
                return;
            }

            try {
                const mapOptions = {
                    container: this.$refs.map,
                    style: createMapStyle(this.basemap),
                    center: this.center,
                    zoom: this.zoom,
                    minZoom: this.minZoom,
                    maxZoom: this.maxZoom,
                    pitch: this.pitch,
                    attributionControl: false,
                    cooperativeGestures: this.$el.dataset.mapMode !== 'fullscreen',
                    locale: MAP_LOCALE_FR,
                };

                if (this.maxBounds) {
                    mapOptions.maxBounds = this.maxBounds;
                }

                this.map = new maplibregl.Map(mapOptions);

                this.map.addControl(new maplibregl.NavigationControl(), 'top-right');
                this.map.addControl(new maplibregl.FullscreenControl({ container: this.$el }), 'top-right');
                this.map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
                this.map.on('movestart', () => this.closeFeatureInfo());
                this.map.on('click', (event) => this.closeFeatureInfoOnEmptyMapClick(event));

                this.map.once('load', () => {
                    if (revision !== this.lifecycleRevision) {
                        return;
                    }

                    this.setBasemap(this.basemap);
                    this.ensureSelectedFeatureLayer();
                    this.loadDefaultVisibleLayers();
                });

                this.resizeObserver = new ResizeObserver(() => this.map?.resize());
                this.resizeObserver.observe(this.$refs.map);
            } catch (error) {
                console.error(error);
                this.exportError = MAP_ERRORS.MAP_INIT;
            }
        });
    }

    /**
     * Nettoie MapLibre quand Alpine détruit le composant.
     * @returns {void}
     */
    destroy() {
        this.lifecycleRevision += 1;
        this.clearReinitializeTimer();
        this.stopHtmlMutationObserver();
        this.removeMap();
    }

    /**
     * Détruit seulement l'instance MapLibre courante.
     * @returns {void}
     */
    removeMap() {
        this.resizeObserver?.disconnect();
        this.resizeObserver = null;
        this.map?.remove();
        this.map = null;
    }

    /**
     * Remet les valeurs HTML par défaut avant relecture du DOM.
     * @returns {void}
     */
    resetHtmlConfigurationDefaults() {
        this.center = [2.9963, 42.8477];
        this.zoom = 12;
        this.minZoom = DEFAULT_MIN_ZOOM;
        this.maxZoom = DEFAULT_MAX_ZOOM;
        this.maxBounds = null;
        this.pitch = 0;
        this.basemap = 'default';
    }

    /**
     * Nettoie l'état runtime avant une réinitialisation depuis Tilty.
     * @returns {void}
     */
    resetRuntimeState() {
        this.sigLayers = [];
        this.layerMenuSections = [];
        this.layerLoadErrors = [];
        this.isExportingGeoJson = false;
        this.isExportingPng = false;
        this.exportError = '';
        this.featureInfo = null;
        this.openToolbarMenu = null;
    }

    /**
     * Retourne la zone HTML où les couches sont déclarées.
     * @returns {HTMLElement | null} Conteneur de définitions.
     */
    getLayerDefinitionsElement() {
        return this.$el.querySelector('[data-map-layer-definitions]');
    }

    /**
     * Observe les changements DOM produits par Tilty sur la configuration carte.
     * @returns {void}
     */
    startHtmlMutationObserver() {
        if (this.htmlMutationObserver) {
            return;
        }

        this.htmlMutationObserver = new MutationObserver((mutations) => {
            if (this.shouldReinitializeForMutations(mutations)) {
                this.scheduleReinitializeFromHtml();
            }
        });

        this.htmlMutationObserver.observe(this.$el, {
            attributes: true,
            attributeFilter: MAP_CONFIG_ATTRIBUTES,
        });

        const layerDefinitions = this.getLayerDefinitionsElement();

        if (layerDefinitions) {
            this.htmlMutationObserver.observe(layerDefinitions, {
                attributes: true,
                characterData: true,
                childList: true,
                subtree: true,
            });
        }
    }

    /**
     * Arrête l'observation du DOM HTML.
     * @returns {void}
     */
    stopHtmlMutationObserver() {
        this.htmlMutationObserver?.disconnect();
        this.htmlMutationObserver = null;
    }

    /**
     * Détermine si une mutation Tilty doit relancer la carte.
     * @param {MutationRecord[]} mutations Mutations observées.
     * @returns {boolean} `true` si la carte doit être reconstruite.
     */
    shouldReinitializeForMutations(mutations) {
        return mutations.some((mutation) => {
            if (mutation.type === 'attributes' && mutation.target === this.$el) {
                return MAP_CONFIG_ATTRIBUTES.includes(mutation.attributeName || '');
            }

            return this.getLayerDefinitionsElement()?.contains(mutation.target);
        });
    }

    /**
     * Programme une réinitialisation après stabilisation des mutations Tilty.
     * @returns {void}
     */
    scheduleReinitializeFromHtml() {
        this.clearReinitializeTimer();

        this.reinitializeTimer = window.setTimeout(() => {
            this.reinitializeTimer = null;
            this.reinitializeFromHtml();
        }, MAP_REINITIALIZE_DELAY);
    }

    /**
     * Annule la réinitialisation programmée.
     * @returns {void}
     */
    clearReinitializeTimer() {
        if (this.reinitializeTimer === null) {
            return;
        }

        window.clearTimeout(this.reinitializeTimer);
        this.reinitializeTimer = null;
    }

    /**
     * Reconstruit la carte depuis le HTML courant.
     * @returns {void}
     */
    reinitializeFromHtml() {
        this.lifecycleRevision += 1;
        this.closeToolbarMenus();
        this.removeMap();
        this.resetHtmlConfigurationDefaults();
        this.resetRuntimeState();
        this.initializeMapFromHtml();
    }

    /**
     * Lit la configuration déclarée sur l'élément racine HTML.
     * @returns {void}
     */
    syncHtmlConfiguration() {
        const dataset = this.$el.dataset;
        const lng = parseHtmlNumber(dataset.mapCenterLng, this.center[0]);
        const lat = parseHtmlNumber(dataset.mapCenterLat, this.center[1]);
        const minZoom = normalizeZoom(dataset.mapMinZoom, this.minZoom);
        const maxZoom = normalizeZoom(dataset.mapMaxZoom, this.maxZoom);
        const [normalizedMinZoom, normalizedMaxZoom] = normalizeZoomRange(minZoom, maxZoom);

        this.minZoom = normalizedMinZoom;
        this.maxZoom = normalizedMaxZoom;
        this.maxBounds = readHtmlMaxBounds(dataset);
        this.center = clampCenterToBounds([lng, lat], this.maxBounds);
        this.zoom = clampNumber(parseHtmlNumber(dataset.mapZoom, this.zoom), this.minZoom, this.maxZoom);
        this.pitch = parseHtmlNumber(dataset.mapPitch, this.pitch);

        if (this.basemaps.some((basemap) => basemap.id === dataset.mapBasemap)) {
            this.basemap = dataset.mapBasemap;
        }
    }

    /**
     * Instancie les services liés à l'instance courante.
     * @returns {void}
     */
    ensureServices() {
        if (!this.layerCatalogService) {
            this.layerCatalogService = new LayerCatalogService({ instanceId: this.instanceId });
        }

        if (!this.featureInfoService) {
            this.featureInfoService = new FeatureInfoService({ instanceId: this.instanceId });
        }

        if (!this.mapExportService) {
            this.mapExportService = new MapExportService({ maplibregl });
        }

        if (!this.mapLayerService) {
            this.mapLayerService = new MapLayerService({
                getMap: () => this.map,
                onOpenFeatureInfo: (layer, event) => this.openFeatureInfo(layer, event),
                onMoveSelectedFeatureLayersToTop: () => this.moveSelectedFeatureLayersToTop(),
            });
        }
    }

    /**
     * Lit les groupes et les couches déclarés dans le slot HTML du composant.
     * @returns {void}
     */
    loadHtmlLayerDefinitions() {
        this.ensureServices();
        const entries = this.layerCatalogService.readHtmlLayerCatalog(this.$el);
        let currentSection = null;

        this.sigLayers = [];
        this.layerMenuSections = [];

        for (const entry of entries) {
            if (entry.type === 'group') {
                currentSection = {
                    id: `${this.instanceId}-${entry.id}`,
                    panelId: `${this.instanceId}-${entry.id}-layers`,
                    label: entry.label,
                    isGroup: true,
                    expanded: false,
                    layerIndexes: [],
                };
                this.layerMenuSections.push(currentSection);
                continue;
            }

            const layerIndex = this.sigLayers.length;
            const layer = this.layerCatalogService.buildPendingLayer(entry, layerIndex);

            if (!currentSection) {
                currentSection = {
                    id: `${this.instanceId}-ungrouped`,
                    panelId: `${this.instanceId}-ungrouped-layers`,
                    label: '',
                    isGroup: false,
                    expanded: true,
                    layerIndexes: [],
                };
                this.layerMenuSections.push(currentSection);
            }

            this.sigLayers.push(layer);
            currentSection.layerIndexes.push(layerIndex);
        }

        this.layerMenuSections = this.layerMenuSections
            .filter((section) => section.layerIndexes.length > 0);
    }

    /**
     * Charge les couches marquées `data-default-visible="true"`.
     * @returns {void}
     */
    loadDefaultVisibleLayers() {
        this.sigLayers.forEach((layer, index) => {
            if (layer.enabled && layer.manifestEntry) {
                this.loadRuntimeLayer(layer.manifestEntry, index, true);
            }
        });
    }

    /**
     * Délègue la création des couches de surbrillance.
     * @returns {void}
     */
    ensureSelectedFeatureLayer() {
        this.featureInfoService?.ensureSelectedFeatureLayer(this.map);
    }

    /**
     * Replace la surbrillance au-dessus des couches métier.
     * @returns {void}
     */
    moveSelectedFeatureLayersToTop() {
        this.featureInfoService?.moveSelectedFeatureLayersToTop(this.map);
    }

    /**
     * Met à jour la surbrillance pour l'entité cliquée.
     * @param {GeoJSON.Feature} feature Entité sélectionnée.
     * @returns {void}
     */
    updateSelectedFeature(feature) {
        this.featureInfoService?.updateSelectedFeature(this.map, feature);
    }

    /**
     * Vide la surbrillance.
     * @returns {void}
     */
    clearSelectedFeature() {
        this.featureInfoService?.clearSelectedFeature(this.map);
    }

    /**
     * Retourne toutes les couches connues.
     * @returns {object[]} Couches métier.
     */
    allLayers() {
        return this.sigLayers;
    }

    /**
     * Retourne les couches courantes d'une section du menu.
     * @param {{ layerIndexes: number[] }} section Section du panneau.
     * @returns {object[]} Couches associées à la section.
     */
    layersForMenuSection(section) {
        return section.layerIndexes
            .map((index) => this.sigLayers[index])
            .filter(Boolean);
    }

    /**
     * Recherche une couche dans les collections Alpine.
     * @param {string} id Identifiant métier.
     * @returns {{ layer: object, index: number, layers: object[] } | null} Résultat.
     */
    findLayerById(id) {
        const sigIndex = this.sigLayers.findIndex((candidate) => candidate.id === id);

        if (sigIndex !== -1) {
            return {
                layer: this.sigLayers[sigIndex],
                index: sigIndex,
                layers: this.sigLayers,
            };
        }

        return null;
    }

    /**
     * Charge une couche GeoJSON au moment où elle doit être affichée.
     * @param {object} entry Entrée HTML.
     * @param {number} index Position de la couche.
     * @param {boolean} enabled Visibilité souhaitée.
     * @returns {Promise<object | null>} Couche chargée ou `null`.
     */
    async loadRuntimeLayer(entry, index, enabled = true) {
        const revision = this.lifecycleRevision;
        const pendingLayer = this.sigLayers[index];

        if (!pendingLayer) {
            return null;
        }

        if (pendingLayer.geojson) {
            pendingLayer.enabled = enabled;
            this.setSigLayerVisibility(pendingLayer);

            return pendingLayer;
        }

        pendingLayer.enabled = enabled;
        pendingLayer.isLoading = true;
        pendingLayer.loadError = null;

        try {
            const geojson = await this.layerCatalogService.loadGeoJson(entry);

            if (revision !== this.lifecycleRevision || !this.map) {
                return null;
            }

            const layer = this.layerCatalogService.buildRuntimeLayer(entry, geojson, index);

            layer.manifestEntry = entry;
            layer.enabled = enabled;
            layer.opacity = pendingLayer.opacity;
            layer.opacityMenuOpen = pendingLayer.opacityMenuOpen;
            layer.legendExpanded = pendingLayer.legendExpanded;
            layer.isLoading = false;
            layer.loadError = null;

            this.addRuntimeLayer(layer, geojson, this.sigLayers, index);

            return layer;
        } catch (error) {
            console.error(error);

            if (revision !== this.lifecycleRevision) {
                return null;
            }

            if (this.sigLayers[index]) {
                this.sigLayers[index].enabled = false;
                this.sigLayers[index].isLoading = false;
                this.sigLayers[index].loadError = MAP_ERRORS.LAYER_LOAD;
            }

            this.layerLoadErrors.push({
                label: entry.label || entry.url,
                url: entry.url,
                message: MAP_ERRORS.LAYER_LOAD,
            });

            return null;
        }
    }

    /**
     * Ajoute une couche métier à MapLibre.
     * @param {object} layer Couche métier.
     * @param {GeoJSON.FeatureCollection} geojson Données.
     * @param {object[]} layers Collection Alpine.
     * @param {number} index Position.
     * @returns {void}
     */
    addRuntimeLayer(layer, geojson, layers = this.sigLayers, index = layers.length) {
        this.ensureServices();
        this.mapLayerService.addRuntimeLayer(layer, geojson, layers, index);
    }

    /**
     * Ouvre la fiche d'information pour l'entité cliquée.
     * @param {object} layer Couche propriétaire.
     * @param {object} event Événement MapLibre.
     * @returns {void}
     */
    openFeatureInfo(layer, event) {
        const renderedFeature = event.features?.[0];

        if (!renderedFeature) {
            return;
        }

        const feature = Number.isInteger(renderedFeature.id)
            ? layer.geojson?.features?.[renderedFeature.id] || renderedFeature
            : renderedFeature;

        this.closeToolbarMenus();
        this.updateSelectedFeature(feature);
        this.featureInfo = this.featureInfoService.buildFeatureInfo(
            layer,
            feature.properties || {},
            this.featureInfoService.getFeatureInfoClickPoint(this.map, event),
        );
    }

    /**
     * Retourne le style inline de la fiche courante.
     * @returns {string} Style CSS.
     */
    featureInfoPanelStyle() {
        return this.featureInfoService.getPanelStyle(this.featureInfo, this.$el);
    }

    /**
     * Ferme la fiche courante.
     * @returns {void}
     */
    closeFeatureInfo() {
        if (!this.featureInfo) {
            return;
        }

        this.featureInfo = null;
        this.clearSelectedFeature();
    }

    /**
     * Ferme la fiche si l'utilisateur clique une zone sans entité.
     * @param {object} event Événement de clic MapLibre.
     * @returns {void}
     */
    closeFeatureInfoOnEmptyMapClick(event) {
        if (this.featureInfoService.shouldCloseOnEmptyMapClick(this.map, this.featureInfo, event, this.allLayers())) {
            this.closeFeatureInfo();
        }
    }

    /**
     * Retourne les couches visibles et exportables.
     * @returns {object[]} Couches exportables.
     */
    visibleExportLayers() {
        return this.mapExportService.visibleExportLayers(this.allLayers());
    }

    /**
     * Indique si l'export GeoJSON est disponible.
     * @returns {boolean} Disponibilité.
     */
    canExportGeoJson() {
        return this.mapExportService.canExportGeoJson(this.allLayers());
    }

    /**
     * Télécharge une FeatureCollection fusionnant les couches visibles.
     * @returns {Promise<void>}
     */
    async downloadVisibleGeoJson() {
        if (this.isExportingGeoJson || this.isExportingPng) {
            return;
        }

        this.exportError = '';

        if (!this.canExportGeoJson()) {
            this.exportError = MAP_ERRORS.GEOJSON_EXPORT;
            return;
        }

        this.isExportingGeoJson = true;

        try {
            await this.mapExportService.downloadVisibleGeoJson(this.allLayers());
            this.closeToolbarMenus();
        } catch (error) {
            console.error(error);
            this.exportError = MAP_ERRORS.GEOJSON_EXPORT;
        } finally {
            this.isExportingGeoJson = false;
        }
    }

    /**
     * Télécharge la vue courante en PNG carré.
     * @returns {Promise<void>}
     */
    async downloadMapPng() {
        if (!this.map || this.isExportingGeoJson || this.isExportingPng) {
            return;
        }

        this.exportError = '';
        this.isExportingPng = true;

        try {
            await this.mapExportService.downloadMapPng({
                map: this.map,
                layers: this.allLayers(),
                basemap: this.basemap,
                basemaps: this.basemaps,
            });
            this.closeToolbarMenus();
        } catch (error) {
            console.error(error);
            this.exportError = MAP_ERRORS.PNG_EXPORT;
        } finally {
            this.isExportingPng = false;
        }
    }

    /**
     * Active ou désactive une couche.
     * @param {string} id Identifiant de couche.
     * @param {boolean} enabled Visibilité souhaitée.
     * @returns {Promise<void>}
     */
    async setSigLayerEnabled(id, enabled) {
        const result = this.findLayerById(id);
        const layer = result?.layer;

        if (!layer || layer.isLoading || layer.loadError) {
            return;
        }

        if (enabled && !layer.geojson && layer.manifestEntry) {
            await this.loadRuntimeLayer(layer.manifestEntry, result.index, true);
            return;
        }

        layer.enabled = enabled;
        this.setSigLayerVisibility(layer);

        if (!enabled && this.featureInfo?.layerId === id) {
            this.closeFeatureInfo();
        }
    }

    /**
     * Applique la visibilité courante à toutes les sous-couches MapLibre.
     * @param {object} layer Couche métier.
     * @returns {void}
     */
    setSigLayerVisibility(layer) {
        this.ensureServices();
        this.mapLayerService.setLayerVisibility(layer);
    }

    /**
     * Ouvre ou ferme la légende d'une couche.
     * @param {string} id Identifiant de couche.
     * @returns {Promise<void>}
     */
    async toggleLayerLegend(id) {
        const result = this.findLayerById(id);
        const layer = result?.layer;

        if (!layer) {
            return;
        }

        layer.legendExpanded = !layer.legendExpanded;

        if (layer.legendExpanded && !layer.geojson && layer.manifestEntry && !layer.isLoading && !layer.loadError) {
            await this.loadRuntimeLayer(layer.manifestEntry, result.index, layer.enabled);
        }
    }

    /**
     * Convertit une opacité entre 0 et 1 en pourcentage.
     * @param {number} opacity Opacité.
     * @returns {number} Pourcentage.
     */
    opacityToPercent(opacity) {
        return opacityToPercent(opacity);
    }

    /**
     * Formate une opacité pour l'interface.
     * @param {number} opacity Opacité.
     * @returns {string} Pourcentage affichable.
     */
    formatLayerOpacity(opacity) {
        return formatLayerOpacity(opacity);
    }

    /**
     * Ouvre le menu d'opacité d'une couche et ferme les autres.
     * @param {string} id Identifiant de couche.
     * @returns {void}
     */
    toggleLayerOpacityMenu(id) {
        for (const layer of this.allLayers()) {
            layer.opacityMenuOpen = layer.id === id ? !layer.opacityMenuOpen : false;
        }
    }

    /**
     * Ferme tous les menus d'opacité.
     * @returns {void}
     */
    closeLayerOpacityMenus() {
        for (const layer of this.allLayers()) {
            layer.opacityMenuOpen = false;
        }
    }

    /**
     * Met à jour l'opacité globale d'une couche.
     * @param {string} id Identifiant de couche.
     * @param {number} opacity Opacité.
     * @returns {void}
     */
    setSigLayerOpacity(id, opacity) {
        const layer = this.findLayerById(id)?.layer;

        if (!layer) {
            return;
        }

        layer.opacity = clampLayerOpacity(opacity);
        this.applySigLayerOpacity(layer);
    }

    /**
     * Applique l'opacité globale aux sous-couches MapLibre.
     * @param {object} layer Couche métier.
     * @returns {void}
     */
    applySigLayerOpacity(layer) {
        this.ensureServices();
        this.mapLayerService.applyLayerOpacity(layer);
    }

    /**
     * Change le fond de carte visible.
     * @param {string} id Identifiant de fond.
     * @returns {void}
     */
    setBasemap(id) {
        if (!this.basemaps.some((basemap) => basemap.id === id)) {
            return;
        }

        this.basemap = id;

        if (!this.map) {
            return;
        }

        for (const basemap of this.basemaps) {
            if (this.map.getLayer(basemap.layerId)) {
                this.map.setLayoutProperty(
                    basemap.layerId,
                    'visibility',
                    basemap.id === this.basemap ? 'visible' : 'none',
                );
            }
        }
    }

    /**
     * Retourne le libellé du fond courant.
     * @returns {string} Libellé.
     */
    currentBasemapLabel() {
        return this.basemaps.find((basemap) => basemap.id === this.basemap)?.label || 'Default';
    }

    /**
     * Regroupe les menus `details`.
     * @returns {Record<string, HTMLDetailsElement | undefined>} Menus.
     */
    toolbarMenus() {
        return {
            basemap: this.$refs.basemapMenu,
            layers: this.$refs.layersMenu,
            export: this.$refs.exportMenu,
        };
    }

    /**
     * Synchronise l'état Alpine quand un menu natif `details` change.
     * @param {string} menu Menu concerné.
     * @param {Event} event Événement `toggle`.
     * @returns {void}
     */
    handleToolbarMenuToggle(menu, event) {
        const target = /** @type {HTMLDetailsElement} */ (event.target);

        if (target.open) {
            this.openToolbarMenu = menu;
            this.closeSiblingMenu(menu);
            return;
        }

        if (menu === 'layers') {
            this.closeLayerOpacityMenus();
        }

        if (this.openToolbarMenu === menu) {
            this.openToolbarMenu = null;
        }
    }

    /**
     * Ferme les menus voisins.
     * @param {string} menu Menu à garder.
     * @returns {void}
     */
    closeSiblingMenu(menu) {
        const menus = this.toolbarMenus();

        for (const [key, menuRef] of Object.entries(menus)) {
            if (key !== menu && menuRef) {
                menuRef.open = false;
            }
        }
    }

    /**
     * Ferme tous les menus de la barre d'outils.
     * @returns {void}
     */
    closeToolbarMenus() {
        for (const menu of Object.values(this.toolbarMenus())) {
            if (menu) {
                menu.open = false;
            }
        }

        this.closeLayerOpacityMenus();
        this.openToolbarMenu = null;
    }
}
