/**
 * Codes d'erreur du composant Web3Form.
 * Pour la signification de chaque code, consulter `_docs/codes-erreur.md`.
 * @enum {string}
 */
const WEB3FORM_ERRORS = {
    MISSING_KEY:  'ERR-xWF01',
    SUBMIT_ERROR: 'ERR-xWF02',
    MISSING_FIELD_NAMES: 'ERR-xWF03',
};

/**
 * Composant Alpine.js pour les formulaires Web3Forms.
 * Injecte la clé d'accès et soumet via fetch (AJAX) sans rechargement de page.
 *
 * La validation des champs est entièrement gérée par les attributs HTML5
 * (`required`, `type="email"`, etc.) et le système `.validator` de DaisyUI.
 * Alpine intervient uniquement pour :
 *   - bloquer la soumission si le formulaire est invalide (`checkValidity`)
 *   - synchroniser les champs `data-required` générés par Tilty
 *   - compléter les noms techniques vides depuis les libellés quand c'est possible
 *   - ajouter l'URL courante aux données envoyées
 *   - gérer le spinner de chargement
 *   - afficher le message de succès et l'erreur de soumission
 *
 * @example
 * // main.js
 * Alpine.data('web3Forms', () => new Web3Form());
 *
 * @example
 * <!-- HTML -->
 * <form x-data="web3Forms" x-on:submit="handleSubmit">
 *     <input type="hidden" name="access_key" x-bind:value="accessKey">
 * </form>
 */
export class Web3Form {
    constructor() {
        /**
         * Clé d'accès utilisée si le formulaire n'en fournit pas.
         * @type {string}
         */
        this.accessKey = import.meta.env?.VITE_WEB3FORMS_ACCESS_KEY?.trim() ?? '';

        /**
         * Indique si la clé d'accès Web3Forms est absente.
         * @type {boolean}
         */
        this.keyMissing = !this.accessKey;

        /**
         * Code d'erreur affiché si la clé est absente.
         * @type {string}
         */
        this.keyErrorCode = this.keyMissing ? WEB3FORM_ERRORS.MISSING_KEY : '';

        /**
         * Indique si la soumission est en cours.
         * @type {boolean}
         */
        this.loading = false;

        /**
         * Indique si la soumission a réussi.
         * @type {boolean}
         */
        this.success = false;

        /**
         * Code d'erreur affiché si la soumission échoue.
         * Vide si aucune erreur de soumission n'est en cours.
         * @type {string}
         */
        this.submitError = '';

        /**
         * Code d'erreur affiché si la configuration du formulaire est incomplète.
         * @type {string}
         */
        this.configurationErrorCode = '';

        /**
         * Liste lisible des champs dont le nom technique manque.
         * @type {string[]}
         */
        this.configurationErrorFields = [];
    }

    /**
     * Durée d'affichage du message de succès avant retour au formulaire (en ms).
     * @type {number}
     */
    static SUCCESS_DISPLAY_DURATION = 5000;

    /**
     * Initialise le composant (appelé automatiquement par Alpine.js).
     * @returns {void}
     */
    init() {
        if (this.$el instanceof HTMLFormElement) {
            this.accessKey = this.$el.dataset.web3formsAccessKey?.trim() || this.accessKey;
            this.keyMissing = !this.accessKey;
            this.keyErrorCode = this.keyMissing ? WEB3FORM_ERRORS.MISSING_KEY : '';
            this.syncRequiredFields(this.$el);
            this.syncFieldNames(this.$el);
        }

        if (this.keyMissing) {
            console.warn('Renseignez la clé d’accès Web3Forms dans Tilty ou dans `VITE_WEB3FORMS_ACCESS_KEY`.');
        }
    }

    /**
     * Applique l'attribut HTML `required` depuis les valeurs Tilty `data-required`.
     * @param {HTMLFormElement} form
     * @returns {void}
     */
    syncRequiredFields(form) {
        form.querySelectorAll('[data-required]').forEach((field) => {
            const requiredValue = field.getAttribute('data-required')?.trim().toLowerCase() ?? '';
            const isRequired = ['1', 'true', 'required', 'oui', 'yes'].includes(requiredValue);

            field.toggleAttribute('required', isRequired);
        });
    }

    /**
     * Complète les noms techniques manquants depuis les libellés et signale les champs non résolus.
     * @param {HTMLFormElement} form
     * @returns {boolean}
     */
    syncFieldNames(form) {
        this.configurationErrorCode = '';
        this.configurationErrorFields = [];

        const fields = Array.from(form.querySelectorAll('input, select, textarea'))
            .filter((field) => this.isSubmittableField(field));
        const usedNames = new Set();

        fields.forEach((field) => {
            const currentName = field.getAttribute('name')?.trim() ?? '';
            if (currentName) {
                field.setAttribute('name', currentName);
                usedNames.add(currentName);
            }
        });

        fields.forEach((field) => {
            if (field.getAttribute('name')?.trim()) return;
            if (this.isHiddenField(field)) return;

            const label = this.getFieldLabel(field);
            const baseName = this.normalizeFieldName(label);
            if (!baseName) return;

            field.setAttribute('name', this.getUniqueFieldName(baseName, usedNames));
        });

        const missingFields = fields
            .filter((field) => !field.getAttribute('name')?.trim())
            .map((field) => this.describeMissingFieldName(field));

        if (!missingFields.length) return true;

        this.configurationErrorCode = WEB3FORM_ERRORS.MISSING_FIELD_NAMES;
        this.configurationErrorFields = missingFields;
        return false;
    }

    /**
     * Indique si un champ peut être transmis avec le formulaire.
     * @param {Element} field
     * @returns {boolean}
     */
    isSubmittableField(field) {
        if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) {
            return false;
        }

        if (!(field instanceof HTMLInputElement)) return true;

        return !['button', 'reset', 'submit'].includes(field.type);
    }

    /**
     * Indique si un champ est un champ caché.
     * @param {Element} field
     * @returns {boolean}
     */
    isHiddenField(field) {
        return field instanceof HTMLInputElement && field.type === 'hidden';
    }

    /**
     * Récupère le libellé visible associé à un champ.
     * @param {Element} field
     * @returns {string}
     */
    getFieldLabel(field) {
        if (this.isHiddenField(field)) return '';

        const control = field.closest('.form-control');
        const explicitLabel = field.id && typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
            ? field.ownerDocument.querySelector(`label[for="${CSS.escape(field.id)}"]`)
            : null;
        const directLabel = explicitLabel ?? control?.querySelector('.label-text') ?? field.closest('label') ?? control?.querySelector('label');

        if (!directLabel) return '';

        const clone = directLabel.cloneNode(true);
        clone.querySelectorAll('input, select, textarea, .validator-hint, [aria-hidden="true"]').forEach((element) => element.remove());

        return clone.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    }

    /**
     * Transforme un libellé en nom technique compatible avec l'envoi du formulaire.
     * @param {string} label
     * @returns {string}
     */
    normalizeFieldName(label) {
        return label
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/['’]/g, '')
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/_+/g, '_')
            .replace(/^_|_$/g, '');
    }

    /**
     * Garantit un nom unique dans le formulaire en ajoutant un suffixe si nécessaire.
     * @param {string} baseName
     * @param {Set<string>} usedNames
     * @returns {string}
     */
    getUniqueFieldName(baseName, usedNames) {
        let candidate = baseName;
        let suffix = 2;

        while (usedNames.has(candidate)) {
            candidate = `${baseName}_${suffix}`;
            suffix += 1;
        }

        usedNames.add(candidate);
        return candidate;
    }

    /**
     * Produit une description lisible d'un champ sans nom technique.
     * @param {Element} field
     * @returns {string}
     */
    describeMissingFieldName(field) {
        if (this.isHiddenField(field)) return 'Champ caché sans nom technique';

        const label = this.getFieldLabel(field);
        if (label) return `Champ "${label}" sans nom technique`;

        const type = field instanceof HTMLInputElement ? `input ${field.type}` : field.tagName.toLowerCase();
        return `Champ ${type} sans libellé ni nom technique`;
    }

    /**
     * Actualise l'URL de la page dans le champ caché prévu pour l'envoi.
     * @param {HTMLFormElement} form
     * @returns {void}
     */
    syncCurrentPageUrl(form) {
        const pageUrlField = form.querySelector('input[data-current-page-url]');
        if (!(pageUrlField instanceof HTMLInputElement)) return;

        pageUrlField.value = form.ownerDocument.defaultView?.location.href ?? '';
    }

    /**
     * Choisit une autre formulation parmi les messages d’aide du champ invalide.
     * @param {Event} event
     * @returns {void}
     */
    rotateValidationHint(event) {
        if (!(event.target instanceof Element)) return;

        const field = event.target.closest('.form-control');
        if (!field) return;

        const options = [...field.querySelectorAll('[data-hint-option]')];
        const alternatives = options.filter((option) => option.hidden && option.textContent.trim());
        if (!alternatives.length) return;

        const selected = alternatives[Math.floor(Math.random() * alternatives.length)];
        options.forEach((option) => { option.hidden = option !== selected; });
    }

    /**
     * Soumet le formulaire via fetch (AJAX) vers l'API Web3Forms.
     * Délègue la validation des champs à l'HTML5 via `checkValidity()`.
     * À lier via `x-on:submit="handleSubmit"` sur l'élément `<form>`.
     * @param {Event} event
     * @returns {Promise<void>}
     */
    async handleSubmit(event) {
        event.preventDefault();

        const form = event.currentTarget;
        if (!(form instanceof HTMLFormElement)) return;

        this.submitError = '';
        this.success = false;

        if (this.keyMissing) return;
        this.syncRequiredFields(form);
        if (!this.syncFieldNames(form)) return;
        if (!form.checkValidity()) return;

        this.syncCurrentPageUrl(form);
        const formData = new FormData(form);
        formData.set('access_key', this.accessKey);
        this.loading = true;

        try {
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (response.ok) {
                this.success = true;
                setTimeout(() => {
                    form.reset();
                    this.syncRequiredFields(form);
                    this.success = false;
                }, Web3Form.SUCCESS_DISPLAY_DURATION);
            } else {
                this.submitError = WEB3FORM_ERRORS.SUBMIT_ERROR;
                console.error('Web3Forms — erreur de soumission :', data.message);
            }
        } catch (error) {
            this.submitError = WEB3FORM_ERRORS.SUBMIT_ERROR;
            console.error('Web3Forms — erreur réseau :', error);
        } finally {
            this.loading = false;
        }
    }
}
