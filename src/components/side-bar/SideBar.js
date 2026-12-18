/**
 * Gère l'ouverture du drawer mobile associé à la sidebar responsive.
 */
export class SideBar {
    constructor() {
        /** @type {boolean} */
        this.mobileOpen = false;

        /** @type {HTMLElement|null} */
        this._triggerElement = null;

        /** @type {number|null} */
        this._focusTimeout = null;

        /** @type {MediaQueryList|null} */
        this._desktopMedia = null;

        /** @type {((event: KeyboardEvent) => void)|null} */
        this._onKeydown = null;

        /** @type {((event: MediaQueryListEvent) => void)|null} */
        this._onMediaChange = null;

        /** @type {(() => void)|null} */
        this._onPageTransitionStart = null;
    }

    /**
     * Initialise les écouteurs du drawer mobile.
     * @returns {void}
     */
    init() {
        this._desktopMedia = window.matchMedia('(min-width: 64rem)');

        this._onKeydown = (event) => {
            if (event.key !== 'Escape' || !this.mobileOpen) return;

            event.preventDefault();
            this.closeMobileDrawer();
        };

        this._onMediaChange = (event) => {
            if (event.matches) this.closeMobileDrawer(false);
        };

        this._onPageTransitionStart = () => this.closeMobileDrawer(false);

        document.addEventListener('keydown', this._onKeydown);
        this._desktopMedia.addEventListener('change', this._onMediaChange);
        window.addEventListener('page-transition:start', this._onPageTransitionStart);
    }

    /**
     * Ouvre le drawer mobile et mémorise son bouton d'ouverture.
     * @param {HTMLElement|null} trigger Bouton qui a ouvert le drawer.
     * @returns {void}
     */
    openMobileDrawer(trigger = null) {
        this._triggerElement = trigger instanceof HTMLElement ? trigger : null;
        this.mobileOpen = true;

        this._clearFocusTimeout();
        this._focusCloseButton();
    }

    /**
     * Ferme le drawer mobile.
     * @param {boolean} restoreFocus Replace le focus sur le bouton d'ouverture.
     * @returns {void}
     */
    closeMobileDrawer(restoreFocus = true) {
        if (!this.mobileOpen) return;

        this._clearFocusTimeout();
        this.mobileOpen = false;

        if (restoreFocus && this._triggerElement) {
            window.requestAnimationFrame(() => this._triggerElement?.focus());
        }
    }

    /**
     * Nettoie les écouteurs et restaure le scroll de la page.
     * @returns {void}
     */
    destroy() {
        this._clearFocusTimeout();
        if (this._onKeydown) document.removeEventListener('keydown', this._onKeydown);
        if (this._desktopMedia && this._onMediaChange) {
            this._desktopMedia.removeEventListener('change', this._onMediaChange);
        }
        if (this._onPageTransitionStart) {
            window.removeEventListener('page-transition:start', this._onPageTransitionStart);
        }

        document.body.classList.remove('overflow-hidden');
    }

    /**
     * Annule la mise au point différée du bouton de fermeture.
     * @returns {void}
     * @private
     */
    _clearFocusTimeout() {
        if (this._focusTimeout === null) return;

        window.clearTimeout(this._focusTimeout);
        this._focusTimeout = null;
    }

    /**
     * Attend que la transition DaisyUI rende le panneau visible avant le focus.
     * @param {number} attempt Nombre de vérifications déjà effectuées.
     * @returns {void}
     * @private
     */
    _focusCloseButton(attempt = 0) {
        const closeButton = document.querySelector('[data-side-bar-close]');
        const drawerSide = closeButton?.closest('.drawer-side');

        if (!(closeButton instanceof HTMLElement) || !(drawerSide instanceof HTMLElement)) return;

        if (window.getComputedStyle(drawerSide).visibility !== 'hidden') {
            closeButton.focus();
            this._focusTimeout = null;
            return;
        }

        if (attempt >= 40) {
            this._focusTimeout = null;
            return;
        }

        this._focusTimeout = window.setTimeout(() => this._focusCloseButton(attempt + 1), 50);
    }
}
