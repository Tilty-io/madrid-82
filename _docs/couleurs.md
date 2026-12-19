# Couleurs — Palette Figma et composants DaisyUI

## 🟢 Mise en service rapide

Toutes les couleurs d’une interface doivent provenir de la palette du projet. Comme pour la typographie, il ne faut jamais inventer une couleur pour un besoin ponctuel ni utiliser une couleur native de Tailwind.

### Choisir une couleur

1. Identifier son rôle : surface, texte, bordure, focus, interaction ou état.
2. Utiliser `level-0` à `level-9`, `primary-1` ou `primary-2` si la couleur doit suivre le mode clair ou sombre.
3. Utiliser une nuance `primary-*` ou `neutral-*` si elle doit rester identique dans les deux modes.
4. Utiliser `text-white` uniquement lorsque le texte doit rester en blanc absolu `#FFFFFF`, indépendamment du thème et de la palette neutre.
5. Sur un élément DaisyUI existant, conserver sa couleur sémantique et sa contrepartie `*-content`.
6. Si aucun token ne convient, demander une décision de design au lieu d’ajouter une couleur locale.

```html
<section class="bg-level-0 text-level-9 border-level-2">
    <p class="text-primary-700">Texte coloré</p>
    <button class="bg-primary-400 text-dark ring-primary-400">Action</button>
</section>
```

### Checklist

- [ ] Le rôle de chaque couleur est identifié.
- [ ] Toutes les couleurs viennent de la palette du projet.
- [ ] Aucune classe Tailwind native telle que `red-*`, `blue-*`, `gray-*`, `white` ou `black` n’est utilisée, hormis `text-white`, token projet réservé au texte blanc absolu.
- [ ] Aucune valeur hexadécimale, fonction de couleur brute ou couleur arbitraire n’est écrite localement.
- [ ] Le rendu reste lisible dans les modes clair et sombre.

---

## 🔧 Détail technique

### Sources de vérité

Le projet conserve deux sources de couleurs aux responsabilités distinctes :

- `src/styles/figma-colors.css` définit la palette Figma utilisée par les nouveaux styles et les composants migrés ;
- `src/styles/custom-daisy-ui-theme.css` définit les couleurs sémantiques des composants DaisyUI existants.

Les valeurs brutes sont autorisées uniquement dans ces fichiers, après validation d’une évolution centralisée de la palette.

Les palettes natives de Tailwind sont désactivées avec `--color-*: initial`. Seuls les tokens du projet et les mots-clés fonctionnels `transparent`, `currentColor` et `inherit` restent exposés par le thème Tailwind.

Une opacité ne crée pas une nouvelle couleur : utiliser le modificateur Tailwind `/` ou, en CSS, `color-mix(in srgb, var(--color-*) <pourcentage>, transparent)`. La couleur source doit toujours être un token du projet.

### Ordre de choix obligatoire

| Priorité | Usage | Tokens |
|---|---|---|
| 1 | Surfaces et contenus sensibles au thème | `level-0` à `level-9`, `primary-1`, `primary-2` |
| 2 | Nuances fixes de marque ou neutres | `primary-10` à `primary-900`, `neutral-0` à `neutral-900` |
| 2 bis | Texte blanc absolu, indépendant du thème et de la palette | `white` via `text-white` |
| 3 | Composants DaisyUI existants | `primary`, `base-*`, `error`, etc., avec leur `*-content` |

Une ressemblance visuelle ne suffit pas pour choisir un token : son rôle sémantique doit correspondre à l’usage. Si la palette ne couvre pas ce rôle, aucune couleur de substitution ne doit être créée dans le composant.

### Correspondances avec Figma

Les tokens de `src/styles/figma-colors.css` fonctionnent avec toutes les propriétés de couleur Tailwind :

| Token Figma | Classes Tailwind possibles |
|---|---|
| `color/primary/400` | `bg-primary-400`, `text-primary-400`, `border-primary-400` |
| `color/neutral/700` | `bg-neutral-700`, `text-neutral-700`, `border-neutral-700` |
| `Theme/color/level-0` | `bg-level-0`, `text-level-0`, `border-level-0` |
| `Theme/color/primary-1` | `bg-primary-1`, `text-primary-1`, `border-primary-1` |

Les alias Figma `primary` et `neutral` entreraient en collision avec DaisyUI. Utiliser :

- `primary-400` pour `Theme/color/primary` ;
- `neutral-600` pour `Theme/neutral`.

Les alias fixes `dark` et `light` correspondent respectivement à `neutral-900` et `neutral-15`. Le token fixe `white` vaut toujours `#FFFFFF` et ne référence aucune nuance `neutral-*`.

Les tokens `social-linkedin` et `social-instagram` sont réservés au survol et au focus clavier des icônes sociales.

Le token `brand-yellow` fournit le jaune des accents sur fond sombre et le fond des actions principales dans les deux modes. Utiliser `text-brand-ochre` pour écrire en jaune sur un fond clair.

### Modes clair et sombre

Le thème commun aux tokens Figma et aux composants DaisyUI est porté par `data-theme` :

```html
<html data-theme="light">
```

| Token | Mode clair | Mode sombre |
|---|---|---|
| `level-0` | `neutral-0` | `neutral-900` |
| `level-1` | `neutral-15` | `neutral-800` |
| `level-2` | `neutral-25` | `neutral-700` |
| `level-3` | `neutral-50` | `neutral-600` |
| `level-4` | `neutral-300` | `neutral-500` |
| `level-5` | `neutral-500` | `neutral-300` |
| `level-6` | `neutral-600` | `neutral-50` |
| `level-7` | `neutral-700` | `neutral-25` |
| `level-8` | `neutral-800` | `neutral-15` |
| `level-9` | `neutral-900` | `neutral-0` |
| `primary-1` | `primary-50` | `primary-700` |
| `primary-2` | `primary-10` | `primary-900` |

Sans choix mémorisé, le mode clair déclaré sur le layout est utilisé. Le composant Alpine `colorTheme` permet de le basculer et mémorise ensuite le choix manuel :

```html
<button x-data="colorTheme" type="button" x-on:click="toggle()" x-text="toggleLabel"></button>
```

Le variant Tailwind `dark:` suit lui aussi `data-theme="dark"`.

### Composants DaisyUI existants

Les composants DaisyUI continuent d’utiliser `bg-primary`, `text-primary-content`, `bg-base-100`, `text-base-content`, etc. Ils suivent le même attribut `data-theme` que les tokens Figma. Chaque couleur de fond doit rester associée à sa contrepartie lisible :

```html
<div class="bg-primary text-primary-content">Contenu</div>
<div class="bg-error text-error-content">Erreur</div>
```

En mode clair, le jaune `#FFF083` sert de fond aux actions principales. `text-primary` utilise `--color-primary-foreground`, la couleur contrastée réservée au texte et aux contours des contrôles.

Un attribut `data-theme="light|dark"` placé sur un composant crée un thème local pour les deux familles de tokens. Une couleur DaisyUI ne doit être remplacée que si le composant entier appartient explicitement à un lot de migration.

### Contrôle automatique

La skill `.codex/skills/starter-zero-style-compliance/` est obligatoire pour toute intervention UI/UX. Son audit détecte les valeurs brutes, les couleurs arbitraires et les palettes Tailwind natives :

```bash
npm run audit:styles
```

Pour contrôler l’ensemble du dépôt :

```bash
node .codex/skills/starter-zero-style-compliance/scripts/audit-style-compliance.mjs --all
```

Les tests de non-régression de l’audit s’exécutent avec :

```bash
npm run test:style-audit
```

La page `demos/demo-colors.html` présente les palettes, les tokens thématiques et les composants DaisyUI historiques.

Pour tester les arrondis, les dimensions, les bordures, le relief et la texture, ouvrir `/demo-theme.html`. Le guide [Formes et effets du thème DaisyUI](theme-daisyui.md) décrit son usage et les vérifications à effectuer avant de modifier le thème global.
