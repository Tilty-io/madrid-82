/**
 * Anime un élément vers le pointeur tant que celui-ci reste dans sa zone d'attraction.
 */
export class Magnetic {
    /**
     * @param {{ strength?: number, maxDistance?: number, proximity?: number }} options
     */
    constructor(options = {}) {
        /** @type {{ strength: number, maxDistance: number, proximity: number }} */
        this.options = {
            strength: 0.18,
            maxDistance: 16,
            proximity: 0,
            ...options,
        };

        /** @type {number} */
        this.x = 0;

        /** @type {number} */
        this.y = 0;

        /** @type {number} */
        this.angle = 0;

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
     * @param {EventTarget|null} [target] Élément fixe qui sert de repère.
     * @param {number} [proximity] Rayon d’attraction en pixels.
     * @returns {void}
     */
    attract(event, target = event.currentTarget, proximity = this.options.proximity) {
        if (
            event.pointerType !== 'mouse'
            || this._reducedMotion?.matches
        ) {
            this.release();
            return;
        }

        if (!(target instanceof HTMLElement)) return;

        const bounds = target.getBoundingClientRect();
        const centerX = bounds.left + (bounds.width / 2);
        const centerY = bounds.top + (bounds.height / 2);

        const outsideX = Math.max(bounds.left - event.clientX, event.clientX - bounds.right, 0);
        const outsideY = Math.max(bounds.top - event.clientY, event.clientY - bounds.bottom, 0);
        const approach = proximity > 0 ? Math.max(0, 1 - Math.hypot(outsideX, outsideY) / proximity) : 1;
        if (approach === 0) {
            this.release();
            return;
        }

        const pull = approach * approach * (3 - 2 * approach);
        this.x = this._clamp((event.clientX - centerX) * this.options.strength) * pull;
        this.y = this._clamp((event.clientY - centerY) * this.options.strength) * pull;
        this.isActive = true;

        const arrow = this.$refs?.arrow;
        if (!arrow) return;

        const arrowBounds = arrow.getBoundingClientRect();
        const dx = event.clientX - (arrowBounds.left + arrowBounds.width / 2);
        const dy = event.clientY - (arrowBounds.top + arrowBounds.height / 2);
        if (Math.hypot(dx, dy) < 6) return;

        const direction = Math.atan2(dy, dx) * 180 / Math.PI;
        // Prend le chemin le plus court, y compris au passage de -180° à 180°.
        this.angle = direction + 360 * Math.round((this.angle - direction) / 360);
    }

    /**
     * Replace l'élément au centre de sa zone d'attraction.
     * @returns {void}
     */
    release() {
        this.x = 0;
        this.y = 0;
        this.angle = 360 * Math.round(this.angle / 360);
        this.isActive = false;
    }

    /**
     * Expose les coordonnées et l’orientation sous forme de propriétés CSS.
     * @returns {string}
     */
    get magneticStyle() {
        const restingAngle = 360 * Math.round(this.angle / 360);
        return `--magnetic-x: ${this.x}px; --magnetic-y: ${this.y}px; --magnetic-angle: ${this.angle}deg; --magnetic-resting-angle: ${restingAngle}deg;`;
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
