import Swiper from 'swiper';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import { SwiperBase } from './SwiperBase.js';

/**
 * @typedef {Object} HeroHeadingSlide
 * @property {string} titleLineOne
 * @property {string} titleLineTwo
 * @property {string} accentWord
 * @property {string} titleLineThree
 * @property {string} scriptWord
 * @property {string} projectTitle
 * @property {string} href
 */

/**
 * Synchronise un grand heading éditorial avec un Swiper média.
 *
 * Le composant :
 * - met à jour le texte actif depuis les attributs `data-*` de la slide active ;
 * - anime la barre de progression propre à chaque slide ;
 * - joue uniquement la vidéo de la slide active ;
 * - avance automatiquement après la durée d'une image ou à la fin d'une vidéo.
 */
export class HeroHeadingSwiper extends SwiperBase {
    /**
     * @param {{ imageDelay?: number, swiper?: import('swiper/types').SwiperOptions }} options
     */
    constructor(options = {}) {
        super(options.swiper ?? {});

        /** @type {number} */
        this.imageDelay = options.imageDelay ?? 5200;

        /** @type {HeroHeadingSlide} */
        this.activeSlide = {
            titleLineOne: 'Come for',
            titleLineTwo: 'digital',
            accentWord: 'ideas',
            titleLineThree: 'Stay for global',
            scriptWord: 'experiences',
            projectTitle: 'Vitalic',
            href: '#',
        };

        /** @type {boolean} */
        this.isPaused = false;

        /** @type {number|null} */
        this._progressFrame = null;

        /** @type {number} */
        this._timerStartedAt = 0;

        /** @type {number} */
        this._timerElapsed = 0;

        /** @type {number} */
        this._timerDuration = this.imageDelay;

        /** @type {HTMLVideoElement|null} */
        this._activeVideo = null;
    }

    /**
     * Initialise le Swiper et la slide active.
     * @this {HeroHeadingSwiper & { $el: HTMLElement }}
     * @returns {void}
     */
    init() {
        super.init();
        this._createSwiper();
    }

    /**
     * Crée le Swiper média.
     * @this {HeroHeadingSwiper & { $el: HTMLElement }}
     * @returns {void}
     */
    _createSwiper() {
        const swiperEl = this.$el.querySelector('.hero-heading-swiper__swiper');
        if (!(swiperEl instanceof HTMLElement)) return;

        const userOptions = this.options;
        this.swiper = new Swiper(swiperEl, {
            modules: [Navigation],
            init: false,
            loop: true,
            slidesPerView: 'auto',
            spaceBetween: 24,
            speed: 850,
            grabCursor: true,
            watchSlidesProgress: true,
            ...userOptions,
            on: {
                ...(userOptions.on ?? {}),
                init: (swiper) => {
                    userOptions.on?.init?.(swiper);
                    this._activateSlide(swiper);
                },
                slideChange: (swiper) => {
                    userOptions.on?.slideChange?.(swiper);
                    this._activateSlide(swiper);
                },
            },
        });

        this.swiper.init();
    }

    /**
     * Passe à la slide précédente.
     * @returns {void}
     */
    previous() {
        this.swiper?.slidePrev();
    }

    /**
     * Passe à la slide suivante.
     * @returns {void}
     */
    next() {
        this.swiper?.slideNext();
    }

    /**
     * Met en pause ou relance la progression de la slide active.
     * @returns {void}
     */
    togglePause() {
        this.isPaused = !this.isPaused;

        if (this.isPaused) {
            this._cancelProgress();
            this._activeVideo?.pause();
            return;
        }

        if (this._activeVideo) {
            this._activeVideo.play().catch(() => {});
            this._tickVideoProgress();
            return;
        }

        this._timerStartedAt = performance.now() - this._timerElapsed;
        this._tickTimedProgress();
    }

    /**
     * Active le contenu lié à la slide courante.
     * @param {import('swiper/types').Swiper} swiper
     * @returns {void}
     */
    _activateSlide(swiper) {
        const activeSlide = swiper.slides[swiper.activeIndex];
        if (!(activeSlide instanceof HTMLElement)) return;

        this._cancelProgress();
        this._resetProgressBars();
        this._pauseInactiveVideos(activeSlide);
        this.activeSlide = this._readSlideData(activeSlide);
        this._timerElapsed = 0;

        const video = activeSlide.querySelector('video');
        if (video instanceof HTMLVideoElement) {
            this._activateVideo(video);
            return;
        }

        this._activeVideo = null;
        this._timerDuration = this._readDuration(activeSlide);
        if (!this.isPaused) this._startTimedProgress();
    }

    /**
     * Lit les données éditoriales exposées sur une slide.
     * @param {HTMLElement} slide
     * @returns {HeroHeadingSlide}
     */
    _readSlideData(slide) {
        return {
            titleLineOne: slide.dataset.titleLineOne || this.activeSlide.titleLineOne,
            titleLineTwo: slide.dataset.titleLineTwo || this.activeSlide.titleLineTwo,
            accentWord: slide.dataset.accentWord || this.activeSlide.accentWord,
            titleLineThree: slide.dataset.titleLineThree || this.activeSlide.titleLineThree,
            scriptWord: slide.dataset.scriptWord || this.activeSlide.scriptWord,
            projectTitle: slide.dataset.projectTitle || this.activeSlide.projectTitle,
            href: slide.dataset.href || '#',
        };
    }

    /**
     * Lit la durée d'une slide image.
     * @param {HTMLElement} slide
     * @returns {number}
     */
    _readDuration(slide) {
        const duration = Number(slide.dataset.duration);
        return Number.isFinite(duration) && duration > 0 ? duration : this.imageDelay;
    }

    /**
     * Lance une vidéo active.
     * @param {HTMLVideoElement} video
     * @returns {void}
     */
    _activateVideo(video) {
        this._activeVideo = video;
        video.currentTime = 0;
        video.onended = () => {
            if (!this.isPaused) this.next();
        };

        if (this.isPaused) return;

        video.play().catch(() => {
            this._timerDuration = this.imageDelay;
            this._startTimedProgress();
        });

        this._tickVideoProgress();
    }

    /**
     * Anime la progression d'une slide image.
     * @returns {void}
     */
    _startTimedProgress() {
        this._timerStartedAt = performance.now();
        this._tickTimedProgress();
    }

    /**
     * Met à jour la progression d'une slide image.
     * @returns {void}
     */
    _tickTimedProgress() {
        if (this.isPaused) return;

        this._timerElapsed = performance.now() - this._timerStartedAt;
        const progress = Math.min(this._timerElapsed / this._timerDuration, 1);
        this._setActiveProgress(progress);

        if (progress >= 1) {
            this.next();
            return;
        }

        this._progressFrame = requestAnimationFrame(() => this._tickTimedProgress());
    }

    /**
     * Met à jour la progression d'une slide vidéo.
     * @returns {void}
     */
    _tickVideoProgress() {
        if (this.isPaused || !this._activeVideo) return;

        const duration = Number.isFinite(this._activeVideo.duration) && this._activeVideo.duration > 0
            ? this._activeVideo.duration
            : 0;

        if (duration > 0) {
            this._setActiveProgress(Math.min(this._activeVideo.currentTime / duration, 1));
        }

        this._progressFrame = requestAnimationFrame(() => this._tickVideoProgress());
    }

    /**
     * Met en pause toutes les vidéos sauf celle de la slide active.
     * @param {HTMLElement} activeSlide
     * @returns {void}
     */
    _pauseInactiveVideos(activeSlide) {
        this.swiper?.slides.forEach((slide) => {
            if (slide === activeSlide) return;
            slide.querySelectorAll('video').forEach((video) => {
                video.pause();
                video.currentTime = 0;
                video.onended = null;
            });
        });
    }

    /**
     * Réinitialise toutes les barres de progression.
     * @returns {void}
     */
    _resetProgressBars() {
        this.$el.querySelectorAll('[data-progress-bar]').forEach((bar) => {
            if (bar instanceof HTMLElement) bar.style.width = '0%';
        });
    }

    /**
     * Met à jour la barre de progression de la slide active.
     * @param {number} progress
     * @returns {void}
     */
    _setActiveProgress(progress) {
        const activeSlide = this.swiper?.slides[this.swiper.activeIndex];
        const progressBar = activeSlide?.querySelector('[data-progress-bar]');
        if (progressBar instanceof HTMLElement) {
            progressBar.style.width = `${Math.round(progress * 1000) / 10}%`;
        }
    }

    /**
     * Annule l'animation de progression active.
     * @returns {void}
     */
    _cancelProgress() {
        if (this._progressFrame !== null) {
            cancelAnimationFrame(this._progressFrame);
            this._progressFrame = null;
        }
    }

    /**
     * Détruit le Swiper et nettoie les animations.
     * @returns {void}
     */
    destroy() {
        this._cancelProgress();
        this.swiper?.destroy(true, true);
        this.swiper = null;
        super.destroy();
    }
}
