import { VideoTextSlider } from '../swiper/VideoTextSlider.js';

/**
 * Synchronise des mots-clés et des médias avec un scroll sticky sur desktop.
 *
 * Sous le breakpoint desktop, le composant reprend le Swiper temporisé de
 * `VideoTextSlider`. Lorsque les animations sont réduites, les slides restent
 * dans le flux normal sans lecture automatique.
 */
export class StickyKeysMedias extends VideoTextSlider {
    /**
     * @param {{
     *   imageDelay?: number,
     *   step?: number,
     *   threshold?: number,
     *   duration?: number,
     *   swiper?: import('swiper/types').SwiperOptions
     * }} options
     */
    constructor(options = {}) {
        const {
            imageDelay = 5200,
            step = 320,
            threshold = 0.65,
            duration = 700,
            swiper = {},
        } = options;

        super({
            imageDelay,
            swiper: {
                effect: 'fade',
                fadeEffect: { crossFade: true },
                speed: 850,
                ...swiper,
            },
        });

        /** @type {number} */
        this.step = step;

        /** @type {number} */
        this.threshold = threshold;

        /** @type {number} */
        this.duration = duration;

        /** @type {string} */
        this.beforeTitle = '';

        /** @type {string} */
        this.afterTitle = '';

        /** @type {number} */
        this.activeIndex = 0;

        /** @type {import('swiper/types').SwiperOptions} */
        this._baseSwiperOptions = { ...this.options };

        /** @type {HTMLElement[]} */
        this._sourceSlides = [];

        /** @type {string[]} */
        this._titles = [];

        /** @type {HTMLElement|null} */
        this._keyStage = null;

        /** @type {HTMLElement[]} */
        this._keyItems = [];

        /** @type {number} */
        this._keyStageHeight = 0;

        /** @type {number} */
        this._keyItemHeight = 0;

        /** @type {MediaQueryList|null} */
        this._desktopMotion = null;

        /** @type {MediaQueryList|null} */
        this._reducedMotion = null;

        /** @type {IntersectionObserver|null} */
        this._intersectionObserver = null;

        /** @type {boolean} */
        this._isIntersecting = false;

        /** @type {boolean} */
        this._isPlaybackRunning = false;

        /** @type {number|null} */
        this._completedIndex = null;

        /** @type {number|null} */
        this._pendingIndex = null;

        /** @type {number|null} */
        this._scrollFrame = null;

        /** @type {number|null} */
        this._measureFrame = null;

        /** @type {number|null} */
        this._autoScrollTimeout = null;

        /** @type {(() => void)|null} */
        this._onScroll = null;

        /** @type {(() => void)|null} */
        this._onResize = null;

        /** @type {(() => void)|null} */
        this._onMediaChange = null;

        /** @type {(() => void)|null} */
        this._onVisibilityChange = null;
    }

    /**
     * Initialise le Swiper, les observateurs et la synchronisation de scroll.
     * @this {StickyKeysMedias & { $el: HTMLElement }}
     * @returns {void}
     */
    init() {
        this._desktopMotion = window.matchMedia(
            '(min-width: 64rem) and (prefers-reduced-motion: no-preference)',
        );
        this._reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

        const initialRect = this.$el.getBoundingClientRect();
        this._isIntersecting = initialRect.bottom > 0 && initialRect.top < window.innerHeight;

        this._onScroll = () => this._scheduleDesktopUpdate();
        this._onResize = () => this._scheduleMeasure();
        this._onMediaChange = () => this._rebuildForMode();
        this._onVisibilityChange = () => this._syncPlaybackState();

        window.addEventListener('scroll', this._onScroll, { passive: true });
        window.addEventListener('resize', this._onResize, { passive: true });
        this._desktopMotion.addEventListener('change', this._onMediaChange);
        this._reducedMotion.addEventListener('change', this._onMediaChange);
        document.addEventListener('visibilitychange', this._onVisibilityChange);

        if (typeof IntersectionObserver !== 'undefined') {
            this._intersectionObserver = new IntersectionObserver(
                (entries) => {
                    const entry = entries[0];
                    this._isIntersecting = Boolean(entry?.isIntersecting);
                    this._syncPlaybackState();
                },
                { threshold: [0] },
            );
            this._intersectionObserver.observe(this.$el);
        }

        super.init();
        this._scheduleMeasure();
        document.fonts?.ready.then(() => this._scheduleMeasure());
    }

    /**
     * Crée le Swiper adapté au breakpoint actif ou conserve le repli statique.
     * @this {StickyKeysMedias & { $el: HTMLElement }}
     * @returns {void}
     */
    _createSwiper() {
        this._collectSlides();

        if (this._reducedMotion?.matches || this._sourceSlides.length === 0) {
            this.swiper = null;
            this.activeIndex = 0;
            this.progress = 0;
            this.activeTitle = this._titles[0] || '';
            this.beforeTitle = '';
            this.afterTitle = this._titles[1] || '';
            this._suspendPlayback();
            this._updateAccessibility();
            return;
        }

        const requestedIndex = Math.min(this.activeIndex, this._sourceSlides.length - 1);
        const isDesktop = this._isDesktopMode();
        this.options = {
            ...this._baseSwiperOptions,
            loop: !isDesktop && this._sourceSlides.length > 1,
            direction: isDesktop ? 'vertical' : 'horizontal',
            effect: isDesktop ? 'slide' : 'fade',
            spaceBetween: isDesktop ? 20 : 0,
            speed: isDesktop ? this.duration : (this._baseSwiperOptions.speed ?? 850),
        };

        super._createSwiper();
        if (!this.swiper) return;

        if (requestedIndex > 0) {
            if (this._isDesktopMode()) {
                this.swiper.slideTo(requestedIndex, 0, false);
            } else {
                this.swiper.slideToLoop(requestedIndex, 0, false);
            }
            this._activateSlide(this.swiper);
        }

        this._scheduleMeasure();
    }

    /**
     * Relit les slides sources et leurs mots-clés dans l'ordre du DOM.
     * @this {StickyKeysMedias & { $el: HTMLElement }}
     * @returns {void}
     */
    _collectSlides() {
        this._sourceSlides = Array.from(
            this.$el.querySelectorAll('[data-sticky-keys-medias-slide]'),
        ).filter((slide) => slide instanceof HTMLElement);
        this._titles = this._sourceSlides.map((slide) => slide.dataset.title || '');
        this._buildDesktopKeys();
    }

    /**
     * Construit la piste visuelle des mots-clés pilotée par le scroll desktop.
     * @this {StickyKeysMedias & { $el: HTMLElement }}
     * @returns {void}
     */
    _buildDesktopKeys() {
        this._keyStage = this.$el.querySelector('[data-sticky-keys-medias-key-stage]');
        this._keyItems = [];

        if (!this._keyStage) return;

        this._keyStage.replaceChildren();
        this._keyItems = this._titles.map((title) => {
            const item = document.createElement('p');
            item.className = 'sticky-keys-medias__key-item h2 absolute inset-x-0 top-0 flex items-center text-neutral-500';
            item.textContent = title;
            item.setAttribute('aria-hidden', 'true');
            this._keyStage?.append(item);
            return item;
        });
    }

    /**
     * Active un média puis synchronise les libellés et l'accessibilité.
     * @param {import('swiper/types').Swiper} swiper
     * @returns {void}
     */
    _activateSlide(swiper) {
        const nextIndex = Number.isInteger(swiper.realIndex) ? swiper.realIndex : swiper.activeIndex;
        const previousIndex = this.activeIndex;

        if (this._pendingIndex === nextIndex) {
            this._clearAutoScroll();
        }

        super._activateSlide(swiper);
        this.activeIndex = nextIndex;

        if (previousIndex !== nextIndex) {
            this._completedIndex = null;
        }

        this._updateSurroundingTitles();
        this._updateAccessibility();
        this._updateDesktopKeyTrack();

        if (this._shouldPlay()) {
            this._isPlaybackRunning = true;
            return;
        }

        this._suspendPlayback();
    }

    /**
     * Met à jour les mots placés avant et après le mot actif.
     * @returns {void}
     */
    _updateSurroundingTitles() {
        const loops = !this._isDesktopMode() && !this._reducedMotion?.matches;
        const lastIndex = this._titles.length - 1;
        const beforeIndex = this.activeIndex - 1;
        const afterIndex = this.activeIndex + 1;

        this.beforeTitle = beforeIndex >= 0
            ? this._titles[beforeIndex]
            : (loops ? this._titles[lastIndex] || '' : '');
        this.afterTitle = afterIndex <= lastIndex
            ? this._titles[afterIndex]
            : (loops ? this._titles[0] || '' : '');
    }

    /**
     * Avance automatiquement ou arrête la progression en fin de liste.
     * @returns {void}
     */
    next() {
        if (!this._shouldPlay()) {
            this._suspendPlayback();
            return;
        }

        if (this._sourceSlides.length <= 1) {
            this.progress = 1;
            this._completedIndex = this.activeIndex;
            this._suspendPlayback();
            return;
        }

        if (!this._isDesktopMode()) {
            super.next();
            return;
        }

        const nextIndex = this.activeIndex + 1;
        if (nextIndex >= this._sourceSlides.length) {
            this.progress = 1;
            this._completedIndex = this.activeIndex;
            this._suspendPlayback();
            return;
        }

        this._scrollToIndex(nextIndex);
    }

    /**
     * Fait défiler la page vers la position correspondant à une slide.
     * @this {StickyKeysMedias & { $el: HTMLElement, $store?: { scroll?: { scrollTo?: Function } } }}
     * @param {number} index
     * @returns {void}
     */
    _scrollToIndex(index) {
        if (!this._shouldPlay()) {
            this._suspendPlayback();
            return;
        }

        this._pendingIndex = index;
        this._suspendPlayback();

        const sectionTop = window.scrollY + this.$el.getBoundingClientRect().top;
        const target = sectionTop + (index * this.step);
        const scrollStore = this.$store?.scroll;

        if (typeof scrollStore?.scrollTo === 'function') {
            scrollStore.scrollTo(target, { duration: 0.85 });
        } else {
            window.scrollTo({ top: target, behavior: 'smooth' });
        }

        this._autoScrollTimeout = window.setTimeout(() => {
            this._pendingIndex = null;
            this._autoScrollTimeout = null;
            this._scheduleDesktopUpdate();
        }, 1600);
    }

    /**
     * Annule l'attente liée à un déplacement automatique terminé.
     * @returns {void}
     */
    _clearAutoScroll() {
        if (this._autoScrollTimeout !== null) {
            window.clearTimeout(this._autoScrollTimeout);
            this._autoScrollTimeout = null;
        }
        this._pendingIndex = null;
    }

    /**
     * Regroupe les mises à jour de scroll sur une seule frame.
     * @returns {void}
     */
    _scheduleDesktopUpdate() {
        if (this._scrollFrame !== null) return;

        this._scrollFrame = requestAnimationFrame(() => {
            this._scrollFrame = null;
            this._updateDesktopFromScroll();
            this._syncPlaybackState();
        });
    }

    /**
     * Synchronise l'index du Swiper avec la progression du sticky.
     * @returns {void}
     */
    _updateDesktopFromScroll() {
        if (!this._isDesktopMode() || !this.swiper || this._sourceSlides.length <= 1) return;

        const progress = this._getDesktopProgress();
        let nextIndex = this.activeIndex;

        while (
            nextIndex < this._sourceSlides.length - 1
            && progress > nextIndex + this.threshold
        ) {
            nextIndex += 1;
        }
        while (
            nextIndex > 0
            && progress < nextIndex - this.threshold
        ) {
            nextIndex -= 1;
        }

        if (nextIndex !== this.activeIndex) {
            this.swiper.slideTo(nextIndex);
        }
    }

    /**
     * Centre et colore le mot-clé correspondant à la slide active.
     * @returns {void}
     */
    _updateDesktopKeyTrack() {
        if (!this._isDesktopMode() || this._keyItemHeight === 0) return;

        const centerOffset = (this._keyStageHeight - this._keyItemHeight) / 2;
        this._keyItems.forEach((item, index) => {
            const isActive = index === this.activeIndex;
            const offset = centerOffset + ((index - this.activeIndex) * this._keyItemHeight);
      const scale = isActive ? 1 : 0.70;

            item.style.height = `${this._keyItemHeight}px`;
            item.style.transform = `translate3d(0, ${offset}px, 0) scale(${scale})`;
            item.classList.toggle('text-neutral-0', isActive);
            item.classList.toggle('text-neutral-500', !isActive);
        });
    }

    /**
     * Retourne la progression de scroll exprimée en index décimal.
     * @this {StickyKeysMedias & { $el: HTMLElement }}
     * @returns {number}
     */
    _getDesktopProgress() {
        const travelledDistance = -this.$el.getBoundingClientRect().top;
        return Math.max(
            0,
            Math.min(this._sourceSlides.length - 1, travelledDistance / this.step),
        );
    }

    /**
     * Programme une nouvelle mesure responsive.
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
     * Met à jour la hauteur sticky et l'index initial du composant.
     * @this {StickyKeysMedias & { $el: HTMLElement }}
     * @returns {void}
     */
    _measure() {
        if (this._keyStage) {
            this._keyStageHeight = this._keyStage.getBoundingClientRect().height;
            this._keyItemHeight = Math.max(1, (this._keyStageHeight / 2) - 60);
        }

        if (!this._isDesktopMode() || this._sourceSlides.length <= 1) {
            this.$el.style.removeProperty('height');
            this._syncPlaybackState();
            return;
        }

        this.$el.style.height = `${window.innerHeight + ((this._sourceSlides.length - 1) * this.step)}px`;

        const initialIndex = Math.min(
            this._sourceSlides.length - 1,
            Math.max(0, Math.floor(this._getDesktopProgress() + this.threshold)),
        );
        if (this.swiper && initialIndex !== this.activeIndex) {
            this.swiper.slideTo(initialIndex, 0);
        }

        this._updateDesktopKeyTrack();
        this._syncPlaybackState();
    }

    /**
     * Indique si le mode sticky animé est actif.
     * @returns {boolean}
     */
    _isDesktopMode() {
        return Boolean(this._desktopMotion?.matches);
    }

    /**
     * Vérifie si la section est actuellement épinglée dans le viewport.
     * @this {StickyKeysMedias & { $el: HTMLElement }}
     * @returns {boolean}
     */
    _isPinned() {
        const rect = this.$el.getBoundingClientRect();
        const firstSlideTolerance = this.activeIndex === 0
            ? Math.min(120, window.innerHeight * 0.15)
            : 1;

        return (
            rect.top <= firstSlideTolerance
            && rect.bottom >= window.innerHeight - 1
        );
    }

    /**
     * Vérifie si le média courant peut progresser automatiquement.
     * @returns {boolean}
     */
    _shouldPlay() {
        if (
            document.hidden
            || this._reducedMotion?.matches
            || !this._isIntersecting
            || !this.swiper
            || this._sourceSlides.length === 0
            || this._pendingIndex !== null
            || this._completedIndex === this.activeIndex
        ) {
            return false;
        }

        return !this._isDesktopMode() || this._isPinned();
    }

    /**
     * Démarre ou suspend le média selon la visibilité du composant.
     * @returns {void}
     */
    _syncPlaybackState() {
        const shouldPlay = this._shouldPlay();

        if (shouldPlay && !this._isPlaybackRunning && this.swiper) {
            this._activateSlide(this.swiper);
            return;
        }

        if (!shouldPlay && this._isPlaybackRunning) {
            this._suspendPlayback();
        }
    }

    /**
     * Suspend les minuteries et toutes les vidéos du composant.
     * @returns {void}
     */
    _suspendPlayback() {
        this._cancelProgress();
        this._pauseAllVideos();
        this._activeVideo = null;
        this._isPlaybackRunning = false;
    }

    /**
     * Masque les slides inactives aux technologies d'assistance.
     * @this {StickyKeysMedias & { $el: HTMLElement }}
     * @returns {void}
     */
    _updateAccessibility() {
        const slides = Array.from(
            this.$el.querySelectorAll('[data-sticky-keys-medias-slide]'),
        ).filter((slide) => slide instanceof HTMLElement);

        if (this._reducedMotion?.matches || !this.swiper) {
            slides.forEach((slide) => {
                slide.removeAttribute('aria-hidden');
                slide.removeAttribute('inert');
            });
            return;
        }

        const activeSlide = this.swiper.slides[this.swiper.activeIndex];
        slides.forEach((slide) => {
            const isInactive = slide !== activeSlide;
            slide.setAttribute('aria-hidden', String(isInactive));
            slide.toggleAttribute('inert', isInactive);
        });
    }

    /**
     * Reconstruit le Swiper lors d'un changement de breakpoint.
     * @returns {void}
     */
    _rebuildForMode() {
        const requestedIndex = this.activeIndex;
        this._cancelProgress();
        this._pauseAllVideos();
        this.swiper?.destroy(true, true);
        this.swiper = null;
        this.activeIndex = requestedIndex;
        this._completedIndex = null;
        this._clearAutoScroll();
        this._createSwiper();
        this._scheduleMeasure();
    }

    /**
     * Reconstruit le composant après un rafraîchissement partiel Tilty.
     * @returns {void}
     */
    _reinitSwiper() {
        const requestedIndex = this.activeIndex;
        this._cancelProgress();
        this._pauseAllVideos();
        this.swiper?.destroy(true, true);
        this.swiper = null;
        this.activeIndex = requestedIndex;
        this._completedIndex = null;
        this._clearAutoScroll();
        this._createSwiper();
        this._scheduleMeasure();
    }

    /**
     * Nettoie les observateurs, les écouteurs et les styles générés.
     * @this {StickyKeysMedias & { $el: HTMLElement }}
     * @returns {void}
     */
    destroy() {
        if (this._scrollFrame !== null) cancelAnimationFrame(this._scrollFrame);
        if (this._measureFrame !== null) cancelAnimationFrame(this._measureFrame);
        if (this._onScroll) window.removeEventListener('scroll', this._onScroll);
        if (this._onResize) window.removeEventListener('resize', this._onResize);
        if (this._desktopMotion && this._onMediaChange) {
            this._desktopMotion.removeEventListener('change', this._onMediaChange);
        }
        if (this._reducedMotion && this._onMediaChange) {
            this._reducedMotion.removeEventListener('change', this._onMediaChange);
        }
        if (this._onVisibilityChange) {
            document.removeEventListener('visibilitychange', this._onVisibilityChange);
        }

        this._intersectionObserver?.disconnect();
        this._intersectionObserver = null;
        this._clearAutoScroll();
        this.$el.style.removeProperty('height');
        this._keyStage?.replaceChildren();
        this._keyItems = [];
        this.$el.querySelectorAll('[data-sticky-keys-medias-slide]').forEach((slide) => {
            slide.removeAttribute('aria-hidden');
            slide.removeAttribute('inert');
        });

        super.destroy();
    }
}
