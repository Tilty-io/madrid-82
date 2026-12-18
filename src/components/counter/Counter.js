/**
 * Compteur numérique Alpine.js déclenché à l’entrée dans le viewport.
 */
export class Counter {
    /**
     * @param {{ duration?: number, threshold?: number }} options
     */
    constructor(options = {}) {
        /** @type {{ duration: number, threshold: number }} */
        this.options = {
            duration: 2000,
            threshold: 0.35,
            ...options,
        };

        /** @type {string} */
        this.formattedValue = '0';

        /** @type {number} */
        this.targetValue = 0;

        /** @type {number} */
        this.duration = this.options.duration;

        /** @type {number} */
        this.decimals = 0;

        /** @type {Intl.NumberFormat|null} */
        this._formatter = null;

        /** @type {IntersectionObserver|null} */
        this._observer = null;

        /** @type {MediaQueryList|null} */
        this._reducedMotion = null;

        /** @type {number|null} */
        this._animationFrame = null;

        /** @type {number|null} */
        this._startTime = null;

        /** @type {((event: Event) => void)|null} */
        this._onTiltyRefresh = null;

        /** @type {(() => void)|null} */
        this._onReducedMotionChange = null;
    }

    /**
     * Lit la configuration du composant et prépare son déclenchement.
     * @this {Counter & { $el: HTMLElement }}
     * @returns {void}
     */
    init() {
        this._reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        this._readSettings();
        this._observeTiltyRefresh();
        this._observeReducedMotion();
        this._startWhenVisible();
    }

    /**
     * Récupère la valeur et la durée depuis les attributs data du composant.
     * @this {Counter & { $el: HTMLElement }}
     * @returns {void}
     */
    _readSettings() {
        const rawValue = this.$el.dataset.counterValue?.trim().replace(',', '.') ?? '0';
        const parsedValue = Number.parseFloat(rawValue);
        const parsedDuration = Number.parseInt(this.$el.dataset.counterDuration ?? '', 10);
        const decimalPart = rawValue.split('.')[1] ?? '';

        this.targetValue = Number.isFinite(parsedValue) ? parsedValue : 0;
        this.duration = Number.isFinite(parsedDuration)
            ? Math.max(0, parsedDuration)
            : Math.max(0, this.options.duration);
        this.decimals = Math.min(6, decimalPart.length);
        this._formatter = new Intl.NumberFormat(document.documentElement.lang || 'fr-FR', {
            minimumFractionDigits: this.decimals,
            maximumFractionDigits: this.decimals,
        });
        this.formattedValue = this._format(0);
    }

    /**
     * Lance l’animation dès que le compteur devient visible.
     * @this {Counter & { $el: HTMLElement }}
     * @returns {void}
     */
    _startWhenVisible() {
        this._observer?.disconnect();
        this._observer = null;

        if (
            this._reducedMotion?.matches
            || typeof IntersectionObserver === 'undefined'
            || this.duration === 0
        ) {
            this._setFinalValue();
            return;
        }

        this._observer = new IntersectionObserver((entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;

            this._observer?.disconnect();
            this._observer = null;
            this._animate();
        }, { threshold: this.options.threshold });
        this._observer.observe(this.$el);
    }

    /**
     * Anime la valeur de zéro jusqu’à la cible.
     * @returns {void}
     */
    _animate() {
        this._cancelAnimation();
        this._startTime = null;
        this.formattedValue = this._format(0);
        this._animationFrame = requestAnimationFrame((timestamp) => this._step(timestamp));
    }

    /**
     * Met à jour une frame de l’animation avec un ralentissement progressif.
     * @param {number} timestamp
     * @returns {void}
     */
    _step(timestamp) {
        if (this._startTime === null) this._startTime = timestamp;

        const progress = Math.min((timestamp - this._startTime) / this.duration, 1);
        const easedProgress = 1 - ((1 - progress) ** 3);
        this.formattedValue = this._format(this.targetValue * easedProgress);

        if (progress < 1) {
            this._animationFrame = requestAnimationFrame((nextTimestamp) => this._step(nextTimestamp));
            return;
        }

        this._animationFrame = null;
        this.formattedValue = this._format(this.targetValue);
    }

    /**
     * Formate une valeur selon la langue de la page.
     * @param {number} value
     * @returns {string}
     */
    _format(value) {
        return this._formatter?.format(value) ?? String(value);
    }

    /**
     * Affiche immédiatement la valeur finale.
     * @returns {void}
     */
    _setFinalValue() {
        this._cancelAnimation();
        this.formattedValue = this._format(this.targetValue);
    }

    /**
     * Rejoue le compteur après une modification Tilty du bloc.
     * @this {Counter & { $el: HTMLElement }}
     * @returns {void}
     */
    _observeTiltyRefresh() {
        this._onTiltyRefresh = (event) => {
            const target = /** @type {CustomEvent} */ (event).detail?.target;
            if (!target || (!this.$el.contains(target) && !target.contains(this.$el) && this.$el !== target)) {
                return;
            }

            this._cancelAnimation();
            this._readSettings();
            this._startWhenVisible();
        };
        document.addEventListener('ty-wy:refresh', this._onTiltyRefresh);
    }

    /**
     * Adapte le compteur aux changements de préférence de mouvement réduit.
     * @returns {void}
     */
    _observeReducedMotion() {
        if (!this._reducedMotion) return;

        this._onReducedMotionChange = () => {
            this._cancelAnimation();
            this._startWhenVisible();
        };
        this._reducedMotion.addEventListener('change', this._onReducedMotionChange);
    }

    /**
     * Annule la frame en cours.
     * @returns {void}
     */
    _cancelAnimation() {
        if (this._animationFrame !== null) {
            cancelAnimationFrame(this._animationFrame);
            this._animationFrame = null;
        }
        this._startTime = null;
    }

    /**
     * Retire les observateurs et arrête l’animation.
     * @returns {void}
     */
    destroy() {
        this._cancelAnimation();
        this._observer?.disconnect();
        this._observer = null;

        if (this._onTiltyRefresh) {
            document.removeEventListener('ty-wy:refresh', this._onTiltyRefresh);
        }
        if (this._reducedMotion && this._onReducedMotionChange) {
            this._reducedMotion.removeEventListener('change', this._onReducedMotionChange);
        }
    }
}
