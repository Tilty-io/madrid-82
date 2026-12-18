/**
 * Codes d'erreur du composant TiltyForm.
 * Pour la signification de chaque code, consulter `_docs/codes-erreur.md`.
 * @enum {string}
 */
const TILTY_FORM_ERRORS = {
    MISSING_KEY:  'ERR-xTF01',
    SUBMIT_ERROR: 'ERR-xTF02',
    MISSING_FIELD_NAMES: 'ERR-xTF03',
};

/**
 * Providers de soumission disponibles pour les formulaires de contact.
 * @enum {string}
 */
const FORMS_PROVIDERS = {
    TILTY:     'tilty',
    WEB3FORMS: 'web3forms',
};

/**
 * Provider utilisé quand aucune configuration explicite n'est fournie.
 * @type {string}
 */
const DEFAULT_FORMS_PROVIDER = FORMS_PROVIDERS.TILTY;

/**
 * Endpoint Tilty Forms utilisé quand aucun endpoint n'est fourni par l'environnement.
 * @type {string}
 */
const DEFAULT_TILTY_FORMS_ENDPOINT = 'https://services1.tilty.io/artigues/forms/submit';

/**
 * Endpoint Web3Forms utilisé quand aucun endpoint n'est fourni par l'environnement.
 * @type {string}
 */
const DEFAULT_WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

/**
 * Nettoie une valeur d'environnement Vite.
 * @param {unknown} value Valeur brute.
 * @returns {string} Valeur trimée.
 */
function cleanEnvValue(value) {
    return typeof value === 'string' ? value.trim() : '';
}

/**
 * Normalise le provider de formulaire demandé.
 * @param {unknown} provider Provider brut.
 * @returns {string} Provider reconnu.
 */
function normalizeFormsProvider(provider) {
    const normalized = cleanEnvValue(provider).toLowerCase();

    if (normalized === FORMS_PROVIDERS.WEB3FORMS || normalized === 'web3') {
        return FORMS_PROVIDERS.WEB3FORMS;
    }

    return DEFAULT_FORMS_PROVIDER;
}

/**
 * Retourne la configuration du service de formulaire actif.
 * @param {string} provider Provider normalisé.
 * @param {boolean} allowGenericFallback Autorise les variables génériques `VITE_FORMS_*`.
 * @returns {{accessKey: string, endpoint: string, keyEnvName: string, name: string}} Configuration publique.
 */
function formsServiceConfig(provider, allowGenericFallback = true) {
    if (provider === FORMS_PROVIDERS.WEB3FORMS) {
        return {
            accessKey:  cleanEnvValue(import.meta.env.VITE_WEB3FORMS_ACCESS_KEY) || (allowGenericFallback ? cleanEnvValue(import.meta.env.VITE_FORMS_ACCESS_KEY) : ''),
            endpoint:   cleanEnvValue(import.meta.env.VITE_WEB3FORMS_ENDPOINT) || (allowGenericFallback ? cleanEnvValue(import.meta.env.VITE_FORMS_ENDPOINT) : '') || DEFAULT_WEB3FORMS_ENDPOINT,
            keyEnvName: 'VITE_WEB3FORMS_ACCESS_KEY',
            name:       'Web3Forms',
        };
    }

    return {
        accessKey:  cleanEnvValue(import.meta.env.VITE_TILTY_FORMS_ACCESS_KEY) || (allowGenericFallback ? cleanEnvValue(import.meta.env.VITE_FORMS_ACCESS_KEY) : ''),
        endpoint:   cleanEnvValue(import.meta.env.VITE_TILTY_FORMS_ENDPOINT) || (allowGenericFallback ? cleanEnvValue(import.meta.env.VITE_FORMS_ENDPOINT) : '') || DEFAULT_TILTY_FORMS_ENDPOINT,
        keyEnvName: 'VITE_TILTY_FORMS_ACCESS_KEY',
        name:       'Tilty Forms',
    };
}

/**
 * Composant Alpine.js pour les formulaires de contact.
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
 * Alpine.data('tiltyForms', () => new TiltyForm());
 *
 * @example
 * <!-- HTML -->
 * <form x-data="tiltyForms" x-on:submit="handleSubmit">
 *     <input type="hidden" name="access_key" x-bind:value="accessKey">
 * </form>
 */
export class TiltyForm {
    constructor() {
        /**
         * Provider de soumission actif.
         * @type {string}
         */
        this.provider = normalizeFormsProvider(import.meta.env.VITE_FORMS_PROVIDER);

        /**
         * Configuration publique du service de soumission actif.
         * @type {{accessKey: string, endpoint: string, keyEnvName: string, name: string}}
         */
        this.service = formsServiceConfig(this.provider);

        /**
         * Nom lisible du service de soumission actif.
         * @type {string}
         */
        this.serviceName = this.service.name;

        /**
         * Clé d'accès du service actif, lue depuis les variables d'environnement Vite.
         * @type {string}
         */
        this.accessKey = this.service.accessKey;

        /**
         * Endpoint du service actif utilisé pour les soumissions AJAX.
         * @type {string}
         */
        this.endpoint = this.service.endpoint;

        /**
         * Indique si la clé d'accès du service actif est absente.
         * @type {boolean}
         */
        this.keyMissing = !this.accessKey;

        /**
         * Code d'erreur affiché si la clé est absente.
         * @type {string}
         */
        this.keyErrorCode = this.keyMissing ? TILTY_FORM_ERRORS.MISSING_KEY : '';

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
            this.applyFormConfig(this.$el);
            if (this.endpoint) {
                this.$el.setAttribute('action', this.endpoint);
            }
            this.syncRequiredFields(this.$el);
            this.syncFieldNames(this.$el);
        }

        if (this.keyMissing) {
            console.warn(`La clé ${this.serviceName} est absente. Ajoutez \`${this.service.keyEnvName}\` ou \`VITE_FORMS_ACCESS_KEY\` dans un fichier .env.local.`);
        }
    }

    /**
     * Applique les surcharges déclarées directement sur un formulaire.
     * @param {HTMLFormElement} form Formulaire à configurer.
     * @returns {void}
     */
    applyFormConfig(form) {
        const requestedProvider = cleanEnvValue(form.dataset.formsProvider);
        const provider = normalizeFormsProvider(requestedProvider || this.provider);
        const hasProviderOverride = Boolean(requestedProvider);
        const allowGenericFallback = !hasProviderOverride || provider === normalizeFormsProvider(import.meta.env.VITE_FORMS_PROVIDER);
        const service = formsServiceConfig(provider, allowGenericFallback);
        const endpoint = cleanEnvValue(form.dataset.formsEndpoint);
        const accessKey = cleanEnvValue(form.dataset.formsAccessKey);

        this.provider = provider;
        this.service = service;
        this.serviceName = service.name;
        this.endpoint = endpoint || service.endpoint;
        this.accessKey = accessKey || service.accessKey;
        this.keyMissing = !this.accessKey;
        this.keyErrorCode = this.keyMissing ? TILTY_FORM_ERRORS.MISSING_KEY : '';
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

        this.configurationErrorCode = TILTY_FORM_ERRORS.MISSING_FIELD_NAMES;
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
     * Soumet le formulaire via fetch (AJAX) vers le service configuré.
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
        this.loading = true;

        try {
            const response = await fetch(this.endpoint || form.action, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                },
                body: formData,
            });

            const data = await response.json();

            if (response.ok && data?.success !== false) {
                this.success = true;
                setTimeout(() => {
                    form.reset();
                    this.syncRequiredFields(form);
                    this.success = false;
                }, TiltyForm.SUCCESS_DISPLAY_DURATION);
            } else {
                this.submitError = TILTY_FORM_ERRORS.SUBMIT_ERROR;
                console.error(`${this.serviceName} — erreur de soumission :`, data?.message ?? response.status);
            }
        } catch (error) {
            this.submitError = TILTY_FORM_ERRORS.SUBMIT_ERROR;
            console.error(`${this.serviceName} — erreur réseau :`, error);
        } finally {
            this.loading = false;
        }
    }
}
