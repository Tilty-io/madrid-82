/** @typedef {'--radius-box' | '--radius-field' | '--radius-selector' | '--size-field' | '--size-selector' | '--border'} ThemeLengthVariable */
/** @typedef {'--depth' | '--noise'} ThemeEffectVariable */
/** @typedef {ThemeLengthVariable | ThemeEffectVariable} ThemeVariable */

/**
 * Variables globales hors couleurs, dans l'ordre des contrôles et de l'export CSS.
 * Garder cette liste et les exemples de demos/demo-theme.html synchronisés.
 * @type {ThemeVariable[]}
 */
const THEME_VARIABLES = [
    '--radius-box', '--radius-field', '--radius-selector',
    '--size-field', '--size-selector', '--border', '--depth', '--noise',
];

/**
 * Lit le thème global pour des essais temporaires dans demos/demo-theme.html.
 * Le HTML applique values sur #theme-preview : aucune écriture sur la racine,
 * dans le stockage du navigateur ou dans le fichier CSS du thème.
 */
export class ThemePreview {
    constructor() {
        /** Valeurs CSS héritées par l'aperçu. @type {Partial<Record<ThemeVariable, string>>} */
        this.values = {};
        /** Suit le mode global sans observer les essais locaux. @type {MutationObserver | null} */
        this.themeObserver = null;
        /** Page active du badge de pagination. @type {number} */
        this.currentPage = 1;
        /** Limite de l'exemple de pagination. @type {number} */
        this.pageCount = 3;
    }

    /**
     * Lit le thème actif ; un changement de mode abandonne les essais locaux.
     * @returns {void}
     */
    init() {
        this.reset();
        this.themeObserver = new MutationObserver(() => this.reset());
        this.themeObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme'],
        });
    }

    /**
     * Libère l'observation lorsque le composant Alpine est retiré.
     * @returns {void}
     */
    destroy() {
        this.themeObserver?.disconnect();
    }

    /**
     * Relit la racine, extérieure au périmètre des essais, et réinitialise la pagination.
     * @returns {void}
     */
    reset() {
        this.currentPage = 1;
        const styles = getComputedStyle(document.documentElement);
        this.values = Object.fromEntries(THEME_VARIABLES.map((name) => [
            name, styles.getPropertyValue(name).trim(),
        ]));
    }

    /**
     * Affiche en pixels les longueurs px/rem utilisées par le thème du projet.
     * La valeur CSS d'origine reste intacte jusqu'à une saisie dans le contrôle.
     * @param {ThemeLengthVariable} name Variable de longueur à lire.
     * @returns {number} Longueur en pixels.
     */
    pixels(name) {
        const value = this.values[name] ?? '0';
        const rootSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
        const pixels = Number.parseFloat(value) * (value.endsWith('rem') ? rootSize : 1);
        return Number.parseFloat(pixels.toFixed(3));
    }

    /**
     * Applique une longueur valide sans modifier le thème global.
     * @param {ThemeLengthVariable} name Variable CSS ciblée.
     * @param {Event} event Événement du champ numérique.
     * @returns {void}
     */
    setLength(name, event) {
        const input = event.target;
        // Un champ vide ou hors des bornes HTML conserve le dernier aperçu valide.
        if (!(input instanceof HTMLInputElement) || !input.validity.valid || !Number.isFinite(input.valueAsNumber)) {
            return;
        }
        this.values[name] = `${input.valueAsNumber}px`;
    }

    /**
     * Active ou désactive un effet DaisyUI dans l'aperçu.
     * @param {ThemeEffectVariable} name Variable de l'effet.
     * @param {boolean} enabled État du contrôle.
     * @returns {void}
     */
    setEffect(name, enabled) {
        this.values[name] = enabled ? '1' : '0';
    }

    /**
     * Change la page de l'exemple de pagination dans ses limites.
     * @param {number} page Numéro de page demandé.
     * @returns {void}
     */
    setPage(page) {
        this.currentPage = Math.max(1, Math.min(this.pageCount, page));
    }

    /**
     * Fournit les déclarations CSS correspondant aux réglages visibles.
     * @returns {string} Déclarations CSS du thème prévisualisé.
     */
    get declarations() {
        return THEME_VARIABLES.map((name) => `${name}: ${this.values[name]};`).join('\n');
    }
}
