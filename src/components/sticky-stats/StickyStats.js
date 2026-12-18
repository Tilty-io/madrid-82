/**
 * Pilote un ensemble d’indicateurs sticky synchronisés avec le défilement.
 *
 * Le chiffre fantôme suit la progression de manière continue, tandis que le
 * chiffre actif et le contenu associé changent par paliers. Sous le breakpoint
 * desktop ou lorsque les animations sont réduites, le HTML de repli reste dans
 * le flux normal et ce composant ne modifie pas la mise en page.
 */
export class StickyStats {
    /**
     * @param {{ step?: number, threshold?: number, duration?: number }} options
     */
    constructor(options = {}) {
        /** @type {{ step: number, threshold: number, duration: number }} */
        this.options = {
            step: 200,
            threshold: 0.65,
            duration: 450,
            ...options,
        };

        /** @type {number} */
        this.activeIndex = 0;

        /** @type {HTMLElement|null} */
        this._stage = null;

        /** @type {HTMLElement|null} */
        this._mask = null;

        /** @type {HTMLElement|null} */
        this._contentStage = null;

        /** @type {HTMLElement[]} */
        this._slides = [];

        /** @type {HTMLElement[]} */
        this._numbers = [];

        /** @type {HTMLElement[]} */
        this._activeNumbers = [];

        /** @type {HTMLElement[]} */
        this._contents = [];

        /** @type {HTMLElement[]} */
        this._contentWindows = [];

        /** @type {number} */
        this._stageHeight = 0;

        /** @type {number} */
        this._maskHeight = 0;

        /** @type {number} */
        this._contentHeight = 0;

        /** @type {number} */
        this._observedStageSize = 0;

        /** @type {number|null} */
        this._animationFrame = null;

        /** @type {number|null} */
        this._measureFrame = null;

        /** @type {ResizeObserver|null} */
        this._resizeObserver = null;

        /** @type {MediaQueryList|null} */
        this._desktopMotion = null;

        /** @type {(() => void)|null} */
        this._onScroll = null;

        /** @type {(() => void)|null} */
        this._onResize = null;

        /** @type {(() => void)|null} */
        this._onMediaChange = null;

        /** @type {((event: Event) => void)|null} */
        this._onTiltyRefresh = null;
    }

    /**
     * Initialise les mesures, les clones visuels et les observateurs.
     * @this {StickyStats & { $el: HTMLElement }}
     * @returns {void}
     */
    init() {
        this._desktopMotion = window.matchMedia(
            '(min-width: 64rem) and (prefers-reduced-motion: no-preference)',
        );
        this._onScroll = () => this._scheduleUpdate();
        this._onResize = () => this._scheduleMeasure();
        this._onMediaChange = () => this._refresh();
        this._onTiltyRefresh = (event) => {
            const target = /** @type {CustomEvent} */ (event).detail?.target;
            if (!target || (!this.$el.contains(target) && !target.contains(this.$el) && this.$el !== target)) {
                return;
            }

            this._refresh();
        };

        window.addEventListener('scroll', this._onScroll, { passive: true });
        window.addEventListener('resize', this._onResize, { passive: true });
        this._desktopMotion.addEventListener('change', this._onMediaChange);
        document.addEventListener('ty-wy:refresh', this._onTiltyRefresh);

        this._refresh();
        document.fonts?.ready.then(() => this._scheduleMeasure());
    }

    /**
     * Relit le DOM et reconstruit la zone active avant une nouvelle mesure.
     * @this {StickyStats & { $el: HTMLElement }}
     * @returns {void}
     */
    _refresh() {
        this._resizeObserver?.disconnect();
        this._resizeObserver = null;

        this._stage = this.$el.querySelector('[data-sticky-stats-stage]');
        this._mask = this.$el.querySelector('[data-sticky-stats-mask]');
        this._contentStage = this.$el.querySelector('[data-sticky-stats-content-stage]');
        this._slides = Array.from(this.$el.querySelectorAll('[data-sticky-stats-slide]'));
        this._numbers = this._slides.flatMap((slide) => {
            const number = slide.querySelector('[data-sticky-stats-number]');
            return number instanceof HTMLElement ? [number] : [];
        });
        this._contents = this._slides.flatMap((slide) => {
            const content = slide.querySelector('[data-sticky-stats-content]');
            return content instanceof HTMLElement ? [content] : [];
        });
        this._contentWindows = this._slides.flatMap((slide) => {
            const contentWindow = slide.querySelector('[data-sticky-stats-content-window]');
            return contentWindow instanceof HTMLElement ? [contentWindow] : [];
        });

        if (!this._isEnabled()) {
            this._reset();
            return;
        }

        this._buildActiveNumbers();
        this._observeStage();
        this._scheduleMeasure();
    }

    /**
     * Vérifie si le sticky animé peut être utilisé dans le contexte courant.
     * @returns {boolean}
     */
    _isEnabled() {
        return Boolean(
            this._desktopMotion?.matches
            && this._stage
            && this._mask
            && this._contentStage
            && this._slides.length > 1
            && this._numbers.length === this._slides.length
            && this._contents.length === this._slides.length
            && this._contentWindows.length === this._slides.length,
        );
    }

    /**
     * Crée les copies masquées qui donnent sa couleur au chiffre actif.
     * @returns {void}
     */
    _buildActiveNumbers() {
        if (!this._mask) return;

        this._mask.replaceChildren();
        this._activeNumbers = this._numbers.map((number) => {
            const activeNumber = document.createElement('span');
            activeNumber.className = 'headline absolute inset-x-0 top-0 flex items-center justify-center text-primary-900';
            activeNumber.textContent = number.textContent;
            activeNumber.setAttribute('aria-hidden', 'true');
            this._mask?.append(activeNumber);
            return activeNumber;
        });
    }

    /**
     * Recalcule le composant lorsque la taille du carré principal évolue.
     * @returns {void}
     */
    _observeStage() {
        if (!this._stage || typeof ResizeObserver === 'undefined') return;

        this._observedStageSize = Math.round(this._stage.getBoundingClientRect().height);
        this._resizeObserver = new ResizeObserver(() => {
            if (!this._stage) return;

            const size = Math.round(this._stage.getBoundingClientRect().height);
            if (size === 0 || size === this._observedStageSize) return;

            this._observedStageSize = size;
            this._scheduleMeasure();
        });
        this._resizeObserver.observe(this._stage);
    }

    /**
     * Regroupe les demandes de mesure sur une seule frame.
     * @returns {void}
     */
    _scheduleMeasure() {
        if (this._measureFrame !== null) cancelAnimationFrame(this._measureFrame);

        this._measureFrame = requestAnimationFrame(() => {
            this._measureFrame = null;
            this._measure();
        });
    }

    /**
     * Mesure les deux fenêtres animées et positionne leurs éléments.
     * @this {StickyStats & { $el: HTMLElement }}
     * @returns {void}
     */
    _measure() {
        if (!this._isEnabled() || !this._stage || !this._mask || !this._contentStage) return;

        this._stageHeight = this._stage.getBoundingClientRect().height;
        if (this._stageHeight === 0) return;

        this._maskHeight = Math.round(this._stageHeight * 0.55);
        this._mask.style.height = `${this._maskHeight}px`;
        this._mask.style.top = `${Math.round((this._stageHeight - this._maskHeight) / 2)}px`;

        this._contentStage.style.removeProperty('height');
        const measuredContentHeight = Math.max(
            ...this._contents.map((content) => content.getBoundingClientRect().height),
        );
        this._contentHeight = Math.max(
            measuredContentHeight,
            this._contentStage.getBoundingClientRect().height,
        );
        this._contentStage.style.height = `${this._contentHeight}px`;
        this._contentWindows.forEach((contentWindow) => {
            contentWindow.style.height = `${this._contentHeight}px`;
        });
        this.$el.style.height = `${window.innerHeight + ((this._slides.length - 1) * this.options.step)}px`;

        const progress = this._getProgress();
        this.activeIndex = Math.min(
            this._slides.length - 1,
            Math.max(0, Math.floor(progress + this.options.threshold)),
        );

        this._numbers.forEach((number, index) => {
            number.style.height = `${this._stageHeight}px`;
        });
        this._placeSteppedElements(this._activeNumbers, this._maskHeight);
        this._placeSteppedElements(this._contents, this._contentHeight);
        this._updateAccessibility();
        this._update();
    }

    /**
     * Positionne une collection par rapport à l’index actif.
     * @param {HTMLElement[]} elements
     * @param {number} distance
     * @returns {void}
     */
    _placeSteppedElements(elements, distance) {
        elements.forEach((element, index) => {
            element.style.height = `${distance}px`;
            element.style.transition = 'none';
            element.style.transform = `translate3d(0, ${(index - this.activeIndex) * distance}px, 0)`;
        });
    }

    /**
     * Retourne la progression du wrapper exprimée en index décimal.
     * @this {StickyStats & { $el: HTMLElement }}
     * @returns {number}
     */
    _getProgress() {
        const travelledDistance = -this.$el.getBoundingClientRect().top;
        return Math.max(
            0,
            Math.min(this._slides.length - 1, travelledDistance / this.options.step),
        );
    }

    /**
     * Regroupe les mises à jour de scroll sur une seule frame.
     * @returns {void}
     */
    _scheduleUpdate() {
        if (!this._isEnabled() || this._animationFrame !== null) return;

        this._animationFrame = requestAnimationFrame(() => {
            this._animationFrame = null;
            this._update();
        });
    }

    /**
     * Synchronise la bande continue et déclenche les changements par palier.
     * @returns {void}
     */
    _update() {
        if (!this._isEnabled() || this._stageHeight === 0) return;

        const progress = this._getProgress();
        let nextIndex = this.activeIndex;

        while (
            nextIndex < this._slides.length - 1
            && progress > nextIndex + this.options.threshold
        ) {
            nextIndex += 1;
        }
        while (
            nextIndex > 0
            && progress < nextIndex - this.options.threshold
        ) {
            nextIndex -= 1;
        }

        if (nextIndex !== this.activeIndex) {
            const previousIndex = this.activeIndex;
            this._transition(this._activeNumbers, previousIndex, nextIndex, this._maskHeight);
            this._transition(this._contents, previousIndex, nextIndex, this._contentHeight);
            this.activeIndex = nextIndex;
            this._updateAccessibility();
        }

        this._numbers.forEach((number, index) => {
            number.style.transform = `translate3d(0, ${(index - progress) * this._stageHeight}px, 0)`;
        });
    }

    /**
     * Anime la sortie d’un élément et l’entrée du suivant.
     * @param {HTMLElement[]} elements
     * @param {number} previousIndex
     * @param {number} nextIndex
     * @param {number} distance
     * @returns {void}
     */
    _transition(elements, previousIndex, nextIndex, distance) {
        const outgoing = elements[previousIndex];
        const incoming = elements[nextIndex];
        if (!outgoing || !incoming || distance === 0) return;

        const direction = nextIndex > previousIndex ? 1 : -1;
        const transition = `transform ${this.options.duration}ms cubic-bezier(0.23, 1, 0.32, 1)`;

        outgoing.style.transition = transition;
        outgoing.style.transform = `translate3d(0, ${direction > 0 ? -distance : distance}px, 0)`;
        incoming.style.transition = 'none';
        incoming.style.transform = `translate3d(0, ${direction > 0 ? distance : -distance}px, 0)`;
        void incoming.offsetWidth;
        incoming.style.transition = transition;
        incoming.style.transform = 'translate3d(0, 0, 0)';
    }

    /**
     * Masque les contenus inactifs aux technologies d’assistance.
     * @returns {void}
     */
    _updateAccessibility() {
        this._contents.forEach((content, index) => {
            const isInactive = index !== this.activeIndex;
            const contentWindow = this._contentWindows[index];

            content.setAttribute('aria-hidden', String(isInactive));
            contentWindow?.toggleAttribute('inert', isInactive);
            if (contentWindow) contentWindow.style.pointerEvents = isInactive ? 'none' : 'auto';
        });
    }

    /**
     * Retire les styles générés lorsque le mode animé est indisponible.
     * @this {StickyStats & { $el: HTMLElement }}
     * @returns {void}
     */
    _reset() {
        this.$el.style.removeProperty('height');
        this._mask?.replaceChildren();
        this._activeNumbers = [];
        this.activeIndex = 0;
        this._stageHeight = 0;
        this._maskHeight = 0;
        this._contentHeight = 0;

        [...this._numbers, ...this._contents].forEach((element) => {
            element.style.removeProperty('height');
            element.style.removeProperty('transition');
            element.style.removeProperty('transform');
        });
        this._contents.forEach((content) => content.removeAttribute('aria-hidden'));
        this._mask?.style.removeProperty('height');
        this._mask?.style.removeProperty('top');
        this._contentStage?.style.removeProperty('height');
        this._contentWindows.forEach((contentWindow) => {
            contentWindow.removeAttribute('inert');
            contentWindow.style.removeProperty('height');
            contentWindow.style.removeProperty('pointer-events');
        });
    }

    /**
     * Nettoie les écouteurs, les observateurs et les styles générés.
     * @this {StickyStats & { $el: HTMLElement }}
     * @returns {void}
     */
    destroy() {
        if (this._animationFrame !== null) cancelAnimationFrame(this._animationFrame);
        if (this._measureFrame !== null) cancelAnimationFrame(this._measureFrame);
        if (this._onScroll) window.removeEventListener('scroll', this._onScroll);
        if (this._onResize) window.removeEventListener('resize', this._onResize);
        if (this._desktopMotion && this._onMediaChange) {
            this._desktopMotion.removeEventListener('change', this._onMediaChange);
        }
        if (this._onTiltyRefresh) document.removeEventListener('ty-wy:refresh', this._onTiltyRefresh);

        this._resizeObserver?.disconnect();
        this._resizeObserver = null;
        this._animationFrame = null;
        this._measureFrame = null;
        this._reset();
    }
}
