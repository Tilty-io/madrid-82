import Swiper from 'swiper';
import { EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';
import { SwiperBase } from './SwiperBase.js';

/**
 * Synchronise un slider de titres avec des médias vidéo.
 *
 * Le composant avance à la fin de la vidéo active, anime une barre de durée
 * verticale et désactive toute navigation par glissement souris ou tactile.
 */
export class VideoTextSlider extends SwiperBase {
    /**
     * @param {{ imageDelay?: number, swiper?: import('swiper/types').SwiperOptions }} options
     */
    constructor(options = {}) {
        super(options.swiper ?? {});

        /** @type {number} */
        this.imageDelay = options.imageDelay ?? 5200;

        /** @type {string} */
        this.activeTitle = 'Ajouter';

        /** @type {string} */
        this.previousTitle = '';

        /** @type {string} */
        this.nextTitle = 'Modifier';

        /** @type {number} */
        this.progress = 0;

        /** @type {boolean} */
        this.isTitleAnimating = false;

        /** @type {boolean} */
        this.isTitleResetting = false;

        /** @type {boolean} */
        this._hasActivatedTitle = false;

        /** @type {number|null} */
        this._titleFrame = null;

        /** @type {number|null} */
        this._progressFrame = null;

        /** @type {number} */
        this._timerStartedAt = 0;

        /** @type {number} */
        this._timerDuration = this.imageDelay;

        /** @type {HTMLVideoElement|null} */
        this._activeVideo = null;
    }

    /**
     * Initialise le slider média.
     * @this {VideoTextSlider & { $el: HTMLElement }}
     * @returns {void}
     */
    init() {
        super.init();
        this._createSwiper();
    }

    /**
     * Crée l'instance Swiper verrouillée aux interactions de glissement.
     * @this {VideoTextSlider & { $el: HTMLElement }}
     * @returns {void}
     */
    _createSwiper() {
        const swiperElement = this.$el.querySelector('.video-text-slider__swiper');
        if (!(swiperElement instanceof HTMLElement)) return;

        this._cancelProgress();
        this._pauseAllVideos();
        this.progress = 0;

        const userOptions = this.options;
        this.swiper = new Swiper(swiperElement, {
            init: false,
            loop: true,
            effect: 'fade',
            fadeEffect: { crossFade: true },
            speed: 850,
            ...userOptions,
            modules: [EffectFade],
            allowTouchMove: false,
            simulateTouch: false,
            grabCursor: false,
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
     * Avance vers la slide suivante.
     * @returns {void}
     */
    next() {
        if (!this.swiper) return;

        if (this.swiper.slides.length > 1) {
            this.swiper.slideNext();
            return;
        }

        const activeSlide = this.swiper.slides[this.swiper.activeIndex];
        if (!(activeSlide instanceof HTMLElement)) return;

        this._cancelProgress();
        this.progress = 0;

        const video = activeSlide.querySelector('video');
        if (video instanceof HTMLVideoElement) {
            this._activateVideo(video);
            return;
        }

        this._timerDuration = this._readDuration(activeSlide);
        this._startTimedProgress();
    }

    /**
     * Active le titre, le média et la progression de la slide courante.
     * @param {import('swiper/types').Swiper} swiper
     * @returns {void}
     */
    _activateSlide(swiper) {
        const activeSlide = swiper.slides[swiper.activeIndex];
        if (!(activeSlide instanceof HTMLElement)) return;

        this._cancelProgress();
        this._pauseInactiveVideos(activeSlide);
        this._updateTitles(swiper);
        this.progress = 0;

        const video = activeSlide.querySelector('video');
        if (video instanceof HTMLVideoElement) {
            this._activateVideo(video);
            return;
        }

        this._activeVideo = null;
        this._timerDuration = this._readDuration(activeSlide);
        this._startTimedProgress();
    }

    /**
     * Met à jour le titre actif et l'aperçu du titre suivant.
     * @param {import('swiper/types').Swiper} swiper
     * @returns {void}
     */
    _updateTitles(swiper) {
        const activeSlide = swiper.slides[swiper.activeIndex];
        const nextIndex = (swiper.activeIndex + 1) % swiper.slides.length;
        const nextSlide = swiper.slides[nextIndex];
        const activeTitle = activeSlide?.dataset.title || this.activeTitle;

        this.nextTitle = nextSlide?.dataset.title || this.nextTitle;

        if (!this._hasActivatedTitle) {
            this.activeTitle = activeTitle;
            this._hasActivatedTitle = true;
            return;
        }

        if (activeTitle === this.activeTitle) return;

        this._cancelTitleTransition();
        this.isTitleAnimating = false;
        this.isTitleResetting = true;
        this.previousTitle = this.activeTitle;
        this.activeTitle = activeTitle;

        this._titleFrame = requestAnimationFrame(() => {
            this._titleFrame = requestAnimationFrame(() => {
                this.isTitleResetting = false;
                this.isTitleAnimating = true;
                this._titleFrame = null;
            });
        });
    }

    /**
     * Lit la durée de secours d'une slide sans vidéo.
     * @param {HTMLElement} slide
     * @returns {number}
     */
    _readDuration(slide) {
        const duration = Number(slide.dataset.duration);
        return Number.isFinite(duration) && duration > 0 ? duration : this.imageDelay;
    }

    /**
     * Lance la vidéo active et avance à sa fin.
     * @param {HTMLVideoElement} video
     * @returns {void}
     */
    _activateVideo(video) {
        this._activeVideo = video;
        video.currentTime = 0;
        video.onended = () => this.next();

        video.play().then(() => {
            this._tickVideoProgress();
        }).catch(() => {
            this._activeVideo = null;
            this._timerDuration = this.imageDelay;
            this._startTimedProgress();
        });
    }

    /**
     * Lance la progression temporisée d'une slide de secours.
     * @returns {void}
     */
    _startTimedProgress() {
        this._timerStartedAt = performance.now();
        this._tickTimedProgress();
    }

    /**
     * Met à jour la progression d'une slide temporisée.
     * @returns {void}
     */
    _tickTimedProgress() {
        const elapsed = performance.now() - this._timerStartedAt;
        this.progress = Math.min(elapsed / this._timerDuration, 1);

        if (this.progress >= 1) {
            this.next();
            return;
        }

        this._progressFrame = requestAnimationFrame(() => this._tickTimedProgress());
    }

    /**
     * Met à jour la progression selon la durée réelle de la vidéo.
     * @returns {void}
     */
    _tickVideoProgress() {
        if (!this._activeVideo) return;

        const duration = Number.isFinite(this._activeVideo.duration) && this._activeVideo.duration > 0
            ? this._activeVideo.duration
            : 0;

        if (duration > 0) {
            this.progress = Math.min(this._activeVideo.currentTime / duration, 1);
        }

        this._progressFrame = requestAnimationFrame(() => this._tickVideoProgress());
    }

    /**
     * Met en pause les vidéos qui ne sont pas dans la slide active.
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
     * Met en pause toutes les vidéos du composant.
     * @this {VideoTextSlider & { $el: HTMLElement }}
     * @returns {void}
     */
    _pauseAllVideos() {
        this.$el.querySelectorAll('video').forEach((video) => {
            video.pause();
            video.onended = null;
        });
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
     * Annule la préparation d'une transition de titre.
     * @returns {void}
     */
    _cancelTitleTransition() {
        if (this._titleFrame !== null) {
            cancelAnimationFrame(this._titleFrame);
            this._titleFrame = null;
        }
    }

    /**
     * Termine la transition et retire l'ancien titre du calcul de hauteur.
     * @param {AnimationEvent} event
     * @param {string} animationName
     * @returns {void}
     */
    completeTitleTransition(event, animationName) {
        if (event.animationName !== animationName) return;

        this.isTitleAnimating = false;
        this.previousTitle = '';
    }

    /**
     * Détruit le slider et nettoie ses médias.
     * @returns {void}
     */
    destroy() {
        this._cancelProgress();
        this._cancelTitleTransition();
        this._pauseAllVideos();
        this.swiper?.destroy(true, true);
        this.swiper = null;
        super.destroy();
    }
}
