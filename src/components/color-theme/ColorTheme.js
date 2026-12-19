const COLOR_THEME_STORAGE_KEY = 'starter-zero-color-theme';
const DEFAULT_COLOR_THEME = 'light';

/** @typedef {'light' | 'dark'} ColorThemeName */

/** @type {{ theme: ColorThemeName }} */
const colorThemeState = { theme: DEFAULT_COLOR_THEME };

/**
 * Pilote le thème clair ou sombre commun aux tokens Figma et DaisyUI.
 */
export class ColorTheme {
    /**
     * Prépare l'état du thème à partir du stockage ou du thème clair par défaut.
     */
    constructor() {
        this.state = colorThemeState;
        this.state.theme = this.resolveTheme();
    }

    /**
     * Applique le thème actif.
     * @returns {void}
     */
    init() {
        this.applyTheme(this.resolveTheme());
    }

    /**
     * Indique si le thème sombre est actif.
     * @returns {boolean}
     */
    get isDark() {
        return this.state.theme === 'dark';
    }

    /**
     * Décrit l'action proposée par le bouton de bascule.
     * @returns {string}
     */
    get toggleLabel() {
        return this.isDark ? 'Activer le thème clair' : 'Activer le thème sombre';
    }

    /**
     * Bascule le thème et mémorise le choix manuel.
     * @returns {void}
     */
    toggle() {
        const nextTheme = this.isDark ? 'light' : 'dark';

        this.saveTheme(nextTheme);
        this.applyTheme(nextTheme);
    }

    /**
     * Résout le thème courant.
     * @returns {ColorThemeName}
     */
    resolveTheme() {
        return this.getSavedTheme() ?? this.getDefaultTheme();
    }

    /**
     * Lit le thème déclaré à la racine ou utilise le thème clair par défaut.
     * @returns {ColorThemeName}
     */
    getDefaultTheme() {
        const rootTheme = document.documentElement.dataset.theme;

        return rootTheme === 'light' || rootTheme === 'dark' ? rootTheme : DEFAULT_COLOR_THEME;
    }

    /**
     * Lit le choix manuel mémorisé lorsqu'il est valide.
     * @returns {ColorThemeName | null}
     */
    getSavedTheme() {
        try {
            const savedTheme = window.localStorage.getItem(COLOR_THEME_STORAGE_KEY);

            return savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : null;
        } catch {
            return null;
        }
    }

    /**
     * Mémorise un choix manuel.
     * @param {ColorThemeName} theme
     * @returns {void}
     */
    saveTheme(theme) {
        try {
            window.localStorage.setItem(COLOR_THEME_STORAGE_KEY, theme);
        } catch {
            // Le mode reste appliqué pour la page courante si le stockage est indisponible.
        }
    }

    /**
     * Applique le thème unique à la racine du document.
     * @param {ColorThemeName} theme
     * @returns {void}
     */
    applyTheme(theme) {
        this.state.theme = theme;
        document.documentElement.dataset.theme = theme;
    }
}
