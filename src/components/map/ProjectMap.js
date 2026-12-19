import maplibregl from 'maplibre-gl';
import { BASEMAPS, MAP_ERRORS, createMapStyle } from './map-config.js';

/**
 * Lit un repère Tilty en coordonnées MapLibre, ou écarte une saisie incomplète.
 * @param {DOMStringMap} dataset Valeurs rendues par Tilty.
 * @returns {{ lngLat: [number, number], name: string } | null}
 */
export function readProjectMapPin({ latitude, longitude, name }) {
    if (!latitude?.trim() || !longitude?.trim()) return null;

    const lat = Number(latitude.replace(',', '.'));
    const lng = Number(longitude.replace(',', '.'));
    if (!Number.isFinite(lat) || Math.abs(lat) > 85.051129 || !Number.isFinite(lng) || Math.abs(lng) > 180) {
        return null;
    }

    return { lngLat: [lng, lat], name: name?.trim() ?? '' };
}

/** Affiche les repères d’un projet et permet de changer de fond de carte. */
export class ProjectMap {
    /** @type {MutationObserver | null} */
    observer = null;

    /** @type {(() => void) | null} */
    disposeMap = null;

    /** Monte le bloc et suit les modifications partielles des repères dans Tilty. */
    init() {
        const config = this.$el.querySelector('[data-project-map-config]');
        this.observer = new MutationObserver(() => this.render(config));
        this.observer.observe(config, {
            attributeFilter: ['data-basemap', 'data-latitude', 'data-longitude', 'data-name'],
            childList: true,
            subtree: true,
        });
        this.render(config);
    }

    /**
     * Reconstruit la carte à partir des données rendues par Tilty.
     * @param {HTMLElement} config Conteneur des réglages et des repères.
     */
    render(config) {
        this.disposeMap?.();
        this.disposeMap = null;

        const pins = Array.from(config.querySelectorAll('[data-project-map-pin]'), (pin) => readProjectMapPin(pin.dataset))
            .filter(Boolean);
        const content = this.$el.querySelector('[data-project-map-content]');
        const canvas = content.querySelector('[data-project-map-canvas]');
        const picker = content.querySelector('[data-project-map-picker]');
        const select = picker.querySelector('select');
        const errorMessage = content.querySelector('[data-project-map-error]');

        content.hidden = pins.length === 0 && window.tyHtmlContext !== 'cms';
        canvas.hidden = picker.hidden = pins.length === 0;
        errorMessage.hidden = true;
        if (!pins.length) return;

        const initialBasemap = config.dataset.basemap;
        select.value = BASEMAPS.some(({ id }) => id === initialBasemap) ? initialBasemap : 'default';

        try {
            const map = new maplibregl.Map({
                container: canvas,
                style: createMapStyle(select.value),
                center: pins[0].lngLat,
                zoom: 15,
                maxZoom: 19,
                cooperativeGestures: true,
                attributionControl: { compact: false },
                locale: { 'Map.Title': canvas.getAttribute('aria-label') },
            });
            const markers = [];
            const changeBasemap = () => map.setStyle(createMapStyle(select.value));
            this.disposeMap = () => {
                select.removeEventListener('change', changeBasemap);
                markers.forEach((marker) => marker.remove());
                map.remove();
            };

            const bounds = new maplibregl.LngLatBounds();
            for (const { lngLat, name } of pins) {
                const element = document.createElement('div');
                element.className = 'project-map-marker';
                element.append(document.createElement('span'));
                const marker = new maplibregl.Marker({ element }).setLngLat(lngLat);
                if (name) {
                    element.setAttribute('aria-label', name);
                    marker.setPopup(new maplibregl.Popup({ offset: 16, closeButton: false }).setText(name));
                }
                markers.push(marker.addTo(map));
                bounds.extend(lngLat);
            }
            if (pins.length > 1) map.fitBounds(bounds, { padding: 48, maxZoom: 15, duration: 0 });

            map.addControl(new maplibregl.NavigationControl({ showCompass: false }));
            select.addEventListener('change', changeBasemap);
        } catch (error) {
            this.disposeMap?.();
            this.disposeMap = null;
            canvas.hidden = picker.hidden = true;
            errorMessage.textContent = MAP_ERRORS.MAP_INIT;
            errorMessage.hidden = false;
            console.error(error);
        }
    }

    /** Libère la carte et les écouteurs quand le bloc est retiré. */
    destroy() {
        this.observer?.disconnect();
        this.disposeMap?.();
    }
}
