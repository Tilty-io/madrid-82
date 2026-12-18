/**
 * Anime les requêtes éditoriales d'une fenêtre IA synchronisée avec un headline.
 */
export class HeadlineMcp {
    constructor() {
        /** @type {{ word: string, prompt: string }[]} */
        this.slides = [];

        /** @type {number} */
        this.activeSlideIndex = 0;

        /** @type {string} */
        this.activeTitle = 'du contenu';

        /** @type {string} */
        this.previousTitle = '';

        /** @type {string} */
        this.typedPrompt = '';

        /** @type {boolean} */
        this.isPromptExiting = false;

        /** @type {boolean} */
        this.isTitleAnimating = false;

        /** @type {boolean} */
        this.isTitleResetting = false;

        /** @type {number} */
        this.typingDelay = 55;

        /** @type {number} */
        this.pauseAfterPrompt = 800;

        /** @type {number} */
        this.initialDelay = 450;

        /** @type {number|null} */
        this._timer = null;

        /** @type {number|null} */
        this._titleFrame = null;

        /** @type {MediaQueryList|null} */
        this._reducedMotion = null;

        /** @type {(() => void)|null} */
        this._onReducedMotionChange = null;
    }

    /**
     * Initialise le cycle et tient compte de la préférence de mouvement réduit.
     * @this {HeadlineMcp & { $el: HTMLElement }}
     * @returns {void}
     */
    init() {
        this._removeReducedMotionListener();
        this._reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        this._onReducedMotionChange = () => this.reset();
        this._reducedMotion.addEventListener('change', this._onReducedMotionChange);
        this.reset();
    }

    /**
     * Lit les slides rendues par Tilty dans la racine du composant.
     * @this {HeadlineMcp & { $el: HTMLElement }}
     * @returns {void}
     */
    _readSlides() {
        this.slides = Array.from(this.$el.querySelectorAll('[data-headline-mcp-slide]'))
            .map((element) => ({
                word: element.dataset.word?.trim() ?? '',
                prompt: element.dataset.prompt?.trim() ?? '',
            }))
            .filter((slide) => slide.prompt !== '');

        this.activeSlideIndex = 0;
        this.activeTitle = this.slides[0]?.word ?? '';
        this.previousTitle = '';
        this.typedPrompt = '';
        this.isPromptExiting = false;
        this.isTitleAnimating = false;
        this.isTitleResetting = false;
    }

    /**
     * Retourne la requête actuellement animée.
     * @returns {{ word: string, prompt: string }|undefined}
     */
    _activeSlide() {
        return this.slides[this.activeSlideIndex];
    }

    /**
     * Écrit progressivement la requête active.
     * @returns {void}
     */
    _typeCharacter() {
        const activeSlide = this._activeSlide();
        if (!activeSlide) return;

        if (this.typedPrompt.length < activeSlide.prompt.length) {
            this.typedPrompt = activeSlide.prompt.slice(0, this.typedPrompt.length + 1);
            this._schedule(this.typingDelay, () => this._typeCharacter());
            return;
        }

        if (this.slides.length > 1) {
            this._schedule(this.pauseAfterPrompt, () => {
                this._activateSlide((this.activeSlideIndex + 1) % this.slides.length);
            });
        }
    }

    /**
     * Démarre la requête suivante après la sortie complète du texte et du curseur.
     * @param {AnimationEvent} event
     * @returns {void}
     */
    completePromptExit(event) {
        if (event.animationName !== 'headline-mcp-word-out' || !this.isPromptExiting) return;

        this.typedPrompt = '';
        this.isPromptExiting = false;
        this._typeCharacter();
    }

    /**
     * Lance ensemble la transition du titre et la sortie de la requête.
     * @param {number} index
     * @returns {void}
     */
    _activateSlide(index) {
        const nextSlide = this.slides[index];
        if (!nextSlide) return;

        this.activeSlideIndex = index;
        this._cancelTitleTransition();
        this.isTitleAnimating = false;
        this.isTitleResetting = false;

        if (nextSlide.word === this.activeTitle) {
            this.previousTitle = '';
            this.isPromptExiting = true;
            return;
        }

        this.previousTitle = this.activeTitle;
        this.activeTitle = nextSlide.word;
        this.isTitleResetting = true;

        this._titleFrame = requestAnimationFrame(() => {
            this._titleFrame = requestAnimationFrame(() => {
                this.isTitleResetting = false;
                this.isTitleAnimating = true;
                this.isPromptExiting = true;
                this._titleFrame = null;
            });
        });
    }

    /**
     * Termine la transition du titre après la sortie de l'ancien mot.
     * @param {AnimationEvent} event
     * @param {string} animationName
     * @returns {void}
     */
    completeTitleTransition(event, animationName) {
        if (event.animationName !== animationName) return;

        this.isTitleAnimating = false;
        this.previousTitle = '';
    }

    /**
     * Programme l'étape suivante du cycle.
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
     * Annule l'étape différée active.
     * @returns {void}
     */
    _clearTimer() {
        if (this._timer === null) return;

        window.clearTimeout(this._timer);
        this._timer = null;
    }

    /**
     * Annule la préparation de la transition du titre.
     * @returns {void}
     */
    _cancelTitleTransition() {
        if (this._titleFrame === null) return;

        cancelAnimationFrame(this._titleFrame);
        this._titleFrame = null;
    }

    /**
     * Retire l'écouteur de préférence de mouvement s'il existe.
     * @returns {void}
     */
    _removeReducedMotionListener() {
        if (this._reducedMotion && this._onReducedMotionChange) {
            this._reducedMotion.removeEventListener('change', this._onReducedMotionChange);
        }

        this._reducedMotion = null;
        this._onReducedMotionChange = null;
    }

    /**
     * Relit les données Tilty et redémarre le cycle sans dupliquer les minuteurs.
     * @returns {void}
     */
    reset() {
        this._clearTimer();
        this._cancelTitleTransition();
        this._readSlides();

        const activeSlide = this._activeSlide();
        if (!activeSlide) return;

        if (this._reducedMotion?.matches) {
            this.typedPrompt = activeSlide.prompt;
            return;
        }

        this._schedule(this.initialDelay, () => this._typeCharacter());
    }

    /**
     * Nettoie les ressources du composant.
     * @returns {void}
     */
    destroy() {
        this._clearTimer();
        this._cancelTitleTransition();
        this._removeReducedMotionListener();
        this.isPromptExiting = false;
    }
}
