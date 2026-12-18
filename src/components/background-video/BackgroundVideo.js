const VISIBLE_RATIO = 0.25;

/** Relance une vidéo décorative quand elle revient dans la zone visible. */
export class BackgroundVideo {
    /** @type {IntersectionObserver|null} */
    observer = null;

    /**
     * Observe la vidéo, y compris après une restauration depuis l’historique.
     * @this {BackgroundVideo & { $el: HTMLVideoElement }}
     * @returns {void}
     */
    init() {
        this.observer?.disconnect();
        const video = this.$el;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

        this.observer = new IntersectionObserver((entries) => {
            if (entries.at(-1).intersectionRatio < VISIBLE_RATIO || reducedMotion.matches) {
                video.pause();
                return;
            }

            video.currentTime = 0;
            video.play().catch(() => {});
        }, { threshold: VISIBLE_RATIO });
        this.observer.observe(video);
    }

    /** Libère l’observateur au démontage du composant. */
    destroy() {
        this.observer?.disconnect();
    }
}
