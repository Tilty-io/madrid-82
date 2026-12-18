import { EXPORT_IDLE_TIMEOUT_MS } from './map-config.js';

/**
 * Copie un objet strictement JSON.
 * @template T
 * @param {T} value Valeur compatible JSON.
 * @returns {T} Copie profonde.
 */
export function cloneJson(value) {
    return JSON.parse(JSON.stringify(value));
}

/**
 * Produit un suffixe de date stable pour les fichiers téléchargés.
 * @param {Date} date Date à formatter.
 * @returns {string} Date au format `YYYY-MM-DD`.
 */
export function getExportDateSlug(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

/**
 * Déclenche un téléchargement navigateur à partir d'un Blob.
 * @param {Blob} blob Contenu à télécharger.
 * @param {string} filename Nom proposé au navigateur.
 * @returns {void}
 */
export function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

/**
 * Convertit un canvas MapLibre en PNG téléchargeable.
 * @param {HTMLCanvasElement} canvas Canvas rendu par MapLibre.
 * @returns {Promise<Blob>} Blob PNG.
 */
export function canvasToPngBlob(canvas) {
    return new Promise((resolve, reject) => {
        try {
            canvas.toBlob((blob) => {
                if (!blob) {
                    reject(new Error("Le PNG n'a pas pu être généré depuis la carte."));
                    return;
                }

                resolve(blob);
            }, 'image/png');
        } catch (error) {
            reject(error);
        }
    });
}

/**
 * Attend deux frames pour laisser le navigateur afficher l'état de chargement.
 * @returns {Promise<void>} Promesse résolue après rendu.
 */
export function waitForNextPaint() {
    return new Promise((resolve) => {
        window.requestAnimationFrame(() => {
            window.requestAnimationFrame(resolve);
        });
    });
}

/**
 * Attend que la carte temporaire ait terminé son rendu.
 * @param {import('maplibre-gl').Map} map Carte MapLibre.
 * @param {number} timeout Durée maximale.
 * @returns {Promise<void>} Promesse résolue quand la carte est prête.
 */
export function waitForMapIdle(map, timeout = EXPORT_IDLE_TIMEOUT_MS) {
    return new Promise((resolve, reject) => {
        let timeoutId = null;

        const cleanup = () => {
            if (timeoutId) {
                window.clearTimeout(timeoutId);
            }
        };

        const finishAfterFrame = () => {
            cleanup();
            waitForNextPaint().then(resolve);
        };

        timeoutId = window.setTimeout(() => {
            cleanup();
            reject(new Error("Le rendu de la carte d'export a pris trop de temps."));
        }, timeout);

        if (map.loaded() && !map.isMoving() && map.areTilesLoaded()) {
            finishAfterFrame();
            return;
        }

        map.once('idle', finishAfterFrame);
    });
}
