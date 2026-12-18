import { inView, animate, scroll, stagger } from 'motion';
import $ from 'cash-dom';

/**
 * Presets d'animation disponibles pour `data-reveal`.
 * Chaque preset définit les keyframes Motion et l'état de reset (sortie du viewport).
 * `mask: true` indique que l'opacité initiale est 1 (masquage via clipPath ou overflow).
 *
 * @type {Record<string, { keyframes: object, reset: object, mask?: boolean }>}
 */
const PRESETS = {
    fade:         { keyframes: { opacity: [0, 1] },                                                                       reset: { opacity: 0 } },
    fadeBlur:     { keyframes: { opacity: [0, 1], filter: ['blur(12px)', 'blur(0px)'] },                                  reset: { opacity: 0, filter: 'blur(12px)' } },
    fadeBlurUp:   { keyframes: { opacity: [0, 1], filter: ['blur(16px)', 'blur(0px)'], y: [60, 0] },                      reset: { opacity: 0, filter: 'blur(16px)', y: 60 } },
    fadeUp:       { keyframes: { opacity: [0, 1], y: [40, 0] },                                                           reset: { opacity: 0, y: 40 } },
    fadeDown:     { keyframes: { opacity: [0, 1], y: [-40, 0] },                                                          reset: { opacity: 0, y: -40 } },
    fadeLeft:     { keyframes: { opacity: [0, 1], x: [40, 0] },                                                           reset: { opacity: 0, x: 40 } },
    fadeRight:    { keyframes: { opacity: [0, 1], x: [-40, 0] },                                                          reset: { opacity: 0, x: -40 } },
    maskUp:       { keyframes: { clipPath: ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)'], y: [0, 0] },                  reset: { clipPath: 'inset(100% 0% 0% 0%)', y: 20 },  mask: true },
    maskDown:     { keyframes: { clipPath: ['inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 0%)'], y: [0, 0] },                  reset: { clipPath: 'inset(0% 0% 100% 0%)', y: -20 }, mask: true },
    maskLeft:     { keyframes: { clipPath: ['inset(0% 0% 0% 100%)', 'inset(0% 0% 0% 0%)'], x: [0, 0] },                  reset: { clipPath: 'inset(0% 0% 0% 100%)', x: 20 },  mask: true },
    maskRight:    { keyframes: { clipPath: ['inset(0% 100% 0% 0%)', 'inset(0% 0% 0% 0%)'], x: [0, 0] },                  reset: { clipPath: 'inset(0% 100% 0% 0%)', x: -20 }, mask: true },
    maskMoveUp:   { keyframes: { y: ['-100%', '0%'] },                                                                        reset: { y: '-100%' }, mask: true },
    maskMoveDown: { keyframes: { y: ['100%', '0%'] },                                                                         reset: { y: '100%' },  mask: true },
    maskMoveLeft: { keyframes: { x: ['-100%', '0%'] },                                                                        reset: { x: '-100%' }, mask: true },
    maskMoveRight:{ keyframes: { x: ['100%', '0%'] },                                                                         reset: { x: '100%' },  mask: true },
    scrollUp:     { keyframes: { y: ['100%', '0%'] },                                                                         reset: { y: '100%' },  mask: true },
    scrollDown:   { keyframes: { y: ['-100%', '0%'] },                                                                        reset: { y: '-100%' }, mask: true },
    scrollLeft:   { keyframes: { x: ['100%', '0%'] },                                                                         reset: { x: '100%' },  mask: true },
    scrollRight:  { keyframes: { x: ['-100%', '0%'] },                                                                        reset: { x: '-100%' }, mask: true },
    zoomIn:       { keyframes: { opacity: [0, 1], scale: [0.85, 1] },                                                     reset: { opacity: 0, scale: 0.85 } },
    zoomOut:      { keyframes: { opacity: [0, 1], scale: [1.15, 1] },                                                     reset: { opacity: 0, scale: 1.15 } },
};

/** Preset appliqué si `data-reveal` est présent mais vide ou non reconnu. */
const DEFAULT_PRESET = 'fadeUp';

/**
 * Animation appliquée à chaque mot par le mode `data-reveal="words"`.
 * @type {{ keyframes: object, reset: object }}
 */
const WORDS_PRESET = {
    keyframes: { opacity: [0.1, 1], filter: ['blur(16px)', 'blur(0px)'], y: [60, 0] },
    reset: { opacity: 0.1, filter: 'blur(16px)', y: 60 },
};

/**
 * Surbrillance progressive pilotée par le scroll pour `data-reveal="words.scroll"`.
 * @type {{ keyframes: object, reset: object }}
 */
const WORDS_SCROLL_PRESET = {
    keyframes: { opacity: [0.1, 1] },
    reset: { opacity: 0.1 },
};

/**
 * Découpe les nœuds texte d'un élément en mots animables tout en préservant
 * les espaces, les retours à la ligne et les balises HTML existantes.
 * @param {HTMLElement} el
 * @returns {HTMLSpanElement[]}
 */
const splitTextIntoWords = (el) => {
    if (el.dataset.revealWordsReady === 'true') {
        return /** @type {HTMLSpanElement[]} */ ($(el).find('[data-reveal-word]').get());
    }

    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    /** @type {Text[]} */
    const textNodes = [];

    while (walker.nextNode()) {
        textNodes.push(/** @type {Text} */ (walker.currentNode));
    }

    textNodes.forEach((textNode) => {
        const value = textNode.nodeValue ?? '';
        if (!value.trim()) return;

        const fragment = document.createDocumentFragment();
        value.split(/(\s+)/u).forEach((part) => {
            if (!part) return;

            if (/^\s+$/u.test(part)) {
                fragment.appendChild(document.createTextNode(part));
                return;
            }

            const word = document.createElement('span');
            word.dataset.revealWord = '';
            word.textContent = part;
            fragment.appendChild(word);
        });

        textNode.replaceWith(fragment);
    });

    el.dataset.revealWordsReady = 'true';
    return /** @type {HTMLSpanElement[]} */ ($(el).find('[data-reveal-word]').get());
};

/**
 * Résout le nom de preset d'un enfant stagger :
 * 1. `data-reveal-preset` sur l'enfant (surcharge directe)
 * 2. `data-reveal` sur l'enfant (si c'est un preset valide)
 * 3. fallback du parent
 * @param {HTMLElement} el
 * @param {string} fallback
 * @returns {string}
 */
const resolvePresetName = (el, fallback) => {
    const ownPreset = el.dataset?.revealPreset;
    if (ownPreset && PRESETS[ownPreset]) return ownPreset;
    const own = el.dataset?.reveal;
    if (own && !own.startsWith('stagger') && PRESETS[own]) return own;
    return fallback;
};

/**
 * Retourne les éléments réellement animés pour un preset sur un élément.
 * - `scroll*` et `maskMove*` : les enfants directs (l'élément est le masque `overflow:hidden`).
 * - Tous les autres presets : l'élément lui-même.
 * @param {HTMLElement} el
 * @param {string} presetName
 * @returns {HTMLElement | HTMLElement[]}
 */
const resolveAnimTargets = (el, presetName) => {
    if (presetName.startsWith('scroll') || presetName.startsWith('maskMove')) {
        return $(el).children().get();
    }
    return el;
};

/**
 * Gère les animations d'apparition au scroll sur les éléments `[data-reveal]`.
 * Utilise Motion `inView()` + `animate()`.
 * Actif uniquement si VITE_AOS=true dans .env.local
 * et si l'utilisateur n'a pas activé `prefers-reduced-motion`.
 *
 * @example
 * <!-- Preset simple -->
 * <h2 data-reveal="fadeUp">Titre</h2>
 * <div data-reveal="scrollUp"><p>Contenu qui monte dans le masque</p></div>
 * <h2 data-reveal="words" data-reveal-stagger="0.06">Titre animé mot par mot</h2>
 * <h2 data-reveal="words.scroll" data-reveal-stagger="0.2">Titre surligné au défilement</h2>
 *
 * <!-- Stagger homogène (tous les enfants partagent le même preset) -->
 * <ul data-reveal="stagger" data-reveal-preset="fadeUp" data-reveal-stagger="0.05">
 *   <li>…</li>
 * </ul>
 *
 * <!-- Stagger mixte (chaque enfant peut surcharger le preset via data-reveal-preset ou data-reveal) -->
 * <div data-reveal="stagger" data-reveal-preset="fade" data-reveal-stagger="0.12" data-reveal-selector="figure, .card-body">
 *   <div class="card"><figure>…</figure><div class="card-body" data-reveal-preset="maskUp">…</div></div>
 * </div>
 *
 * <!-- Stagger avec modes d'ordre -->
 * <ul data-reveal="stagger.desc"   data-reveal-preset="maskDown"  data-reveal-stagger="0.05"> … </ul>
 * <ul data-reveal="stagger.random" data-reveal-preset="zoomIn"    data-reveal-stagger="0.06"> … </ul>
 */
export class RevealManager {
    /**
     * Initialise les animations sur tous les éléments `[data-reveal]` présents dans le DOM.
     * @param {boolean} isEnabled - Si false, affiche immédiatement tous les éléments sans animation.
     * @returns {void}
     */
    init(isEnabled = true) {
        const els = $('[data-reveal]');

        // Pose l'attribut sur <body> pour activer le masquage CSS initial.
        // Sans cet attribut, aucun élément [data-reveal] n'est caché par le CSS.
        if (isEnabled) {
            document.body.setAttribute('data-reveal', 'active');
        }

        // AOS désactivé ou prefers-reduced-motion : pas d'animation.
        // Le CSS (body[data-reveal="active"] + @media prefers-reduced-motion) gère déjà
        // opacity / clip-path / filter. On reset ici uniquement les transforms Motion
        // (y, x, scale) qui ne peuvent pas être annulés par une règle CSS.
        if (!isEnabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            els.each((i, el) => {
                const pName   = el.dataset.reveal || DEFAULT_PRESET;
                const targets = resolveAnimTargets(el, pName);
                animate(targets, { y: 0, x: 0, scale: 1 }, { duration: 0 });
            });
            return;
        }

        els.each((i, el) => {
            const revealValue = el.dataset.reveal;
            const isStagger   = revealValue.startsWith('stagger');
            const isWords     = revealValue.startsWith('words');
            const isWordsScroll = revealValue === 'words.scroll';

            // Les enfants directs d'un stagger sont gérés par la logique stagger du parent.
            // On les ignore ici pour éviter une double animation.
            if (!isStagger && el.parentElement?.dataset?.reveal?.startsWith('stagger')) return;

            const isMaskMove  = revealValue.startsWith('maskMove') || revealValue.startsWith('scroll');
            /** @type {'asc'|'desc'|'random'} */
            const staggerMode = /** @type {any} */ (revealValue.split('.')[1] || 'asc');
            const delay       = Number(el.dataset.revealDelay) || 0;
            const staggerStep = Number(el.dataset.revealStagger) || 0.05;
            const margin      = el.dataset.revealMargin || '-15px';

            if (isWords) {
                // ── Découpage et animation mot par mot ───────────────────────────────────
                const selector = el.dataset.revealSelector;
                const words = selector
                    ? /** @type {HTMLElement[]} */ ($(el).find(selector).get())
                    : splitTextIntoWords(el);
                if (!words.length) return;

                const wordsPreset = isWordsScroll ? WORDS_SCROLL_PRESET : WORDS_PRESET;
                words.forEach(word => animate(word, wordsPreset.reset, { duration: 0 }));

                if (isWordsScroll) {
                    const duration = Number(el.dataset.revealDuration) || 1;
                    const animation = animate(
                        words,
                        wordsPreset.keyframes,
                        {
                            autoplay: false,
                            duration,
                            delay: stagger(staggerStep),
                            ease: [0.215, 0.61, 0.355, 1],
                        }
                    );

                    scroll(animation, {
                        target: el,
                        offset: ['start 80%', 'start 20%'],
                    });
                    return;
                }

                inView(
                    el,
                    () => {
                        const duration = Number(el.dataset.revealDuration) || 0.9;
                        const easing   = [0.17, 0.55, 0.55, 1];
                        const controls = words.map((word, idx) => animate(
                            word,
                            WORDS_PRESET.keyframes,
                            { duration, delay: delay + idx * staggerStep, easing }
                        ));

                        return () => {
                            controls.forEach(control => control.stop());
                            words.forEach(word => animate(word, WORDS_PRESET.reset, { duration: 0 }));
                        };
                    },
                    { amount: 'some', margin }
                );

            } else if (isStagger) {
                // ── Stagger ───────────────────────────────────────────────────────────────
                // Récupération des enfants cibles (ordre DOM, jamais modifié)
                const sel = el.dataset.revealSelector;
                /** @type {HTMLElement[]} */
                const baseTargets = sel
                    ? (sel.trim().startsWith('>')
                        ? $(el).children(sel.trim().slice(1).trim()).get()
                        : $(el).find(sel.trim()).get())
                    : $(el).children().get();

                // Preset de fallback du parent (utilisé si l'enfant n'a pas son propre data-reveal)
                const fallbackPreset = el.dataset.revealPreset || DEFAULT_PRESET;

                // Pré-masquage JS : chaque enfant avec son preset résolu
                baseTargets.forEach(t => {
                    const pName   = resolvePresetName(t, fallbackPreset);
                    const preset  = PRESETS[pName] ?? PRESETS[DEFAULT_PRESET];
                    const targets = resolveAnimTargets(t, pName);
                    const reset   = preset.mask ? { ...preset.reset, opacity: 1 } : preset.reset;
                    const arr     = Array.isArray(targets) ? targets : [targets];
                    arr.forEach(inner => animate(inner, reset, { duration: 0 }));
                });

                inView(
                    el,
                    () => {
                        const duration = Number(el.dataset.revealDuration) || 0.7;
                        const easing   = [0.17, 0.55, 0.55, 1];

                        // Réordonnancement recalculé à chaque déclenchement (indispensable pour random)
                        let ordered = [...baseTargets];
                        if (staggerMode === 'desc')   ordered = ordered.reverse();
                        if (staggerMode === 'random') ordered = ordered.sort(() => Math.random() - 0.5);

                        // Animation individuelle par enfant avec délai calculé manuellement
                        const allControls = ordered.map((t, idx) => {
                            const pName        = resolvePresetName(t, fallbackPreset);
                            const preset       = PRESETS[pName] ?? PRESETS[DEFAULT_PRESET];
                            const targets      = resolveAnimTargets(t, pName);
                            const childDelay   = delay + idx * staggerStep;
                            // data-reveal-duration sur l'enfant surcharge la durée du parent
                            const childDuration = t.dataset.revealDuration != null
                                ? Number(t.dataset.revealDuration)
                                : duration;

                            if (preset.mask) {
                                const arr = Array.isArray(targets) ? targets : [targets];
                                arr.forEach(inner => animate(inner, { opacity: 1 }, { duration: 0 }));
                            }

                            return animate(targets, preset.keyframes, { duration: childDuration, delay: childDelay, easing });
                        });

                        return () => {
                            allControls.forEach(c => c.stop());
                            // Reset de chaque enfant avec son preset résolu
                            baseTargets.forEach(t => {
                                const pName   = resolvePresetName(t, fallbackPreset);
                                const preset  = PRESETS[pName] ?? PRESETS[DEFAULT_PRESET];
                                const targets = resolveAnimTargets(t, pName);
                                const reset   = preset.mask ? { ...preset.reset, opacity: 1 } : preset.reset;
                                const arr     = Array.isArray(targets) ? targets : [targets];
                                arr.forEach(inner => animate(inner, reset, { duration: 0 }));
                            });
                        };
                    },
                    { amount: 'some', margin }
                );

            } else {
                // ── Preset simple ─────────────────────────────────────────────────────────
                const presetName  = revealValue || DEFAULT_PRESET;
                const preset      = PRESETS[presetName] ?? PRESETS[DEFAULT_PRESET];
                const baseTargets = resolveAnimTargets(el, presetName);

                // Pré-masquage JS pour scroll* et maskMove* (les enfants ne sont pas ciblés par CSS)
                if (isMaskMove) {
                    const reset = preset.mask ? { ...preset.reset, opacity: 1 } : preset.reset;
                    const arr   = Array.isArray(baseTargets) ? baseTargets : [baseTargets];
                    arr.forEach(t => animate(t, reset, { duration: 0 }));
                }

                inView(
                    el,
                    () => {
                        const duration = Number(el.dataset.revealDuration) || 0.7;
                        const easing   = [0.17, 0.55, 0.55, 1];

                        if (preset.mask) {
                            animate(baseTargets, { opacity: 1 }, { duration: 0 });
                        }

                        const controls = animate(baseTargets, preset.keyframes, { duration, delay, easing });

                        return () => {
                            controls.stop();
                            const reset = preset.mask ? { ...preset.reset, opacity: 1 } : preset.reset;
                            const arr   = Array.isArray(baseTargets) ? baseTargets : [baseTargets];
                            arr.forEach(t => animate(t, reset, { duration: 0 }));
                        };
                    },
                    { amount: 'some', margin }
                );
            }
        });
    }
}
