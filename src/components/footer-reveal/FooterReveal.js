/**
 * Dévoile le footer fixe à travers un masque qui reste dans le flux du document.
 * La mesure réelle du panneau évite les hauteurs de réservation approximatives.
 */
export class FooterReveal {
    constructor() {
        /** @type {ResizeObserver|null} */
        this.resizeObserver = null;
        /** @type {MediaQueryList|null} */
        this.reducedMotion = null;
        /** @type {(() => void)|null} */
        this.onResize = null;
    }

    /**
     * Observe la taille du footer, du viewport et les préférences d'animation.
     * @returns {void}
     */
    init() {
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        this.onResize = () => this.measure();
        this.resizeObserver = new ResizeObserver(this.onResize);
        this.resizeObserver.observe(this.$refs.panel);
        window.addEventListener('resize', this.onResize);
        this.reducedMotion.addEventListener('change', this.onResize);
        this.measure();
    }

    /**
     * Active le dévoilement uniquement lorsque le panneau tient dans le viewport.
     * Le mode Édition garde le footer dans le flux pour ses outils de sélection.
     * @returns {void}
     */
    measure() {
        const height = Math.ceil(this.$refs.panel.getBoundingClientRect().height);
        const navHeight = document.querySelector('.is-fixed-nav > header')?.offsetHeight ?? 0;
        const enabled = window.tyHtmlContext !== 'cms'
            && this.$el.dataset.footerReveal !== 'static'
            && !this.reducedMotion.matches
            && CSS.supports('clip-path', 'inset(0)')
            && height > 0
            && height <= window.innerHeight - navHeight;

        this.$el.style.setProperty('--footer-panel-height', `${height}px`);
        this.$el.classList.toggle('is-revealing', enabled);
    }

    /**
     * Rend le lien visible lorsqu'il est atteint au clavier derrière le masque.
     * @returns {void}
     */
    revealFocusedLink() {
        if (!this.$el.classList.contains('is-revealing')) return;

        const bounds = this.$el.getBoundingClientRect();
        if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
            this.$el.scrollIntoView({ block: 'end', behavior: 'instant' });
        }
    }

    /**
     * Libère les observateurs lors du retrait du composant par Alpine ou Tilty.
     * @returns {void}
     */
    destroy() {
        this.resizeObserver?.disconnect();
        window.removeEventListener('resize', this.onResize);
        this.reducedMotion?.removeEventListener('change', this.onResize);
    }
}
