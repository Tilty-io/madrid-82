/**
 * Ticker Alpine.js à vitesse constante.
 *
 * La première séquence est répétée jusqu'à dépasser le conteneur, puis elle est
 * dupliquée à l'identique. L'animation parcourt exactement la largeur de cette
 * première séquence, ce qui rend la reprise invisible.
 */
export class Ticker {
    /**
     * @param {{ pixelsPerSecond?: number, pauseOnMouseEnter?: boolean }} options
     */
    constructor(options = {}) {
        /** @type {{ pixelsPerSecond: number, pauseOnMouseEnter: boolean }} */
        this.options = {
            pixelsPerSecond: 45,
            pauseOnMouseEnter: true,
            ...options,
        };

        /** @type {Animation|null} */
        this.animation = null;

        /** @type {HTMLElement|null} */
        this._track = null;

        /** @type {ResizeObserver|null} */
        this._resizeObserver = null;

        /** @type {MediaQueryList|null} */
        this._reducedMotion = null;

        /** @type {number|null} */
        this._rebuildFrame = null;

        /** @type {number} */
        this._observedWidth = 0;

        /** @type {((event: Event) => void)|null} */
        this._onTiltyRefresh = null;

        /** @type {(() => void)|null} */
        this._onMouseEnter = null;

        /** @type {(() => void)|null} */
        this._onMouseLeave = null;

        /** @type {(() => void)|null} */
        this._onReducedMotionChange = null;

        /** @type {((event: Event) => void)|null} */
        this._onMediaReady = null;
    }

    /**
     * Initialise la boucle, les interactions et les observateurs.
     * @this {Ticker & { $el: HTMLElement }}
     * @returns {void}
     */
    init() {
        this._track = this.$el.querySelector('[data-ticker-track]');
        if (!this._track) return;

        this._reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        this._bindInteractions();
        this._observeMedia();
        this._observeWidth();
        this._observeReducedMotion();
        this._observeTiltyRefresh();
        this._scheduleRebuild(false);
    }

    /**
     * Construit deux séquences identiques et démarre leur translation linéaire.
     * @param {boolean} preservePhase
     * @this {Ticker & { $el: HTMLElement }}
     * @returns {void}
     */
    _rebuild(preservePhase = true) {
        if (!this._track) return;

        const phase = preservePhase ? this._getPhase() : 0;
        this.animation?.cancel();
        this.animation = null;
        this._removeClones();

        if (this._reducedMotion?.matches) return;

        const originalItems = Array.from(this._track.children).filter((element) => (
            element instanceof HTMLElement
            && element.hasAttribute('data-ticker-item')
            && !element.hasAttribute('data-ticker-clone')
        ));
        const containerWidth = this.$el.clientWidth;
        const gap = Number.parseFloat(getComputedStyle(this._track).columnGap) || 0;

        if (originalItems.some((item) => (
            Array.from(item.querySelectorAll('img')).some((image) => !image.complete)
        ))) return;

        const originalDistance = originalItems.reduce(
            (distance, item) => distance + item.getBoundingClientRect().width + gap,
            0,
        );

        if (originalItems.length === 0 || containerWidth === 0 || originalDistance === 0) return;

        const repeatCount = Math.max(1, Math.floor((containerWidth + gap) / originalDistance) + 1);

        for (let repetition = 1; repetition < repeatCount; repetition += 1) {
            originalItems.forEach((item) => this._track?.append(this._createClone(item)));
        }

        const firstSequence = Array.from(this._track.children).filter((element) => (
            element instanceof HTMLElement && element.hasAttribute('data-ticker-item')
        ));
        firstSequence.forEach((item) => this._track?.append(this._createClone(item)));

        const cycleDistance = repeatCount * originalDistance;
        const pixelsPerSecond = Math.max(1, this.options.pixelsPerSecond);
        const duration = (cycleDistance / pixelsPerSecond) * 1000;

        this.animation = this._track.animate(
            [
                { transform: 'translate3d(0, 0, 0)' },
                { transform: `translate3d(${-cycleDistance}px, 0, 0)` },
            ],
            {
                duration,
                easing: 'linear',
                iterations: Infinity,
            },
        );
        this.animation.currentTime = phase * duration;

        if (this.options.pauseOnMouseEnter && this.$el.matches(':hover')) {
            this.animation.pause();
        }
    }

    /**
     * Retourne la progression normalisée de l'animation courante.
     * @returns {number}
     */
    _getPhase() {
        if (!this.animation) return 0;

        const duration = Number(this.animation.effect?.getTiming().duration);
        const currentTime = Number(this.animation.currentTime);
        if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(currentTime)) return 0;

        return (currentTime % duration) / duration;
    }

    /**
     * Crée une copie décorative sans identifiant ni liaison Alpine/Tilty.
     * @param {HTMLElement} source
     * @returns {HTMLElement}
     */
    _createClone(source) {
        const clone = /** @type {HTMLElement} */ (source.cloneNode(true));

        [clone, ...clone.querySelectorAll('*')].forEach((element) => {
            element.removeAttribute('id');
            Array.from(element.attributes).forEach(({ name }) => {
                if (name.startsWith('ty-') || name.startsWith('x-')) {
                    element.removeAttribute(name);
                }
            });
        });

        clone.dataset.tickerClone = '';
        clone.dataset.tickerItem = '';
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('img').forEach((image) => image.setAttribute('loading', 'eager'));
        clone.querySelectorAll('a, button, input, select, textarea, [tabindex]').forEach((element) => {
            element.setAttribute('tabindex', '-1');
        });
        return clone;
    }

    /**
     * Supprime les répétitions générées par le ticker.
     * @returns {void}
     */
    _removeClones() {
        this._track?.querySelectorAll('[data-ticker-clone]').forEach((clone) => clone.remove());
    }

    /**
     * Planifie un seul recalcul pour la prochaine frame.
     * @param {boolean} preservePhase
     * @returns {void}
     */
    _scheduleRebuild(preservePhase = true) {
        if (this._rebuildFrame !== null) cancelAnimationFrame(this._rebuildFrame);

        this._rebuildFrame = requestAnimationFrame(() => {
            this._rebuildFrame = null;
            this._rebuild(preservePhase);
        });
    }

    /**
     * Met l'animation en pause au survol si cette option est active.
     * @this {Ticker & { $el: HTMLElement }}
     * @returns {void}
     */
    _bindInteractions() {
        if (!this.options.pauseOnMouseEnter) return;

        this._onMouseEnter = () => this.animation?.pause();
        this._onMouseLeave = () => this.animation?.play();
        this.$el.addEventListener('mouseenter', this._onMouseEnter);
        this.$el.addEventListener('mouseleave', this._onMouseLeave);
    }

    /**
     * Attend le chargement des images originales avant de mesurer leur largeur.
     * Les événements des copies sont ignorés pour éviter des reconstructions inutiles.
     * @this {Ticker & { $el: HTMLElement }}
     * @returns {void}
     */
    _observeMedia() {
        this._onMediaReady = (event) => {
            const target = event.target;
            if (!(target instanceof HTMLImageElement) || target.closest('[data-ticker-clone]')) return;

            this._scheduleRebuild(false);
        };
        this.$el.addEventListener('load', this._onMediaReady, true);
        this.$el.addEventListener('error', this._onMediaReady, true);
    }

    /**
     * Recalcule la boucle lorsque le conteneur change de largeur.
     * @this {Ticker & { $el: HTMLElement }}
     * @returns {void}
     */
    _observeWidth() {
        if (typeof ResizeObserver === 'undefined') return;

        this._observedWidth = Math.round(this.$el.clientWidth);
        this._resizeObserver = new ResizeObserver(() => {
            const width = Math.round(this.$el.clientWidth);
            if (width === 0 || width === this._observedWidth) return;

            this._observedWidth = width;
            this._scheduleRebuild();
        });
        this._resizeObserver.observe(this.$el);
    }

    /**
     * Active ou désactive l'animation lorsque la préférence système change.
     * @returns {void}
     */
    _observeReducedMotion() {
        if (!this._reducedMotion) return;

        this._onReducedMotionChange = () => this._scheduleRebuild(false);
        this._reducedMotion.addEventListener('change', this._onReducedMotionChange);
    }

    /**
     * Reconstruit la boucle après un rafraîchissement partiel de Tilty.
     * @this {Ticker & { $el: HTMLElement }}
     * @returns {void}
     */
    _observeTiltyRefresh() {
        this._onTiltyRefresh = (event) => {
            const target = /** @type {CustomEvent} */ (event).detail?.target;
            if (target && (this.$el.contains(target) || target.contains(this.$el) || this.$el === target)) {
                this._scheduleRebuild(false);
            }
        };
        document.addEventListener('ty-wy:refresh', this._onTiltyRefresh);
    }

    /**
     * Arrête l'animation et retire les observateurs et répétitions générées.
     * @this {Ticker & { $el: HTMLElement }}
     * @returns {void}
     */
    destroy() {
        this.animation?.cancel();
        this.animation = null;
        this._resizeObserver?.disconnect();
        this._resizeObserver = null;

        if (this._rebuildFrame !== null) {
            cancelAnimationFrame(this._rebuildFrame);
            this._rebuildFrame = null;
        }

        if (this._onMouseEnter) this.$el.removeEventListener('mouseenter', this._onMouseEnter);
        if (this._onMouseLeave) this.$el.removeEventListener('mouseleave', this._onMouseLeave);
        if (this._onMediaReady) {
            this.$el.removeEventListener('load', this._onMediaReady, true);
            this.$el.removeEventListener('error', this._onMediaReady, true);
        }
        if (this._onTiltyRefresh) document.removeEventListener('ty-wy:refresh', this._onTiltyRefresh);
        if (this._reducedMotion && this._onReducedMotionChange) {
            this._reducedMotion.removeEventListener('change', this._onReducedMotionChange);
        }

        this._removeClones();
        this._track = null;
    }
}
