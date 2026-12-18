import Swiper from 'swiper'
import { FreeMode, Autoplay, Navigation, Pagination, EffectFade, EffectCreative } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import 'swiper/css/effect-fade'
import 'swiper/css/effect-creative'
import { SwiperBase } from './SwiperBase.js'

/**
 * Composant Alpine.js pour Swiper.
 * Accepte toutes les options natives Swiper.
 * La navigation et la pagination sont gérées nativement par Swiper
 * via les éléments `.swiper-button-prev`, `.swiper-button-next`, `.swiper-pagination`.
 */
export class SwiperCarousel extends SwiperBase {
    /** @param {import('swiper/types').SwiperOptions} options */
    constructor(options = {}) {
        super(options);
    }

    /** @this {SwiperCarousel & { $el: HTMLElement }} */
    init() {
        super.init();
        this._createSwiper();
    }

    /**
     * Crée l'instance Swiper.
     * @this {SwiperCarousel & { $el: HTMLElement }}
     * @returns {void}
     */
    _createSwiper() {
        this.swiper = new Swiper(this.$el, {
            modules: [FreeMode, Autoplay, Navigation, Pagination, EffectFade, EffectCreative],
            grabCursor: true,
            ...this._resolveElements(),
        });
    }
}
