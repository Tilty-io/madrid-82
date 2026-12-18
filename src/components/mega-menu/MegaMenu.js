/**
 * Gère le méga menu desktop et le drawer mobile de la navigation "mega menu".
 */
export class MegaMenu {
    constructor() {
        /** @type {string|null} */
        this.activeDesktopMenu = null;

        /** @type {string|null} */
        this.clickedDesktopMenu = null;

        /** @type {boolean|null} */
        this.mobileOpen = null;

        /** @type {string|null} */
        this.mobilePanel = null;

        /** @type {number|null} */
        this._closeTimeout = null;

        /** @type {((event: KeyboardEvent) => void)|null} */
        this._onKeydown = null;

        /** @type {(() => void)|null} */
        this._onScroll = null;

        /** @type {(() => void)|null} */
        this._onPageTransitionStart = null;

    }

    /**
     * Initialise les raccourcis clavier du menu.
     * @returns {void}
     */
    init() {
        this._onKeydown = (event) => {
            if (event.key === 'Escape') {
                this.handleEscape();
            }
        };

        document.addEventListener('keydown', this._onKeydown);

        this._onScroll = () => this.handlePageScroll();
        window.addEventListener('scroll', this._onScroll, { passive: true });

        this._onPageTransitionStart = () => this.closeAll();
        window.addEventListener('page-transition:start', this._onPageTransitionStart);
    }

    /**
     * Ouvre un menu desktop.
     * @param {string} menuId Identifiant du menu à ouvrir.
     * @returns {void}
     */
    openDesktopMenu(menuId) {
        this._clearCloseTimeout();

        if (this.activeDesktopMenu !== menuId) {
            this.clickedDesktopMenu = null;
        }

        this.activeDesktopMenu = menuId;
    }

    /**
     * Ouvre ou ferme un menu desktop selon son état courant.
     * @param {string} menuId Identifiant du menu à basculer.
     * @returns {void}
     */
    toggleDesktopMenu(menuId) {
        this._clearCloseTimeout();

        if (this.clickedDesktopMenu === menuId) {
            this.closeDesktopMenu();
            return;
        }

        this.activeDesktopMenu = menuId;
        this.clickedDesktopMenu = menuId;
    }

    /**
     * Ferme le menu si la souris quitte le bouton sans aller vers son panneau.
     * @param {string} menuId Identifiant du menu concernÃ©.
     * @param {MouseEvent} event Ã‰vÃ©nement de sortie du bouton.
     * @returns {void}
     */
    handleDesktopButtonLeave(menuId, event) {
        const nextTarget = event.relatedTarget;
        const menu = document.getElementById(menuId);

        if (nextTarget instanceof Node && menu?.contains(nextTarget)) {
            return;
        }

        this.queueDesktopClose();
    }

    /**
     * Ferme le menu si la souris quitte le panneau sans revenir vers le bouton.
     * @param {string} menuId Identifiant du menu concernÃ©.
     * @param {MouseEvent} event Ã‰vÃ©nement de sortie du panneau.
     * @returns {void}
     */
    handleDesktopPanelLeave(menuId, event) {
        const nextTarget = event.relatedTarget;
        const button = document.querySelector(`[aria-controls="${menuId}"]`);

        if (nextTarget instanceof Node && button?.contains(nextTarget)) {
            return;
        }

        this.queueDesktopClose();
    }

    /**
     * Programme la fermeture du menu desktop pour laisser passer la souris
     * entre le bouton et le panneau.
     * @returns {void}
     */
    queueDesktopClose() {
        this._clearCloseTimeout();
        this._closeTimeout = window.setTimeout(() => {
            this.activeDesktopMenu = null;
            this.clickedDesktopMenu = null;
            this._closeTimeout = null;
        }, 140);
    }

    /**
     * Ferme immédiatement le menu desktop.
     * @returns {void}
     */
    closeDesktopMenu() {
        this._clearCloseTimeout();
        this.activeDesktopMenu = null;
        this.clickedDesktopMenu = null;
    }

    /**
     * Bascule le drawer mobile.
     * @returns {void}
     */
    toggleMobileMenu() {
        this.closeDesktopMenu();
        this.mobileOpen = this.mobileOpen === null ? true : !this.mobileOpen;

        if (!this.mobileOpen) {
            this.closeMobilePanel();
        }
    }

    /**
     * Ferme le drawer mobile.
     * @returns {void}
     */
    closeMobileMenu() {
        this.mobileOpen = false;
        this.closeMobilePanel();
    }

    /**
     * Ouvre un panneau de sous-menu mobile.
     * @param {string} panelId Identifiant du panneau.
     * @returns {void}
     */
    openMobilePanel(panelId) {
        this.mobilePanel = panelId;
        this.$nextTick(() => {
            if (this.mobilePanel === panelId) {
                document.getElementById(panelId)?.querySelector('button')?.focus();
            }
        });
    }

    /**
     * Ferme le panneau de sous-menu mobile actif.
     * @returns {void}
     */
    closeMobilePanel() {
        this.mobilePanel = null;
    }

    /**
     * Indique si un panneau mobile est ouvert.
     * @param {string} panelId Identifiant du panneau.
     * @returns {boolean}
     */
    isMobilePanelOpen(panelId) {
        return this.mobilePanel === panelId;
    }

    /**
     * Gère la touche Escape selon le niveau de navigation courant.
     * @returns {void}
     */
    handleEscape() {
        if (this.mobileOpen === true && this.mobilePanel !== null) {
            const trigger = this.$el.querySelector(`[aria-controls="${this.mobilePanel}"]`);
            this.closeMobilePanel();
            trigger?.focus();
            return;
        }

        this.closeAll();
    }

    /**
     * Ferme le menu desktop lorsque la page défile.
     * @returns {void}
     */
    handlePageScroll() {
        if (this.activeDesktopMenu !== null) {
            this.closeDesktopMenu();
        }
    }

    /**
     * Ferme tous les panneaux ouverts.
     * @returns {void}
     */
    closeAll() {
        this.closeDesktopMenu();
        this.closeMobileMenu();
    }

    /**
     * Nettoie le timer de fermeture desktop.
     * @returns {void}
     */
    _clearCloseTimeout() {
        if (this._closeTimeout !== null) {
            window.clearTimeout(this._closeTimeout);
            this._closeTimeout = null;
        }
    }

    /**
     * Nettoie les listeners à la destruction du composant Alpine.
     * @returns {void}
     */
    destroy() {
        this._clearCloseTimeout();

        if (this._onKeydown) {
            document.removeEventListener('keydown', this._onKeydown);
        }

        if (this._onScroll) {
            window.removeEventListener('scroll', this._onScroll);
        }

        if (this._onPageTransitionStart) {
            window.removeEventListener('page-transition:start', this._onPageTransitionStart);
        }
    }
}
