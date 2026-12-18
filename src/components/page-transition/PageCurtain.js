import { getInternalPageLink } from './PageTransitionManager.js';

const STORAGE_KEY = 'madrid82-page-curtain';
const FIRST_WORD_DELAY = 170;
const WORD_INTERVAL = 60;

/** Fait défiler une phrase mot par mot sur le rideau entre deux documents. */
export class PageCurtain {
    /** @type {boolean} */
    departing = false;

    /** @type {string} */
    word = 'Madrid 82';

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

        const phrase = this.$refs.phrase?.textContent.trim();
        const words = (phrase || 'Madrid 82').split(/\s+/u);
        this.word = '';
        this.departing = true;

        window.dispatchEvent(new CustomEvent('page-transition:start', {
            detail: { transition: 'page-curtain', href: destination.href },
        }));

        const navigate = () => {
            try {
                sessionStorage.setItem(STORAGE_KEY, destination.href.split('#')[0]);
            } catch {
                // La navigation reste disponible sans stockage de session.
            }
            this.navigationTimer = window.setTimeout(() => this.reset(), 8000);
            location.assign(destination.href);
        };

        let wordIndex = 0;
        const showWord = () => {
            this.word = words[wordIndex];
            wordIndex += 1;
            this.navigationTimer = window.setTimeout(wordIndex < words.length ? showWord : navigate, WORD_INTERVAL);
        };
        this.navigationTimer = window.setTimeout(showWord, FIRST_WORD_DELAY);
    }

    /** Rétablit la page après une navigation interrompue ou un retour depuis le cache. */
    reset() {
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
