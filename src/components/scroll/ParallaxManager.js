import { scroll, animate } from 'motion';
import $ from 'cash-dom';

/**
 * Gère l'effet parallaxe sur les éléments portant l'attribut `data-speed`.
 * Utilise Motion `scroll(animate(...))` — la progression du scroll est directement
 * liée à l'animation Motion, sans callback ni manipulation DOM manuelle.
 * Actif uniquement si VITE_PARALLAX=true dans .env.local
 * et si l'utilisateur n'a pas activé `prefers-reduced-motion`.
 *
 * Syntaxes acceptées pour `data-speed` :
 * - Valeur fixe   : `data-speed="0.4"`
 * - Valeur aléatoire : `data-speed="rand(0.15,0.9)"` — tire un nombre aléatoire entre min et max à l'init
 *
 * @example
 * <img data-speed="0.3" class="absolute inset-0 w-full h-[150%] object-cover" />
 * <img data-speed="rand(0.15,0.9)" class="absolute inset-0 w-full h-[150%] object-cover" />
 */
export class ParallaxManager {
    constructor() {
        /**
         * Fonctions de nettoyage retournées par Motion scroll().
         * @type {Array<function>}
         */
        this._cleanups = [];
    }

    /**
     * Initialise le parallaxe sur tous les éléments `[data-speed]` présents dans le DOM.
     * @returns {void}
     */
    init() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        $('[data-speed]').each((i, el) => {
            const raw = el.dataset.speed.trim();

            /**
             * Résout la valeur numérique de `data-speed`.
             * Supporte la syntaxe `rand(min,max)` pour une vitesse aléatoire.
             * @param {string} value
             * @returns {number}
             */
            const resolveSpeed = (value) => {
                const randMatch = value.match(/^rand\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)$/);
                if (randMatch) {
                    const min = parseFloat(randMatch[1]);
                    const max = parseFloat(randMatch[2]);
                    return min + Math.random() * (max - min);
                }
                const num = Number(value);
                return isNaN(num) ? 0.3 : num;
            };

            const speed = resolveSpeed(raw);
            if (speed === 0) return;

            const distance = speed * 150;

            // Garantit que le conteneur est non-statique pour Motion
            const container = el.parentElement || el;
            if (getComputedStyle(container).position === 'static') {
                container.style.position = 'relative';
            }

            // Motion drive directement l'animation y via la progression du scroll
            const cleanup = scroll(
                animate(el, { y: [-distance, distance] }),
                { target: container, offset: ['start end', 'end start'] }
            );

            this._cleanups.push(cleanup);
        });
    }

    /**
     * Supprime tous les listeners Motion.
     * @returns {void}
     */
    destroy() {
        this._cleanups.forEach(cleanup => cleanup());
        this._cleanups = [];
    }
}

