/**
 * Anime un élément vers le pointeur tant que celui-ci reste dans sa zone d'attraction.
 */
export class Magnetic {
    /**
     * @param {{ strength?: number, maxDistance?: number }} options
     */
    constructor(options = {}) {
        /** @type {{ strength: number, maxDistance: number }} */
        this.options = {
            strength: 0.18,
            maxDistance: 16,
            ...options,
        };

        /** @type {number} */
        this.x = 0;

        /** @type {number} */
        this.y = 0;

        /** @type {boolean} */
        this.isActive = false;

        /** @type {MediaQueryList|null} */
        this._reducedMotion = null;
    }

    /**
     * Mémorise la préférence d'animation avant la première interaction.
     * @returns {void}
     */
    init() {
        this._reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    }

    /**
     * Calcule l'attraction depuis le centre de la zone survolée.
     * @param {PointerEvent} event
     * @returns {void}
     */
    attract(event) {
        if (
            event.pointerType !== 'mouse'
            || this._reducedMotion?.matches
        ) {
            this.release();
            return;
        }

        const target = event.currentTarget;
        if (!(target instanceof HTMLElement)) return;

        const bounds = target.getBoundingClientRect();
        const centerX = bounds.left + (bounds.width / 2);
        const centerY = bounds.top + (bounds.height / 2);

        this.x = this._clamp((event.clientX - centerX) * this.options.strength);
        this.y = this._clamp((event.clientY - centerY) * this.options.strength);
        this.isActive = true;
    }

    /**
     * Replace l'élément au centre de sa zone d'attraction.
     * @returns {void}
     */
    release() {
        this.x = 0;
        this.y = 0;
        this.isActive = false;
    }

    /**
     * Expose les coordonnées sous forme de propriétés CSS.
     * @returns {string}
     */
    get magneticStyle() {
        return `--magnetic-x: ${this.x}px; --magnetic-y: ${this.y}px;`;
    }

    /**
     * Limite le déplacement afin que l'élément reste proche de son point d'origine.
     * @param {number} value
     * @returns {number}
     */
    _clamp(value) {
        const distance = Math.min(this.options.maxDistance, Math.max(-this.options.maxDistance, value));
        return Math.round(distance * 100) / 100;
    }
}
