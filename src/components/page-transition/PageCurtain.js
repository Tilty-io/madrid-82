import { getInternalPageLink } from './PageTransitionManager.js';

const STORAGE_KEY = 'madrid82-page-curtain';
const WORD_INTERVAL = 110;
const NAVIGATION_DELAY = 650;

/** Fait défiler les libellés du menu sur le rideau entre deux documents. */
export class PageCurtain {
    /** @type {boolean} */
    departing = false;

    /** @type {string} */
    word = 'Madrid 82';

    /** @type {number} */
    wordTimer = 0;

    /** @type {number} */
    navigationTimer = 0;

    /** Affiche le titre localisé du document sur le rideau d’arrivée. */
    init() {
        if (document.documentElement.hasAttribute('data-page-curtain-arrival')) {
            this.word = document.title.trim() || this.word;
        }
    }

    /**
     * Lance le rideau pour un lien interne vers une page.
     * @param {MouseEvent} event
     * @returns {void}
     */
    handleClick(event) {
        if (window.tyHtmlContext === 'cms' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const link = getInternalPageLink(event);
        if (!link || link.hasAttribute('data-no-transition')) return;

        const destination = new URL(link.href);
        if (destination.href.split('#')[0] === location.href.split('#')[0]) return;
        const extension = destination.pathname.match(/\.([^./]+)$/)?.[1];
        if (extension && !/^html?$/i.test(extension)) return;

        event.preventDefault();
        if (this.departing) return;

        const labels = Array.from(document.querySelectorAll('.is-fixed-nav header nav a'),
            (item) => item.textContent.trim()).filter(Boolean);
        const words = [...new Set([...labels, 'Madrid 82'])];
        this.word = words[0];
        this.departing = true;

        let index = 0;
        this.wordTimer = window.setInterval(() => {
            index = (index + 1) % words.length;
            this.word = words[index];
        }, WORD_INTERVAL);

        window.dispatchEvent(new CustomEvent('page-transition:start', {
            detail: { transition: 'page-curtain', href: destination.href },
        }));

        this.navigationTimer = window.setTimeout(() => {
            try {
                sessionStorage.setItem(STORAGE_KEY, destination.href.split('#')[0]);
            } catch {
                // La navigation reste disponible sans stockage de session.
            }
            this.navigationTimer = window.setTimeout(() => this.reset(), 8000);
            location.assign(destination.href);
        }, NAVIGATION_DELAY);
    }

    /** Rétablit la page après une navigation interrompue ou un retour depuis le cache. */
    reset() {
        window.clearInterval(this.wordTimer);
        window.clearTimeout(this.navigationTimer);
        this.departing = false;
        document.documentElement.removeAttribute('data-page-curtain-arrival');
        try {
            sessionStorage.removeItem(STORAGE_KEY);
        } catch {
            // Le stockage de session peut être indisponible.
        }
    }

    /** Annule les minuteries si Alpine retire le composant. */
    destroy() {
        this.reset();
    }
}
