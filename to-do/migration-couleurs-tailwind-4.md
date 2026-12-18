# Plan de migration des couleurs vers Tailwind CSS 4

## Objectif

Faire des tokens de couleurs Figma la référence des nouveaux styles Tailwind, puis migrer progressivement les composants existants sans rupture visuelle.

À terme, ce système doit jouer le même rôle que les classes typographiques du projet : toute intervention UI/UX doit choisir parmi les tokens de la palette existante. Un agent ne doit jamais inventer une couleur pour répondre à un besoin ponctuel, ni se rabattre sur une palette Tailwind native.

Les couleurs doivent être accessibles avec les utilitaires Tailwind habituels :

```html
<div class="bg-primary-400 text-level-9 border-level-2"></div>
```

Le mode clair ou sombre doit modifier automatiquement les tokens sémantiques comme `level-0`, `level-9`, `primary-1` et `primary-2`.

## Décisions structurantes

- Utiliser les directives Tailwind CSS 4 `@theme` et `@theme inline`.
- Désactiver les palettes Tailwind par défaut dès que l’audit intégral confirme qu’aucune classe existante ne les utilise plus.
- Conserver DaisyUI et son `data-theme` pendant toute la migration.
- Piloter les tokens Figma et DaisyUI avec l’attribut commun `data-theme="light|dark"`.
- Ne pas exposer les alias Figma `primary` et `neutral`, car ces noms appartiennent déjà au thème DaisyUI.
- Utiliser `primary-400` pour l’alias Figma `primary` et `neutral-600` pour l’alias Figma `neutral`.
- Ne pas inventer de palettes `secondary`, `accent` ou d’états absentes des tokens Figma.
- Migrer les composants par petits lots vérifiables, jamais en une seule opération globale.

## Fondation déjà installée

- [x] Déclarer les palettes fixes `primary-10` à `primary-900` et `neutral-0` à `neutral-900` dans `src/styles/figma-colors.css`.
- [x] Exposer les alias fixes `dark` et `light`.
- [x] Exposer les tokens thématiques `level-0` à `level-9`, `primary-1` et `primary-2`.
- [x] Unifier le pilotage des thèmes Figma et DaisyUI avec `data-theme`.
- [x] Utiliser le thème sombre lorsqu’aucun choix manuel n’est mémorisé.
- [x] Ajouter le composant Alpine `colorTheme` pour basculer et mémoriser le mode.
- [x] Ajouter le variant Tailwind `dark:` lié à `data-theme="dark"`.
- [x] Appliquer `bg-level-0 text-level-9` au layout racine.
- [x] Ajouter une démonstration des palettes et des modes dans `demos/demo-colors.html`.
- [x] Autoriser les valeurs brutes uniquement dans les fichiers de définition des tokens.
- [x] Désactiver les palettes Tailwind natives avec `--color-*: initial` tout en conservant `transparent`, `currentColor` et `inherit`.

## Correspondances des tokens thématiques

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

## Garde-fous pour toutes les interventions UI/UX

Ces garde-fous doivent être en place avant de généraliser la migration des composants.

- [x] Faire évoluer la skill `.codex/skills/starter-zero-style-compliance/` afin qu’elle soit utilisée systématiquement dès qu’un agent crée, modifie, audite ou refactorise une interface, une page, un composant, une démonstration ou tout fichier contenant des styles UI.
- [x] Compléter `AGENTS.md` et `.github/copilot-instructions.md` pour imposer explicitement l’utilisation de cette skill avant toute intervention UI/UX.
- [x] Inscrire dans la skill et les instructions la même règle que pour la typographie : partir du système du projet et ne jamais improviser une couleur dans le code.
- [x] Imposer l’ordre de choix suivant : tokens thématiques `level-*` et `primary-1/2`, palettes fixes du projet `primary-*` et `neutral-*`, puis couleurs sémantiques DaisyUI uniquement pour les composants DaisyUI qui les utilisent déjà.
- [x] Interdire explicitement les palettes Tailwind natives comme `red-*`, `blue-*`, `gray-*`, `white` ou `black`, ainsi que les couleurs arbitraires et les valeurs brutes hors des fichiers de définition des tokens.
- [x] Si aucun token existant ne couvre le besoin, demander une décision de design et faire évoluer la palette de manière centralisée au lieu d’ajouter une couleur locale.
- [x] Étendre l’audit de conformité afin de détecter les palettes Tailwind natives, les couleurs arbitraires et les valeurs brutes dans tous les fichiers UI concernés.
- [x] Ajouter des cas de test qui prouvent que l’audit accepte les tokens du projet et rejette les couleurs inventées ou natives de Tailwind.
- [x] Exiger l’exécution de cet audit avant de considérer toute intervention UI/UX comme terminée.
- [x] Maintenir la skill, les instructions d’agent et `_docs/couleurs.md` synchronisées avec la palette réellement disponible.

## Migration future des composants

### 1. Inventaire

- [x] Relever les valeurs de couleur écrites directement dans les fichiers HTML, CSS, SCSS et JavaScript.
- [x] Relever les classes issues des palettes Tailwind génériques, par exemple les familles `red`, `blue`, `gray` ou `white`.
- [x] Distinguer les couleurs décoratives des couleurs fonctionnelles : fond, texte, bordure, focus, survol et état.
- [x] Distinguer les composants DaisyUI existants des styles Tailwind personnalisés.
- [x] Produire une table `usage actuel → token Figma cible` avant toute modification.

| Usage relevé | Token ou règle cible |
|---|---|
| Structure sensible au mode : fond, texte, bordure, séparation | `level-0` à `level-9` |
| Blanc fixe superposé à une image ou une vidéo | `neutral-0`, avec modificateur d’opacité si nécessaire |
| Noir fixe d’overlay ou de masque | `dark`, avec modificateur d’opacité si nécessaire |
| Accent décoratif local sans rôle sémantique dédié | `primary-400` avec `dark` pour le contenu lisible |
| Opacité en CSS personnalisé | `color-mix(...)` dérivé exclusivement d’un `var(--color-*)` et de `transparent` |
| Couleur transmise à un composant d’icône | `currentColor` hérité d’un token appliqué au parent |
| Couleur sémantique d’un composant DaisyUI existant | Paire DaisyUI `couleur` / `couleur-content` inchangée |

### 2. Règles de conversion

- [x] Remplacer les couleurs de structure qui doivent suivre le thème par `level-0` à `level-9`.
- [x] Utiliser les palettes fixes `primary-*` et `neutral-*` lorsqu’une nuance précise doit rester identique dans les deux modes.
- [x] Utiliser `primary-1` et `primary-2` pour les surfaces primaires qui changent entre clair et sombre.
- [x] Conserver les paires DaisyUI comme `bg-primary text-primary-content` tant que le composant reste piloté par DaisyUI.
- [x] Ne remplacer une couleur DaisyUI que si le composant entier entre explicitement dans le lot de migration.
- [x] Vérifier le contraste du texte, des icônes, des bordures et des focus dans les deux modes.

### 3. Ordre conseillé des lots

- [x] Layouts et fonds de page.
- [x] Atoms de texte, liens et icônes.
- [x] Molecules simples sans état complexe.
- [x] Organisms éditoriaux.
- [x] Navigation, formulaires et composants interactifs.
- [x] Composants DaisyUI, uniquement si leur migration est réellement nécessaire.
- [x] Pages et démonstrations restantes.

Chaque lot doit rester autonome, produire un diff limité et pouvoir être validé visuellement avant de passer au suivant.

### 4. Vérifications pour chaque lot

- [x] Exécuter le build de production.
- [x] Exécuter l’audit Starter Zero sur les fichiers modifiés.
- [x] Tester le mode clair forcé avec `data-theme="light"`.
- [x] Tester le mode sombre forcé avec `data-theme="dark"`.
- [x] Tester le thème sombre par défaut sans préférence mémorisée.
- [x] Vérifier les états `hover`, `focus-visible`, `active`, `disabled` et les transitions concernés par la migration.
- [x] Confirmer qu’aucune couleur DaisyUI non concernée n’a changé.
- [x] Contrôler les pages représentatives sur mobile et sur écran large.

### 5. Nettoyage final

- [x] Refaire un inventaire complet des couleurs brutes et des palettes Tailwind génériques.
- [x] Supprimer uniquement les anciennes règles devenues réellement inutilisées.
- [x] Conserver DaisyUI et ses tokens tant que des composants existants les utilisent.
- [x] Mettre à jour `_docs/couleurs.md` avec les conventions finales et les exemples validés.
- [x] Effectuer une dernière comparaison visuelle des pages de référence.

## Critères d’achèvement

La migration sera terminée lorsque :

- tous les nouveaux styles utilisent les tokens Figma ;
- la skill et les instructions d’agent imposent cette palette lors de toute intervention UI/UX ;
- lorsqu’un besoin n’est pas couvert par la palette, aucune couleur locale n’est inventée et une décision de design est demandée ;
- les composants migrés ne contiennent plus de couleurs brutes ni de palettes Tailwind génériques ;
- les deux modes conservent des contrastes lisibles et des états interactifs visibles ;
- les composants DaisyUI non migrés conservent exactement leur apparence ;
- le build et l’audit Starter Zero réussissent sans nouvelle exception de couleur.

## Hors périmètre immédiat

- Migration automatique de tous les atoms, molecules et organisms.
- Suppression de DaisyUI.
- Modification des valeurs de couleurs actuellement définies dans Figma.
- Création de nouvelles palettes qui ne figurent pas dans Figma.
