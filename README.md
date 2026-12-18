# WIP !!!






# Template Tilty — HTML Brut

Un template moderne pour créer des sites web statiques en **HTML brut** — sans React, sans Vue, sans framework JS lourd. Juste du HTML, Alpine.js, Tailwind CSS, DaisyUI, SCSS et Vite. Simple, rapide et efficace.

## 🎯 Philosophie

Ce repo est un **template à copier et modifier** pour créer un projet Tilty spécifique. Après l'avoir cloné :

1. **Adaptez-le** à votre besoin (ajoutez vos organisms, vos composants, vos pages)
2. **Générez vos pages** avec un agent IA (très facile à partir de ce template)
3. **Faites le ménage** — ne conservez que ce qui est réellement utilisé dans votre projet

> ⚠️ **Conseil** : Ce template inclut des pages `demos/demo-*.html`, ainsi que des pages `test-*.html`. Supprimez les pages inutiles une fois votre projet créé. Voir `.tiltyignore` pour les exclusions Tilty.

## Stack technique

| Outil | Rôle |
|---|---|
| [Vite](https://vitejs.dev/) | Build, serveur dev, HMR |
| [Alpine.js](https://alpinejs.dev/) | Réactivité JS légère |
| [Tailwind CSS v4](https://tailwindcss.com/) | Framework CSS utilitaire |
| [DaisyUI v5](https://daisyui.com/) | Composants sémantiques (sur Tailwind) |
| [SCSS / Sass](https://sass-lang.com/) | Styles par composant, auto-importés |
| [Lenis](https://lenis.darkroom.engineering/) | Scroll fluide (optionnel) |
| [Swiper](https://swiperjs.com/) | Carrousel / diaporama |
| [GLightbox](https://biati-digital.github.io/glightbox/) | Lightbox plein écran |
| [Web3Forms](https://web3forms.com/) | Formulaires (soumission AJAX) |
| [cash-dom](https://github.com/fabiospampinato/cash) | Utilitaires DOM légers |
| [Lucide](https://lucide.dev/) | Icônes SVG (~1 952 icônes) |
| [vite-plugin-html-include](https://github.com/Tilty-io/vite-plugin-html-include) | Includes HTML, slots, props |

## ✨ Fonctionnalités

- Développement ultra-rapide avec Vite et HMR
- SCSS natif avec auto-import des composants
- Système de composants HTML réutilisables (includes, slots, props)
- Multi-page (pages racine et fichiers `demos/demo-*.html` détectés automatiquement)
- Couleurs sémantiques via DaisyUI (jamais de classes Tailwind brutes)
- Typographie unifiée (`.h1`, `.h2`, `.p`, `.lead`, `.caption`, `.quote`…)
- Scroll fluide optionnel avec Lenis
- Animations parallaxe et scroll-reveal (optionnelles)
- Analytics + consentement cookies (Matomo + CookieConsent, optionnel)
- [Galerie d'icônes interactive](demos/demo-icon.html) (auto-générée)
- [Aperçu interactif du thème DaisyUI](demos/demo-theme.html) : arrondis, dimensions, relief et texture

## 🚀 Installation

```bash
# Cloner le template
git clone [REPO_URL]

# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev
```

## Scripts disponibles

- `npm run dev` — Démarre le serveur de développement
- `npm run build` — Crée un build de production
- `npm run watch:build` — Build en mode watch

## 📁 Structure du projet

```
├── src/
│   ├── components/          # Composants Alpine.js (classes ES6) + partials HTML
│   │   ├── icon.html        # Composant SVG générique
│   │   ├── light-box/       # Lightbox (GLightbox) — store Alpine `lightbox`
│   │   ├── nav-scrolled/    # Navbar transparente au scroll — Alpine `navScrolled`
│   │   ├── scroll/          # ScrollManager, ParallaxManager, RevealManager
│   │   ├── share/           # Bouton partage natif (Web Share API) — Alpine `share`
│   │   ├── swiper/          # Carrousel / diaporama — Alpine `swiper`, `swiperVideo`
│   │   └── web3-form/       # Formulaire de contact — Alpine `web3Forms`
│   │
│   ├── layout/              # Layouts et structure
│   │   ├── common.html      # Layout principal (html, head, body, nav, footer…)
│   │   ├── analytics-rgpd.html  # Bloc Matomo + CookieConsent
│   │   ├── footer.html      # Pied de page
│   │   ├── nav.html         # Navigation
│   │   └── raw-layout.html  # Layout minimal (sans nav/footer)
│   │
│   ├── atoms/               # Éléments unitaires avec leurs partials _all.html
│   │   └── icons/           # Icônes SVG organisées par famille
│   │       ├── lucide/      # Sous-ensemble curatif des icônes Lucide utilisées
│   │       ├── lucide-thin/ # Variante fine de Lucide
│   │       ├── mdi/         # Material Design Icons (usage exceptionnel)
│   │       └── phosphor/    # Phosphor Icons (usage exceptionnel)
│   ├── molecules/           # Assemblages simples avec leurs partials _all.html
│   ├── organisms/           # Sections complètes avec leurs partials _all.html
│   ├── animations/          # Sources des animations
│   └── styles/              # Styles globaux et fondations visuelles
│       ├── main.scss        # Point d'entrée SCSS
│       ├── typography.css   # Classes typographiques (.h1, .h2, .p, .lead, .caption…)
│       ├── figma-colors.css # Palettes Figma et modes de couleur Tailwind
│       ├── custom-daisy-ui-theme.css  # Thème DaisyUI customisé
│       └── fonts/           # Fichiers de polices locales + déclarations @font-face
│
├── demos/                   # Pages demo-*.html publiées à la racine de dist/
│
├── public/                  # Assets statiques (copiés dans dist/)
│   ├── images/
│   ├── js/
│   │   └── cookieconsent-config.js
│   └── .tiltyignore         # Exclusions sync Tilty (demo et test)
│
├── _docs/                   # Documentation du projet
│   ├── _checklist.md        # Checklist de mise en service
│   ├── animations-scroll.md
│   ├── codes-erreur.md
│   ├── couleurs.md
│   ├── theme-daisyui.md
│   ├── formulaires.md
│   ├── lightbox.md
│   ├── nav-fixe-et-hero.md
│   ├── partage-natif.md
│   ├── statistiques-et-cookie-consent.md
│   └── swiper.md
│
├── vite/                    # Config et plugins Vite personnalisés
│   ├── getHtmlEntryPoints.ts    # Auto-détecte toutes les pages HTML
│   ├── viteAutoImportScss.ts    # Auto-import des fichiers SCSS des composants
│   ├── iconsGalleryPlugin.ts    # Génère src/atoms/icons/_all.html
│   └── stripDevComments.ts      # Supprime les commentaires <!--- --> en prod
│
├── main.js                  # Point d'entrée — Alpine.js init + enregistrement composants
├── vite.config.js
└── dist/                    # Output du build de production
```

## 🔗 Alias Vite

| Alias | Chemin |
|---|---|
| `@comp` | `src/components/` |
| `@layout` | `src/layout/` |
| `@icons` | `src/atoms/icons/` |
| `@style` | `src/styles/` |
| `@at` | `src/atoms/` |
| `@mol` | `src/molecules/` |
| `@org` | `src/organisms/` |
| `@anim` | `src/animations/` |

## 📄 Layout principal

`src/layout/common.html` définit la structure globale (html, head, body, nav, footer). Toutes les pages l'étendent via `<include>` :

```html
<include file="@layout/common.html" $title="Accueil">
  <p>Contenu de la page…</p>
</include>
```

## 🧩 Utiliser les composants

Le projet utilise `vite-plugin-html-include` pour les includes HTML avec slots et props :

```html
<!-- Composant icône -->
<include file="@comp/icon.html" $icon="lucide/heart.svg" $size="24" $color="currentColor" />
```

Voir la [documentation officielle](https://github.com/Tilty-io/vite-plugin-html-include).

## ⚙️ Composants Alpine.js

Les composants Alpine.js sont des classes ES6 enregistrées dans `main.js` :

| `x-data` / store | Fichier | Description |
|---|---|---|
| `web3Forms` | `src/components/web3-form/Web3Form.js` | Formulaire (soumission via Web3Forms) |
| `swiper` | `src/components/swiper/SwiperCarousel.js` | Carrousel d'images (Swiper) |
| `swiperVideo` | `src/components/swiper/SwiperVideoCarousel.js` | Carrousel vidéos (Swiper) |
| `share` | `src/components/share/Share.js` | Bouton partage natif (Web Share API) |
| `navScrolled` | `src/components/nav-scrolled/NavScrolled.js` | Navbar transparente au scroll |
| *(store)* `lightbox` | `src/components/light-box/LightBox.js` | Lightbox plein écran (classe `.lightbox`) |
| *(store)* `scroll` | `src/components/scroll/ScrollManager.js` | Instance Lenis pour scroll fluide |

## 🎨 Styles

Les fichiers SCSS des animations réutilisables, composants et layouts sont auto-importés par le plugin `viteAutoImportScss` dans :
- `src/styles/animations-all.scss`
- `src/styles/components-all.scss`
- `src/styles/layout-all.scss`

**Règle d'or** : toute intervention UI/UX utilise obligatoirement la skill `.codex/skills/starter-zero-style-compliance/`. Les styles utilisent les tokens Figma Tailwind (`primary-*`, `neutral-*`, `level-*`) et les composants DaisyUI existants conservent leurs couleurs sémantiques. Ne jamais inventer une couleur, utiliser une palette Tailwind native ou écrire une valeur brute hors des fichiers de tokens. Voir `_docs/couleurs.md`.

Classe typographiques (`.h1`, `.h2`, `.p`, `.lead`, `.caption`, `.quote`…) : voir `src/styles/typography.css`.

## 🎭 Icônes SVG

Les icônes sont organisées par famille dans `src/atoms/icons/`. **Lucide** est la bibliothèque principale.

```html
<!-- Include direct -->
<include file="@icons/lucide/heart.svg" />

<!-- Via le composant (recommandé) -->
<include file="@comp/icon.html" $icon="lucide/heart.svg" $size="24" $color="currentColor" />
```

Le catalogue Lucide complet (~1 952 icônes) est dans `node_modules/lucide-static/icons/`. Copiez un fichier vers `src/atoms/icons/lucide/` avant de le référencer.

La **galerie d'icônes** est visible dans `demos/demo-icon.html`. Son catalogue `src/atoms/icons/_all.html` est auto-généré à chaque `npm run dev` et `npm run build`.

## 🔐 Variables d'environnement

Copiez `.env.example` vers `.env` (le script `postinstall` le fait automatiquement) :

| Variable | Description |
|---|---|
| `VITE_WEB3FORMS_KEY` | Clé API Web3Forms (pour le formulaire) |
| `VITE_SMOOTH_SCROLL` | `true` pour activer Lenis |
| `VITE_PARALLAX` | `true` pour activer les parallaxes |
| `VITE_AOS` | `true` pour activer les animations scroll-reveal |

## 🧹 Après la création de votre projet

1. **Supprimez les démos inutiles** : les fichiers `demos/demo-*.html` et `test-*.html`
2. **Nettoyez les composants** : ne gardez que ceux que vous utilisez réellement
3. **Simplifiez les organisms** : adaptez `src/organisms/` à votre besoin
4. **Mettez à jour `.tiltyignore`** si vous avez d'autres fichiers à exclure de Tilty

---

## 📖 Documentation

Voir les fichiers dans `_docs/` pour :
- Formulaires (`formulaires.md`)
- Couleurs et thème (`couleurs.md`)
- Formes et effets du thème ([`theme-daisyui.md`](_docs/theme-daisyui.md))
- Animations scroll (`animations-scroll.md`)
- Partage natif (`partage-natif.md`)
- Carrousels (`swiper.md`)
- Lightbox (`lightbox.md`)
- Analytics & RGPD (`statistiques-et-cookie-consent.md`)
- Checklist de mise en service (`_checklist.md`)

---

**Pour les instructions Copilot et règles de commit** : voir `.github/copilot-instructions.md`
