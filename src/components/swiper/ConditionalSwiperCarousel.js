import { SwiperCarousel } from './SwiperCarousel.js'

/**
 * Swiper conditionnel qui ne s'initialise qu'à partir d'un nombre minimal
 * de slides. La propriété réactive `isCarousel` permet d'adapter le layout.
 */
export class ConditionalSwiperCarousel extends SwiperCarousel {
    /**
     * @param {import('swiper/types').SwiperOptions} options
     * @param {number} minimumSlides
     */
    constructor(options = {}, minimumSlides = 5) {
        super(options);

        /** @type {number} */
        this.minimumSlides = minimumSlides;

        /** @type {boolean} */
        this.isCarousel = false;

        /** @type {number} */
        this._renderId = 0;
    }

    /**
     * Active Swiper uniquement lorsque le seuil de slides est atteint.
     * @this {ConditionalSwiperCarousel & {
     *   $el: HTMLElement,
     *   $nextTick: (callback: () => void) => void
     * }}
     * @returns {void}
     */
    _createSwiper() {
        const slideCount = this.$el.querySelectorAll('[data-conditional-swiper-item]').length;
        const renderId = ++this._renderId;

        this.isCarousel = slideCount >= this.minimumSlides;

        if (!this.isCarousel) return;

        this.$nextTick(() => {
            if (renderId !== this._renderId || !this.isCarousel || this.swiper) return;
            super._createSwiper();
        });
    }

    /**
     * Annule une initialisation différée et détruit proprement Swiper.
     * @returns {void}
     */
    destroy() {
        this._renderId++;
        this.swiper?.destroy(true, true);
        this.swiper = null;
        super.destroy();
    }
}
