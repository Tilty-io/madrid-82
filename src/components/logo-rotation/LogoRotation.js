/**
 * Fait défiler une liste de logos, une case à la fois, dans la grille responsive.
 */
export class LogoRotation {
    paused = false;
    canRotate = false;

    init() {
        if (window.tyHtmlContext === 'cms') return;

        this.list = this.$refs.list;
        this.logos = [...this.list.children];
        this.motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        this.onMotionChange = () => this.configure();
        this.motion.addEventListener('change', this.onMotionChange);
        this.resize = new ResizeObserver(() => this.configure());
        this.resize.observe(this.list);
        this.intersection = new IntersectionObserver(([entry]) => {
            this.inView = entry.isIntersecting;
            this.updateTimer();
        });
        this.intersection.observe(this.list);
        this.configure();
    }

    configure() {
        const columns = Number(getComputedStyle(this.list).getPropertyValue('--logo-columns'));
        const count = this.motion.matches || columns >= this.logos.length ? 0 : columns;
        if (count === this.count) return;

        this.animations?.forEach(animation => animation.cancel());
        this.logos.forEach(logo => this.place(logo, 0));
        this.count = count;
        this.canRotate = count > 0;
        this.nextLogo = count;
        this.nextColumn = 0;
        this.slots = this.logos.slice(0, count);
        this.slots.forEach((logo, index) => this.place(logo, index + 1));
        this.list.classList.toggle('is-rotating', this.canRotate);
        this.updateTimer();
    }

    place(logo, column) {
        logo.classList.toggle('is-visible', column > 0);
        logo.style.gridColumnStart = column || '';
    }

    advance() {
        const column = this.nextColumn;
        const incoming = this.logos[this.nextLogo];
        this.nextLogo = (this.nextLogo + 1) % this.logos.length;
        this.nextColumn = (column + 1) % this.count;

        // Décale la reprise pour que les logos ne restent pas attachés à la même case.
        if (this.nextLogo === 0) this.nextColumn = (this.nextColumn + 1) % this.count;
        if (this.slots.includes(incoming)) return;

        const outgoing = this.slots[column];
        this.slots[column] = incoming;
        this.place(incoming, column + 1);

        const timing = { duration: 480, easing: 'cubic-bezier(.65, 0, .35, 1)' };
        const leave = outgoing.firstElementChild.animate(
            { transform: ['translateY(0)', 'translateY(-100%)'] },
            timing,
        );
        const enter = incoming.firstElementChild.animate(
            { transform: ['translateY(100%)', 'translateY(0)'] },
            timing,
        );
        leave.onfinish = () => this.place(outgoing, 0);
        this.animations = [leave, enter];
    }

    togglePause() {
        this.paused = !this.paused;
        this.updateTimer();
    }

    updateTimer() {
        clearInterval(this.timer);
        if (this.canRotate && this.inView && !this.paused) {
            this.timer = setInterval(() => this.advance(), 1450);
        }
    }

    destroy() {
        clearInterval(this.timer);
        this.resize?.disconnect();
        this.intersection?.disconnect();
        this.motion?.removeEventListener('change', this.onMotionChange);
        this.animations?.forEach(animation => animation.cancel());
    }
}
