import { animate, mix, motionValue } from 'motion';

export class ProjectTileReveal {
    progress = 0;
    coverScale = 1;
    detailHeight = 0;
    coverColor = '';

    constructor() {
        Object.defineProperty(this, 'reveal', {
            value: motionValue(0),
            writable: true,
        });
    }

    init() {
        const colors = getComputedStyle(this.$root);
        this.coverColor = colors.getPropertyValue('--color-brand-yellow').trim();
        const blend = mix(this.coverColor, colors.getPropertyValue('--color-neutral-900').trim());
        this.reveal.on('change', (value) => {
            this.progress = value;
            this.coverColor = blend(value);
        });
    }

    setOpen(open) {
        const dotWidth = this.$refs.dot.getBoundingClientRect().width;
        this.coverScale = Math.hypot(this.$root.clientWidth, this.$root.clientHeight) * 2 / dotWidth;
        this.detailHeight = this.$refs.detail.scrollHeight;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            this.reveal.jump(Number(open));
            return;
        }
        animate(this.reveal, Number(open), open
            ? { duration: 0.85, ease: [0.7, 0, 0.65, 1] }
            : { type: 'spring', stiffness: 500, damping: 60, mass: 1 });
    }

    enter(event) {
        if (event.pointerType === 'mouse') this.setOpen(true);
    }

    leave(event) {
        if (event.pointerType === 'mouse' && !this.$root.matches(':focus-visible')) this.setOpen(false);
    }

    destroy() {
        this.reveal.destroy();
    }
}
