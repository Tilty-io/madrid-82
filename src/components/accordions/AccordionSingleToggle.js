/**
 * Gère un groupe d'accordéons avec une seule section ouverte à la fois,
 * tout en autorisant la fermeture de la section active au second clic.
 */
export class AccordionSingleToggle {
    /**
     * @param {HTMLElement | null} [initialOpen=null] Élément initialement ouvert.
     */
    constructor(initialOpen = null) {
        /** @type {HTMLElement | null} */
        this.openElement = initialOpen;
    }

    /**
     * Alterne l'état d'un item : ouvre l'élément ciblé, ou le ferme s'il est déjà ouvert.
     * @param {HTMLElement | null} element
     * @returns {void}
     */
    toggle(element) {
        if (!(element instanceof HTMLElement)) {
            this.openElement = null;
            return;
        }

        this.openElement = this.openElement === element ? null : element;
    }

    /**
     * Alterne un item depuis un clic sur la carte, hors contrôles interactifs.
     * @param {MouseEvent} event
     * @param {HTMLElement | null} element
     * @returns {void}
     */
    toggleFromClick(event, element) {
        if (event.target instanceof Element && this.isInteractiveClick(event.target)) {
            return;
        }

        this.toggle(this.resolveToggleElement(element));
    }

    /**
     * Indique si un item est ouvert.
     * @param {HTMLElement | null} element
     * @returns {boolean}
     */
    isOpen(element) {
        return element instanceof HTMLElement && this.openElement === element;
    }

    /**
     * Indique si le clic provient d'un élément qui gère déjà sa propre interaction.
     * @param {Element} target
     * @returns {boolean}
     */
    isInteractiveClick(target) {
        return target.closest('a, button, input, textarea, select, label, summary, [role="button"], [role="link"]') !== null;
    }

    /**
     * Retrouve l'élément de contrôle réellement lié à l'état d'ouverture.
     * @param {HTMLElement | null} element
     * @returns {HTMLElement | null}
     */
    resolveToggleElement(element) {
        if (!(element instanceof HTMLElement)) {
            return null;
        }

        if (element.matches('input[type="checkbox"], input[type="radio"]')) {
            return element;
        }

        return element.querySelector(':scope > input[type="checkbox"], :scope > input[type="radio"]');
    }
}

