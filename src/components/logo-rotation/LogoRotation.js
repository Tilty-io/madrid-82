import { SwiperCarousel } from '../swiper/SwiperCarousel.js';

/**
 * Alimente les défilements verticaux de Pixel Vinaigrette depuis une liste unique.
 */
export class LogoRotation {
    carousels = [];
    delays = [];
    columns = 0;

    init() {
        this.motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        this.onMotionChange = () => this.configure();
        this.onTiltyRefresh = ({ detail }) => {
            const target = detail?.target;
            if (target && (this.$root.contains(target) || target.contains(this.$root))) {
                this.configure(true);
            }
        };
        document.addEventListener('ty-wy:refresh', this.onTiltyRefresh);
        this.motion.addEventListener('change', this.onMotionChange);
        this.resize = new ResizeObserver(() => this.configure());
        this.resize.observe(this.$refs.viewport);
        this.intersection = new IntersectionObserver(([entry]) => {
            this.inView = entry.isIntersecting;
            this.updateTimer();
        });
        this.intersection.observe(this.$refs.viewport);
        this.configure();
    }

    configure(sourceChanged = false) {
        const { viewport, source, tracks } = this.$refs;
        const logos = [...source.children];
        const gridColumns = Number(getComputedStyle(viewport).getPropertyValue('--logo-columns'));
        const columns = !this.motion.matches && gridColumns < logos.length ? gridColumns : 0;
        if (!sourceChanged && columns === this.columns) return;

        this.clearCarousels();
        this.columns = columns;
        tracks.hidden = columns === 0;
        source.classList.toggle('sr-only', columns > 0);

        if (columns) {
            const starts = new Set();
            let start = 0;
            while (starts.size < logos.length) {
                // Reprend par la prochaine entrée libre pour déplacer chaque logo d'une case à l'autre.
                while (starts.has(start)) start = (start + 1) % logos.length;
                starts.add(start);
                start = (start + columns) % logos.length;
            }

            this.carousels = Array.from({ length: columns }, (_, column) => {
                const cell = document.createElement('div');
                cell.className = 'swiper';
                const track = document.createElement('div');
                track.className = 'swiper-wrapper';
                for (const index of starts) {
                    const slide = document.createElement('div');
                    slide.className = 'swiper-slide';
                    const logo = logos[(index + column) % logos.length];
                    slide.append(...Array.from(logo.children, (element) => element.cloneNode(true)));
                    track.append(slide);
                }
                cell.append(track);
                tracks.append(cell);

                const carousel = new SwiperCarousel({
                    direction: 'vertical',
                    loop: true,
                    speed: 2000,
                    allowTouchMove: false,
                    grabCursor: false,
                });
                carousel.$el = cell;
                carousel.init();
                return carousel;
            });
        }
        this.updateTimer();
    }

    updateTimer() {
        clearInterval(this.timer);
        this.delays.forEach(clearTimeout);
        this.delays = [];
        if (!this.columns || !this.inView) return;

        const advance = () => {
            if (this.$refs.viewport.matches(':hover, :focus-within') || this.carousels.some(({ swiper }) => swiper.animating)) return;
            this.delays = this.carousels.map(({ swiper }, index) => setTimeout(() => swiper.slideNext(), index * 100));
        };
        advance();
        this.timer = setInterval(advance, 2800);
    }

    clearCarousels() {
        this.carousels.forEach(carousel => {
            carousel.destroy();
            carousel.swiper.destroy(true, true);
        });
        this.carousels = [];
        this.$refs.tracks?.replaceChildren();
    }

    destroy() {
        clearInterval(this.timer);
        this.delays.forEach(clearTimeout);
        this.resize?.disconnect();
        this.intersection?.disconnect();
        this.motion?.removeEventListener('change', this.onMotionChange);
        document.removeEventListener('ty-wy:refresh', this.onTiltyRefresh);
        this.clearCarousels();
    }
}
