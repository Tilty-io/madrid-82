import Swiper from 'swiper'
import { Autoplay, Navigation, Pagination } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import { SwiperBase } from './SwiperBase.js'

/**
 * Composant Alpine.js pour un carrousel Swiper avec slides vidéo HTML5 embarquées.
 * Gère automatiquement la lecture et la pause des éléments <video>
 * au changement de slide. Si la slide active contient une vidéo,
 * l'autoplay Swiper est suspendu jusqu'à la fin de la lecture.
 *
 * Navigation et pagination : les sélecteurs peuvent être passés via les options.
 * Ex: swiperVideo({
 *   pagination: { el: '.pagination-indicator', type: 'fraction' },
 *   navigation: { nextEl: '.swiper-next-button' }
 * })
 */
export class SwiperVideoCarousel extends SwiperBase {
    /** @param {import('swiper/types').SwiperOptions} options */
    constructor(options = {}) {
        super(options);
    }

    /** @this {SwiperVideoCarousel & { $el: HTMLElement }} */
    init() {
        super.init();
        this._createSwiper();
    }

    /**
     * Crée l'instance Swiper.
     * @this {SwiperVideoCarousel & { $el: HTMLElement }}
     * @returns {void}
     */
    _createSwiper() {
        const mergedOptions = this._resolveElements();
        this.swiper = new Swiper(this.$el, {
            modules: [Autoplay, Navigation, Pagination],
            grabCursor: true,
            ...mergedOptions,
            on: {
                ...(mergedOptions.on ?? {}),
                slideChange: (swiper) => this._handleSlideChange(swiper),
            },
        });
    }


    /**
     * Surcharge de `_handleSlideChange` : gestion vidéo avec suspension de l'autoplay Swiper.
     * Étend le comportement de base (pause/lecture) en stoppant l'autoplay pendant la lecture
     * et en le reprenant à la fin.
     * @param {import('swiper/types').Swiper} swiper
     * @returns {void}
     */
    _handleSlideChange(swiper) {
        swiper.slides.forEach((slide, index) => {
            /** @type {HTMLVideoElement|null} */
            const video = slide.querySelector('video');
            if (!video) return;

            if (index === swiper.activeIndex) {
                video.play().then(() => {
                    if (swiper.autoplay?.running) {
                        swiper.autoplay.stop();
                    }
                }).catch(() => {
                    // Lecture bloquée par la politique autoplay du navigateur
                });

                video.addEventListener('ended', () => {
                    if (swiper.autoplay && this.options.autoplay) {
                        swiper.autoplay.start();
                    }
                }, { once: true });
            } else {
                video.pause();
                video.currentTime = 0;
            }
        });
    }
}

