import Swiper from 'swiper'
import { FreeMode, Navigation, Thumbs } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/thumbs'
import 'swiper/css/free-mode'
import { SwiperBase } from './SwiperBase.js'

/**
 * Composant Alpine.js pour un carrousel principal avec barre de miniatures synchronisées.
 * Supporte les slides de type photo (`<img>`) et vidéo (`<video>`).
 * Les vidéos sont lues automatiquement à l'activation de leur slide
 * et mises en pause lorsqu'elles deviennent inactives.
 */
export class SwiperThumbnails extends SwiperBase {
    /**
     * @param {import('swiper/types').SwiperOptions} options
     *   Options supplémentaires transmises au Swiper principal.
     */
    constructor(options = {}) {
        super(options);

        /** @type {import('swiper/types').Swiper|null} */
        this.mainSwiper = null;

        /** @type {import('swiper/types').Swiper|null} */
        this.thumbsSwiper = null;
    }

    /**
     * Initialise les deux instances Swiper et les lie via le module Thumbs.
     * Appelé automatiquement par Alpine.js.
     * @this {SwiperThumbnails & { $el: HTMLElement }}
     * @returns {void}
     */
    init() {
        super.init();
        this._createSwiper();
    }

    /**
     * Crée les deux instances Swiper et les lie via le module Thumbs.
     * @this {SwiperThumbnails & { $el: HTMLElement }}
     * @returns {void}
     */
    _createSwiper() {
        const thumbsEl = /** @type {HTMLElement} */ (this.$el.querySelector('.swiper-thumbs'));
        this.thumbsSwiper = new Swiper(thumbsEl, {
            modules: [FreeMode],
            spaceBetween: 6,
            slidesPerView: 'auto',
            watchSlidesProgress: true,
            freeMode: true,
            grabCursor: true,
        });

        const mainEl = /** @type {HTMLElement} */ (this.$el.querySelector('.swiper-main'));
        this.mainSwiper = new Swiper(mainEl, {
            modules: [Navigation, Thumbs],
            grabCursor: true,
            loop: false,
            spaceBetween: 0,
            navigation: {
                nextEl: '.swiper-button-next',
                prevEl: '.swiper-button-prev',
            },
            ...this.options,
            thumbs: { swiper: this.thumbsSwiper },
            on: {
                ...(this.options.on ?? {}),
                init: (swiper) => this._handleSlideChange(swiper),
                slideChange: (swiper) => this._handleSlideChange(swiper),
            },
        });
    }

    /**
     * Réinitialise les deux instances Swiper après un rafraîchissement Tilty.
     * Surcharge nécessaire car cette classe gère deux instances (`mainSwiper` + `thumbsSwiper`).
     * @returns {void}
     */
    _reinitSwiper() {
        this.mainSwiper?.destroy(true, true);
        this.thumbsSwiper?.destroy(true, true);
        this.mainSwiper = null;
        this.thumbsSwiper = null;
        this._createSwiper();
    }
}
