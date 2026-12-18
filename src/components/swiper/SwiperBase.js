/**
 * Classe de base pour tous les composants Swiper Alpine.js du projet.
 *
 * Fournit :
 * - Le stockage de `this.options`
 * - L'écoute de l'événement Tilty `ty-wy:refresh` (réinitialise ce Swiper si la cible le concerne)
 * - Le nettoyage du listener à la destruction du composant Alpine (`destroy`)
 * - La résolution des sélecteurs CSS en éléments DOM pour `navigation` et `pagination` (`_resolveElements`)
 * - La gestion vidéo de base au changement de slide (`_handleSlideChange`)
 */
export class SwiperBase {
    /**
     * @param {import('swiper/types').SwiperOptions} options
     */
    constructor(options = {}) {
        /** @type {import('swiper/types').SwiperOptions} */
        this.options = options;

        /**
         * Instance Swiper principale. Initialisée par les classes filles.
         * @type {import('swiper/types').Swiper|null}
         */
        this.swiper = null;

        /**
         * Référence au handler lié pour pouvoir le retirer proprement.
         * @type {((e: Event) => void) | null}
         */
        this._onTiltyRefresh = null;
    }

    /**
     * Enregistre le listener `ty-wy:refresh` sur document.
     * À appeler via super.init() dans les classes filles.
     * @this {SwiperBase & { $el: HTMLElement }}
     * @returns {void}
     */
    init() {
        this._onTiltyRefresh = (e) => {
            const target = /** @type {CustomEvent} */ (e).detail?.target;
            if (target && (this.$el.contains(target) || target.contains(this.$el) || this.$el === target)) {
                this._reinitSwiper();
            }
        };
        document.addEventListener('ty-wy:refresh', this._onTiltyRefresh);
    }

    /**
     * Crée l'instance Swiper.
     * No-op dans la base — implémentée dans les classes filles.
     * @returns {void}
     */
    _createSwiper() {}

    /**
     * Réinitialise l'instance Swiper après un rafraîchissement Tilty :
     * détruit l'instance existante puis appelle `_createSwiper()`.
     * À surcharger dans les classes filles gérant plusieurs instances (ex: SwiperThumbnails).
     * @returns {void}
     */
    _reinitSwiper() {
        this.swiper?.destroy(true, true);
        this.swiper = null;
        this._createSwiper();
    }

    /**
     * Retire le listener `ty-wy:refresh` du document.
     * Appelé automatiquement par Alpine.js à la destruction du composant.
     * @returns {void}
     */
    destroy() {
        if (this._onTiltyRefresh) {
            document.removeEventListener('ty-wy:refresh', this._onTiltyRefresh);
            this._onTiltyRefresh = null;
        }
    }

    /**
     * Résout les références DOM pour `navigation` et `pagination` dans `this.options`.
     * Si un sélecteur est fourni en string, il est cherché dans le parent commun de `this.$el`.
     * @this {SwiperBase & { $el: HTMLElement }}
     * @returns {import('swiper/types').SwiperOptions}
     */
    _resolveElements() {
        const options = { ...this.options };
        const parentContainer = this.$el.closest('.relative')?.parentElement ?? this.$el.parentElement;

        if (options.navigation?.nextEl && typeof options.navigation.nextEl === 'string') {
            const el = parentContainer?.querySelector(options.navigation.nextEl);
            if (el) options.navigation.nextEl = el;
        }

        if (options.pagination?.el && typeof options.pagination.el === 'string') {
            const el = parentContainer?.querySelector(options.pagination.el);
            if (el) options.pagination.el = el;
        }

        return options;
    }

    /**
     * Gestion vidéo de base au changement de slide :
     * met en pause les vidéos des slides inactives et lance celle de la slide active.
     * Peut être surchargée dans les classes filles pour un comportement étendu.
     * @param {import('swiper/types').Swiper} swiper
     * @returns {void}
     */
    _handleSlideChange(swiper) {
        swiper.slides.forEach((slide, index) => {
            /** @type {HTMLVideoElement|null} */
            const video = slide.querySelector('video');
            if (!video) return;

            if (index === swiper.activeIndex) {
                video.play().catch(() => {
                    // Lecture bloquée par la politique autoplay du navigateur — silencieux
                });
            } else {
                video.pause();
                video.currentTime = 0;
            }
        });
    }
}
