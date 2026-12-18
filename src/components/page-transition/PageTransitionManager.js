/**
 * @fileoverview Gère les transitions visuelles entre pages via l'API View Transitions MPA.
 * Classe standalone — aucune dépendance sur les autres composants du projet.
 *
 * Prérequis : `@view-transition { navigation: auto; }` doit être présent dans le CSS
 * statique de la page (déclaré dans `view-transitions.scss`). Le navigateur vérifie
 * cette règle AVANT l'exécution des scripts — une injection dynamique serait trop tardive.
 */

/**
 * Gère les transitions visuelles entre pages via l'API native View Transitions MPA.
 *
 * Fonctionnement :
 * 1. Injecte `@view-transition { navigation: auto; }` dans le `<head>`.
 * 2. Sur clic d'un lien interne : enregistre la transition dans `sessionStorage`
 *    et pose `html[data-transition]` sur l'ancienne page avant que le navigateur
 *    prenne son snapshot.
 * 3. Sur `pagereveal` (nouvelle page) : relit `sessionStorage`, pose
 *    `html[data-transition]` avant le snapshot, nettoie après la fin de l'animation.
 * 4. Après les autres handlers du clic, émet `page-transition:start` sur `window`
 *    si la navigation n'a pas été annulée, afin que les composants d'interface
 *    puissent fermer leur état ouvert.
 * 5. Pour la famille `star-wars`, pose `html[data-page-transition-pending]`
 *    afin de lancer le rideau de pré-transition avant la navigation native.
 *
 * Le CSS `view-transitions.scss` cible les pseudo-éléments
 * `::view-transition-old/new(root)` et `::view-transition-old/new(vt-curtain)`
 * (rideau DOM `#vt-curtain` requis dans raw-layout.html pour le preset `over-layer`).
 *
 * @example
 * <!-- Transition par défaut (VITE_VIEW_TRANSITIONS) -->
 * <a href="/page.html">Aller à la page</a>
 *
 * @example
 * <!-- Transition explicite sur le lien -->
 * <a href="/article.html" data-transition="push">Lire l'article</a>
 * <a href="/" data-transition="over-layer">Accueil</a>
 */
export class PageTransitionManager {
    /** @type {string} */
    static #STORAGE_KEY = 'vt-next';

    /** @type {string} */
    static #START_EVENT = 'page-transition:start';

    /** @type {string} */
    static #PRE_TRANSITION_FAMILY = 'star-wars';

    /** @type {string} */
    #defaultTransition;

    /**
     * @param {string} [defaultTransition='fade'] - Transition appliquée par défaut
     *   sur tous les liens internes qui ne portent pas de `data-transition`.
     *   Correspond à la valeur de `VITE_VIEW_TRANSITIONS`.
     */
    constructor(defaultTransition = 'fade') {
        this.#defaultTransition = defaultTransition;
    }

    /**
     * Initialise le système de transitions.
     * @returns {void}
     */
    init() {
        this.#handlePageSwap();
        this.#handlePageReveal();
        this.#handlePageShow();
        document.addEventListener('click', this.#handleClick.bind(this));
    }

    /**
     * Écoute `pageswap` sur l'ancienne page.
     * Dernier point de contrôle avant que le navigateur prenne le snapshot
     * de l'ancienne page : s'assure que `html[data-transition]` est bien posé.
     * @returns {void}
     */
    #handlePageSwap() {
        window.addEventListener('pageswap', () => {
            const stored = sessionStorage.getItem(PageTransitionManager.#STORAGE_KEY);
            if (stored) {
                document.documentElement.dataset.transition = stored;

                if (PageTransitionManager.#hasPreTransition(stored)) {
                    document.documentElement.dataset.pageTransitionPending = '';
                }
            }
        });
    }

    /**
     * Écoute `pagereveal` sur la nouvelle page.
     * Lit `sessionStorage` pour obtenir le nom de la transition demandée,
     * le pose sur `html[data-transition]` avant le snapshot View Transitions,
     * puis nettoie l'attribut une fois l'animation terminée.
     * @returns {void}
     */
    #handlePageReveal() {
        window.addEventListener('pagereveal', (event) => {
            const transition = sessionStorage.getItem(PageTransitionManager.#STORAGE_KEY);
            sessionStorage.removeItem(PageTransitionManager.#STORAGE_KEY);
            delete document.documentElement.dataset.pageTransitionPending;

            if (!transition) return;

            document.documentElement.dataset.transition = transition;

            // Nettoyage après la fin de l'animation (ou en cas d'interruption)
            const cleanup = () => { delete document.documentElement.dataset.transition; };
            event.viewTransition?.finished?.then(cleanup)?.catch(cleanup);
        });
    }

    /**
     * Nettoie l'état si la page revient depuis le cache navigateur.
     * @returns {void}
     */
    #handlePageShow() {
        window.addEventListener('pageshow', () => {
            delete document.documentElement.dataset.pageTransitionPending;
        });
    }

    /**
     * Intercepte les clics sur les liens internes.
     * Détermine la transition à utiliser, l'écrit dans `sessionStorage`
     * et la pose sur `html[data-transition]` pour le snapshot de l'ancienne page.
     * @param {MouseEvent} event
     * @returns {void}
     */
    #handleClick(event) {
        if (event.defaultPrevented) return;

        const link = /** @type {HTMLAnchorElement|null} */ (
            event.target instanceof Element ? event.target.closest('a[href]') : null
        );
        if (!link) return;

        // Ignorer : nouvel onglet, téléchargement, touches modificatrices
        if (link.target === '_blank') return;
        if (link.hasAttribute('download')) return;
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

        // Ignorer : ancres pures, mailto, tel
        const href = link.getAttribute('href') ?? '';
        if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

        // Ignorer les liens vers d'autres origines et les ancres de la page courante
        try {
            const url = new URL(href, location.href);
            if (url.origin !== location.origin) return;

            const currentUrl = new URL(location.href);
            const isSameDocumentAnchor = url.pathname === currentUrl.pathname
                && url.search === currentUrl.search
                && Boolean(url.hash);

            if (isSameDocumentAnchor) return;
        } catch {
            return;
        }

        const transition = link.dataset.transition ?? this.#defaultTransition;
        if (!transition) return;

        document.documentElement.dataset.transition = transition;
        delete document.documentElement.dataset.pageTransitionPending;

        if (PageTransitionManager.#hasPreTransition(transition)) {
            this.#startPreTransition();
        }

        sessionStorage.setItem(PageTransitionManager.#STORAGE_KEY, transition);

        window.setTimeout(() => {
            if (!event.defaultPrevented) {
                this.#emitTransitionStart(transition, link.href);
                return;
            }

            delete document.documentElement.dataset.transition;
            delete document.documentElement.dataset.pageTransitionPending;
            sessionStorage.removeItem(PageTransitionManager.#STORAGE_KEY);
        }, 0);
    }

    /**
     * Signale aux composants d'interface qu'une navigation interne commence.
     * Émet `page-transition:start` sur `window` avec `detail.transition` et
     * `detail.href`.
     * @param {string} transition Nom de la transition demandée.
     * @param {string} href URL de destination.
     * @returns {void}
     */
    #emitTransitionStart(transition, href) {
        window.dispatchEvent(new CustomEvent(PageTransitionManager.#START_EVENT, {
            detail: { transition, href },
        }));
    }

    /**
     * Indique si la transition demandée utilise le rideau de pré-transition.
     * @param {string} transition Nom de la transition demandée.
     * @returns {boolean}
     */
    static #hasPreTransition(transition) {
        return transition === PageTransitionManager.#PRE_TRANSITION_FAMILY
            || transition.startsWith(`${PageTransitionManager.#PRE_TRANSITION_FAMILY}-`);
    }

    /**
     * Lance le rideau de pré-transition après application du clip de départ.
     * @returns {void}
     */
    #startPreTransition() {
        // Force la résolution CSS du pseudo-élément avant l'état pending.
        window.getComputedStyle(document.body, '::before').clipPath;
        document.documentElement.dataset.pageTransitionPending = '';
    }
}
