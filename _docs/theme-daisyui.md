# Formes et effets du thème DaisyUI

## 🟢 Mise en service rapide

1. Démarrer le serveur local avec `npm run dev` et ouvrir `/demo-theme.html`, ou choisir « Thème DaisyUI » dans le catalogue des pages.
2. Ajuster les arrondis, les dimensions et les bordures dans « Réglages du thème ». Activer ou désactiver le relief et la texture pour comparer leurs effets.
3. Observer la boîte, le champ de saisie, les boutons et le badge de pagination. Saisir du texte, tester le focus et utiliser « Précédent » et « Suivant » pour vérifier les états actifs et désactivés.
4. Utiliser « Revenir au thème » pour retrouver les valeurs initiales. Le bouton « Clair / sombre » charge les valeurs de l'autre mode et abandonne les essais en cours.
5. Pour conserver un réglage, recopier les déclarations de « Vos variables CSS » dans le bloc du mode concerné de `src/styles/custom-daisy-ui-theme.css`. Vérifier ensuite le résultat dans les deux modes et sur les pages qui utilisent ces styles. Les essais ne sont pas sauvegardés automatiquement.
6. Utiliser « Palette de couleurs » pour consulter les couleurs séparément.

Checklist :

- [ ] Ouvrir la page sur le serveur local.
- [ ] Comparer les réglages et tester les interactions.
- [ ] Reporter les valeurs retenues dans le fichier du thème, si elles doivent être conservées.
- [ ] Vérifier les modes clair et sombre ainsi que les pages concernées.

## 🔧 Détail technique

### Utilité pour les développeurs et les agents

Cette page sert à choisir et à diagnostiquer les propriétés globales hors couleurs du thème DaisyUI. Elle donne un aperçu de leur effet sur quelques composants natifs, sans ajouter un catalogue complet. Elle couvre les huit variables globales de forme, de dimension et d'effet de la version DaisyUI installée.

Avant d'ajuster un style, comparer l'élément concerné aux exemples de la page. Si l'aperçu réagit correctement et que cet élément reste différent, examiner ses classes, ses styles et ses variables locales. Si plusieurs familles doivent évoluer ensemble, tester la variable globale correspondante, puis appliquer la valeur retenue dans la source du thème. La preview facilite ce diagnostic ; elle ne remplace pas la vérification des pages réelles.

Les couleurs relèvent de [`couleurs.md`](couleurs.md) et de `/demo-colors.html`. Les paramètres `name`, `default`, `prefersdark` et `color-scheme` restent dans la configuration des thèmes. Les variables internes propres à un composant DaisyUI ne sont pas des réglages globaux couverts par cette page.

### Variables couvertes

| Variable | Rôle et exemples dans la page | Contrôle |
| --- | --- | --- |
| `--radius-box` | Arrondi des cartes et conteneurs ; boîte contrastée et carte d'aperçu | 0 à 9999 px |
| `--radius-field` | Arrondi partagé par les boutons et les champs ; vrai champ éditable et boutons | 0 à 9999 px |
| `--radius-selector` | Arrondi des badges et cases à cocher ; badge primary `1/3` et sélections | 0 à 9999 px |
| `--size-field` | Base de taille des boutons et champs ; boutons petit, standard et grand | 3 à 6 px |
| `--size-selector` | Base de taille des badges et cases à cocher | 3 à 6 px |
| `--border` | Épaisseur des bordures natives des cartes, boutons, champs et sélecteurs | 0 à 4 px |
| `--depth` | Ombres et reflets natifs, visibles sur les boutons et champs | 0 ou 1 |
| `--noise` | Grain natif, visible sur les boutons ; également utilisé par les badges et cases à cocher | 0 ou 1 |

Les bornes numériques sont des limites pratiques de la démo. Elles ne définissent pas le domaine complet des valeurs CSS possibles. Les valeurs du thème sont chargées telles quelles ; une saisie numérique n'est appliquée que si elle respecte les bornes du champ. Les longueurs du projet sont en `px` ou `rem` : le contrôle les affiche en pixels, conserve l'unité d'origine tant que la valeur n'est pas modifiée, puis produit une déclaration en `px` après saisie.

Les tailles natives sont des multiples de leur base. Les boutons `btn-sm`, standard et `btn-lg` utilisent respectivement 8, 10 et 12 fois `--size-field`. Les badges et cases à cocher standard utilisent 6 fois `--size-selector`. Une base de 5 px donne donc un bouton standard de 50 px et une case à cocher de 30 px.

### Architecture et isolation des essais

| Fichier | Responsabilité |
| --- | --- |
| [`demos/demo-theme.html`](../demos/demo-theme.html) | Contrôles, exemples natifs, comparaisons et déclarations CSS affichées |
| [`src/components/theme-preview/ThemePreview.js`](../src/components/theme-preview/ThemePreview.js) | Lecture du thème actif, validation des saisies, effets, pagination et export des déclarations |
| [`main.js`](../main.js) | Import dynamique de la classe uniquement en présence de `x-data="themePreview"`, puis enregistrement avant le démarrage d'Alpine |
| [`src/styles/custom-daisy-ui-theme.css`](../src/styles/custom-daisy-ui-theme.css) | Source persistante des valeurs des modes clair et sombre |
| [`src/layout/drawer-pages-catalog.html`](../src/layout/drawer-pages-catalog.html) | Lien vers la page dans le catalogue |

`ThemePreview.reset()` lit les variables calculées sur `document.documentElement`. L'objet `values` est appliqué uniquement au conteneur `#theme-preview` par `x-bind:style`. Les exemples en héritent ; les contrôles restent hors de ce périmètre pour conserver leur lisibilité pendant les essais. Aucun rayon fixe ne surcharge les exemples d'arrondis.

Un `MutationObserver` suit uniquement l'attribut `data-theme` de la racine. Le changement de mode recharge les valeurs du thème et remet la pagination à sa première page. Alpine libère l'observation via `destroy()` lorsque le composant est retiré. La classe ne modifie ni le thème global ni le stockage du navigateur ; le choix du mode clair ou sombre utilise le composant partagé `colorTheme`.

Les comparaisons isolent chaque effet : la paire de relief impose `--noise: 0`, la paire de texture impose `--depth: 0`, et chaque témoin impose les deux effets à zéro. Les exemples « Votre relief » et « Votre texture » héritent de la valeur essayée pour leur effet respectif. Les effets restent ceux de DaisyUI, sans ombre ou texture ajoutée à la main. Le bruit natif ne texture pas le fond des cartes.

Les déclarations CSS sont générées dans l'ordre de `THEME_VARIABLES`. Elles constituent un extrait à reporter manuellement dans le bloc `light` ou `dark` concerné, pas un thème complet. Dans les deux modes, le bouton standard mesure 42 px, les boutons et champs ont un arrondi de 8 px et les cartes un arrondi de 12 px. Les bordures mesurent 1 px et le relief et la texture sont désactivés.

### Maintenance et vérification

- Conserver la correspondance entre `THEME_VARIABLES`, les contrôles, les exemples et le tableau de ce guide. Lors d'une mise à jour DaisyUI, comparer la liste aux variables globales de ses thèmes.
- Utiliser les classes typographiques du projet, les tokens Figma et les composants DaisyUI natifs conformément à la skill de conformité des styles. Préserver les couleurs sémantiques et leur contenu associé.
- Garder les commentaires HTML de développement sous la forme `<!--- … -->`, retirée par le build. Documenter les méthodes JavaScript avec JSDoc.
- Maintenir l'import dynamique réservé à cette démo et les exemples limités aux familles utiles. Aucun paquet supplémentaire n'est nécessaire.
- Vérifier chaque réglage, le retour au thème, le changement de mode, la pagination et l'absence de débordement sur mobile. Contrôler que les essais ne modifient pas les variables de la racine et qu'aucune erreur JavaScript n'est produite.
- Exécuter `npm run build` et `node .codex/skills/starter-zero-style-compliance/scripts/audit-style-compliance.mjs --changed --strict-typography`.

Vite expose la source plate de `demos/` sous `/demo-theme.html` et génère `dist/demo-theme.html`. `public/.tiltyignore` exclut déjà `demo-*.html` de la synchronisation Tilty.
