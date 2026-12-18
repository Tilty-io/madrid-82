/**
 * Fournit les métadonnées calculées affichées dans les démonstrations du style guide.
 */
export class StyleGuidePreview {
    /**
     * Retourne la valeur calculée d'une variable de couleur DaisyUI.
     * @param {string} variableName Nom de la variable CSS à lire.
     * @returns {string} Valeur de couleur affichable.
     */
    colorValue(variableName) {
        return getComputedStyle(document.documentElement)
            .getPropertyValue(variableName)
            .trim()
            .toUpperCase();
    }

    /**
     * Décrit le rendu typographique présenté dans le même exemple.
     * @param {HTMLElement} metadataElement Élément qui recevra la description.
     * @param {string} className Classe typographique à inspecter.
     * @returns {string} Résumé de la police et de ses métriques calculées.
     */
    typographyMeta(metadataElement, className) {
        const preview = metadataElement.closest('article')?.querySelector(`.${className}`);

        if (!(preview instanceof HTMLElement)) {
            return `.${className}`;
        }

        const styles = getComputedStyle(preview);
        const family = styles.fontFamily.split(',')[0].replace(/['"]/g, '').trim();
        const size = `${Math.round(Number.parseFloat(styles.fontSize))}px`;
        const lineHeight = Number.parseFloat(styles.lineHeight);
        const fontSize = Number.parseFloat(styles.fontSize);
        const ratio = lineHeight > 0 && fontSize > 0 ? (lineHeight / fontSize).toFixed(2) : '—';

        return `.${className} — ${family} · ${size} · weight ${styles.fontWeight} · line-height ${ratio}`;
    }
}
