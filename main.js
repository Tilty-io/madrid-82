import Alpine from "alpinejs";
import { LightBox } from "@comp/light-box/LightBox.js";
import { Web3Form } from "@comp/web3-form/Web3Form.js";
import { Share } from "@comp/share/Share.js";
import { SwiperCarousel } from "@comp/swiper/SwiperCarousel.js";
import { Ticker } from "@comp/ticker/Ticker.js";
import { Counter } from "@comp/counter/Counter.js";
import { ConditionalSwiperCarousel } from "@comp/swiper/ConditionalSwiperCarousel.js";
import { SwiperVideoCarousel } from "@comp/swiper/SwiperVideoCarousel.js";
import { SwiperThumbnails } from "@comp/swiper/SwiperThumbnails.js";
import { HeroHeadingSwiper } from "@comp/swiper/HeroHeadingSwiper.js";
import { VideoTextSlider } from "@comp/swiper/VideoTextSlider.js";
import { NavScrolled } from "@comp/nav-scrolled/NavScrolled.js";
import { SiteSearch } from "@comp/site-search/SiteSearch.js";
import { MegaMenu } from "@comp/mega-menu/MegaMenu.js";
import { SideBar } from "@comp/side-bar/SideBar.js";
import { StyleGuidePreview } from "@comp/style-guide/StyleGuidePreview.js";
import { AccordionSingleToggle } from "@comp/accordions/AccordionSingleToggle.js";
import { StickyStats } from "@comp/sticky-stats/StickyStats.js";
import { StickyKeysMedias } from "@comp/sticky-keys-medias/StickyKeysMedias.js";
import { ScrollManager } from "@comp/scroll/ScrollManager.js";
import { ParallaxManager } from "@comp/scroll/ParallaxManager.js";
import { RevealManager } from "@comp/scroll/RevealManager.js";
import { InteractiveMap } from "@comp/map/InteractiveMap.js";
import { ProjectMap } from "@comp/map/ProjectMap.js";
import { PageTransitionManager } from "@comp/page-transition/PageTransitionManager.js";
import { PageCurtain } from "@comp/page-transition/PageCurtain.js";
import { ColorTheme } from "@comp/color-theme/ColorTheme.js";
import { HeadlineTypewriter } from "@comp/headline-typewriter/HeadlineTypewriter.js";
import { HeadlineMcp } from "@comp/headline-mcp/HeadlineMcp.js";
import { FooterReveal } from "@comp/footer-reveal/FooterReveal.js";
import { LogoRotation } from "@comp/logo-rotation/LogoRotation.js";
import { BackgroundVideo } from "@comp/background-video/BackgroundVideo.js";
import { Magnetic } from "@anim/magnetic/Magnetic.js";
import { ProjectTileReveal } from "@comp/project-tile/ProjectTileReveal.js";
import $ from "cash-dom";

window.$ = $;
window.cash = $;

document.addEventListener('alpine:init', () => {
    const globalLightbox = new LightBox('.lightbox, .glightbox');
    Alpine.store('lightbox', globalLightbox);

    Alpine.data('web3Forms', () => new Web3Form());
    Alpine.data('colorTheme', () => new ColorTheme());
    Alpine.data('headlineTypewriter', () => new HeadlineTypewriter());
    Alpine.data('headlineMcp', () => new HeadlineMcp());
    Alpine.data('footerReveal', () => new FooterReveal());
    Alpine.data('logoRotation', () => new LogoRotation());
    Alpine.data('backgroundVideo', () => new BackgroundVideo());
    Alpine.data('pageCurtain', () => new PageCurtain());
    Alpine.data('share', () => new Share());
    Alpine.data('swiper', (args) => new SwiperCarousel(args));
    Alpine.data('ticker', (args) => new Ticker(args));
    Alpine.data('counter', (args) => new Counter(args));
    Alpine.data('conditionalSwiper', (args, minimumSlides = 5) => new ConditionalSwiperCarousel(args, minimumSlides));
    Alpine.data('swiperVideo', (args) => new SwiperVideoCarousel(args));
    Alpine.data('swiperThumbnails', (args) => new SwiperThumbnails(args));
    Alpine.data('heroHeadingSwiper', (args) => new HeroHeadingSwiper(args));
    Alpine.data('videoTextSlider', (args) => new VideoTextSlider(args));
    Alpine.data('navScrolled', () => new NavScrolled());
    Alpine.data('siteSearch', () => new SiteSearch());
    Alpine.data('megaMenu', () => new MegaMenu());
    Alpine.data('sideBar', () => new SideBar());
    Alpine.data('styleGuidePreview', () => new StyleGuidePreview());
    Alpine.data('accordionSingleToggle', (initialOpen = null) => new AccordionSingleToggle(initialOpen));
    Alpine.data('stickyStats', (options) => new StickyStats(options));
    Alpine.data('stickyKeysMedias', (options) => new StickyKeysMedias(options));
    Alpine.data('interactiveMap', () => new InteractiveMap());
    Alpine.data('projectMap', () => new ProjectMap());
    Alpine.data('magnetic', (options) => new Magnetic(options));
    Alpine.data('projectTileReveal', () => new ProjectTileReveal());

    if (import.meta.env.VITE_SMOOTH_SCROLL === 'true') {
        const scrollManager = new ScrollManager();
        scrollManager.init();
        Alpine.store('scroll', scrollManager);
    }
});

globalThis.Alpine = Alpine;
window.Alpine = Alpine;

/**
 * Charge les outils réservés à la démo du thème avant de démarrer Alpine.
 * @returns {Promise<void>}
 */
async function startAlpine() {
    if (document.querySelector('[x-data="themePreview"]')) {
        const { ThemePreview } = await import('@comp/theme-preview/ThemePreview.js');
        document.addEventListener('alpine:init', () => {
            Alpine.data('themePreview', () => new ThemePreview());
        }, { once: true });
    }

    Alpine.start();
}

startAlpine();

/**
 * Retourne les headlines animés présents dans une racine Tilty rafraîchie.
 * @param {Element} root
 * @returns {HTMLElement[]}
 */
function headlineTypewritersIn(root) {
    const selector = '.headline-typewriter[x-data="headlineTypewriter"]';
    const headlineTypewriters = root.matches(selector) ? [root] : [];

    return headlineTypewriters.concat(Array.from(root.querySelectorAll(selector)));
}

/**
 * Initialise, puis réinitialise les headlines animés de la racine Tilty reçue.
 * @param {Element} root
 * @returns {void}
 */
function resetHeadlineTypewriters(root) {
    for (const element of headlineTypewritersIn(root)) {
        Alpine.initTree(element);

        const component = Alpine.$data(element);
        if (typeof component.reset === 'function') component.reset();
    }
}

/**
 * Retourne les headlines MCP présents dans une racine Tilty rafraîchie.
 * @param {Element} root
 * @returns {HTMLElement[]}
 */
function headlineMcpsIn(root) {
    const selector = '.headline-mcp[x-data="headlineMcp"]';
    const headlineMcps = root.matches(selector) ? [root] : [];

    return headlineMcps.concat(Array.from(root.querySelectorAll(selector)));
}

/**
 * Initialise, puis réinitialise les headlines MCP de la racine Tilty reçue.
 * @param {Element} root
 * @returns {void}
 */
function resetHeadlineMcps(root) {
    for (const element of headlineMcpsIn(root)) {
        Alpine.initTree(element);

        const component = Alpine.$data(element);
        if (typeof component.reset === 'function') component.reset();
    }
}

/**
 * Réinitialise les headlines après le remplacement partiel effectué en mode Édition Tilty.
 * @param {Event} event
 * @returns {void}
 */
function handleTiltyRefresh(event) {
    const target = /** @type {CustomEvent} */ (event).detail?.target;
    if (!(target instanceof Element)) return;

    resetHeadlineTypewriters(target);
    resetHeadlineMcps(target);

    const headlineTypewriter = target.closest('.headline-typewriter');
    if (headlineTypewriter && headlineTypewriter !== target) {
        resetHeadlineTypewriters(headlineTypewriter);
    }

    const headlineMcp = target.closest('.headline-mcp');
    if (headlineMcp && headlineMcp !== target) {
        resetHeadlineMcps(headlineMcp);
    }
}

document.addEventListener('ty-wy:refresh', handleTiltyRefresh);

if (!document.querySelector('[data-page-curtain]')) {
    new PageTransitionManager('star-wars-w2e').init();
}

const isTiltyCms = window.tyHtmlContext === 'cms';

if (import.meta.env.VITE_PARALLAX === 'true' && !isTiltyCms) {
    new ParallaxManager().init();
}

const aosEnabled = import.meta.env.VITE_AOS === 'true' && !isTiltyCms;
new RevealManager().init(aosEnabled);
