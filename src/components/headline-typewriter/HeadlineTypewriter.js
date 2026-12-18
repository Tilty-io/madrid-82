/**
 * Réécrit une formulation courte, caractère par caractère, dans un headline.
 */
export class HeadlineTypewriter {
    constructor() {
        /** @type {string[]} */
        this.phrases = ['la main', 'le pouvoir'];

        /** @type {number} */
        this.activePhraseIndex = 0;

        /** @type {string} */
        this.typedText = this.phrases[0];

        /** @type {number} */
        this.typingDelay = 135;

        /** @type {number} */
        this.deletingDelay = 90;

        /** @type {number} */
        this.pauseAfterPhrase = 1350;

        /** @type {number} */
        this.pauseAfterDeletion = 420;

        /** @type {number|null} */
        this._timer = null;

        /** @type {MediaQueryList|null} */
        this._reducedMotion = null;

        /** @type {(() => void)|null} */
        this._onReducedMotionChange = null;

    }

    /**
     * Lit les variantes éditoriales, initialise la boucle et respecte la préférence de mouvement réduit.
     * @this {HeadlineTypewriter & { $el: HTMLElement }}
     * @returns {void}
     */
    init() {
        this._reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        this._onReducedMotionChange = () => this.reset();
        this._reducedMotion.addEventListener('change', this._onReducedMotionChange);

        this.reset();
    }

    /**
     * Lit les deux formulations éditables depuis les attributs de données Tilty.
     * @this {HeadlineTypewriter & { $el: HTMLElement }}
     * @returns {void}
     */
    _readPhrases() {
        const phraseOne = this.$el.dataset.phraseOne?.trim();
        const phraseTwo = this.$el.dataset.phraseTwo?.trim();

        if (phraseOne && phraseTwo) {
            this.phrases = [phraseOne, phraseTwo];
        }

        this.activePhraseIndex = 0;
        this.typedText = this.phrases[0];
    }

    /**
     * Retire le prochain caractère, puis prépare la formulation suivante.
     * @returns {void}
     */
    _deleteCharacter() {
        if (this.typedText.length > 0) {
            this.typedText = this.typedText.slice(0, -1);
            this._schedule(this.deletingDelay, () => this._deleteCharacter());
            return;
        }

        this.activePhraseIndex = (this.activePhraseIndex + 1) % this.phrases.length;
        this._schedule(this.pauseAfterDeletion, () => this._typeCharacter());
    }

    /**
     * Écrit le prochain caractère de la formulation active.
     * @returns {void}
     */
    _typeCharacter() {
        const activePhrase = this.phrases[this.activePhraseIndex];

        if (this.typedText.length < activePhrase.length) {
            this.typedText = activePhrase.slice(0, this.typedText.length + 1);

            this._schedule(this.typingDelay, () => this._typeCharacter());
            return;
        }

        this._schedule(this.pauseAfterPhrase, () => this._deleteCharacter());
    }

    /**
     * Programme la prochaine étape de l’animation.
     * @param {number} delay
     * @param {() => void} callback
     * @returns {void}
     */
    _schedule(delay, callback) {
        this._clearTimer();
        this._timer = window.setTimeout(() => {
            this._timer = null;
            callback();
        }, delay);
    }

    /**
     * Annule l’étape différée active.
     * @returns {void}
     */
    _clearTimer() {
        if (this._timer === null) return;

        window.clearTimeout(this._timer);
        this._timer = null;
    }

    /**
     * Relit les formulations et repart de la première après un rafraîchissement Tilty.
     * @returns {void}
     */
    reset() {
        this._clearTimer();
        this._readPhrases();

        if (!this._reducedMotion?.matches) {
            this._schedule(this.pauseAfterPhrase, () => this._deleteCharacter());
        }
    }

    /**
     * Arrête la boucle et retire l’écouteur de préférence système.
     * @returns {void}
     */
    destroy() {
        this._clearTimer();

        if (this._reducedMotion && this._onReducedMotionChange) {
            this._reducedMotion.removeEventListener('change', this._onReducedMotionChange);
        }
        this._reducedMotion = null;
        this._onReducedMotionChange = null;
    }
}
