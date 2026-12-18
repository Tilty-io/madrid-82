# Fiche pratique : propriétés publiques des valeurs Tilty

Lis cette fiche avant d’écrire un chemin sur un lien, fichier, média, page ou résultat de sélection. Ces objets ont un contrat fermé : n’invente jamais une propriété depuis le nom d’un modèle ou une réponse d’API.

## Quand utiliser une propriété

- Dans `ty-href` ou `ty-src`, préfère la valeur directe lorsque Tilty sait déjà la convertir : `ty-href="cta"`, `ty-src="photo"`, `ty-href="relatedPage"`.
- Un fichier, un média ou une page utilisé directement comme valeur finale d’un attribut produit son URL. Utilise une propriété pour afficher une information annexe, construire une condition ou choisir une autre représentation : `photo.description`, `document.humanSize`, `relatedPage.meta.name`.
- Utilise `meta` uniquement pour les métadonnées publiques listées ci-dessous. Ce n’est pas un accès libre au modèle interne.
- Dans un `ty-list-item` ou `ty-selection-item`, les chemins sont relatifs au nouvel item courant ; ajoute le nom du champ seulement en dehors de ce scope.

## Lien : `tilty.link`

| Propriété | Sens |
|---|---|
| `href` | URL résolue pour la langue courante, ou valeur vide si la cible est absente |
| `linkType` | `url`, `email`, `tel`, `page`, `anchor` ou `file` |
| `value` | Valeur publique brute ; une page ou un fichier référencé garde son UID public |
| `suffix` | Suffixe d’un lien de page, par exemple une ancre ou des paramètres |
| `target` | Cible HTML, généralement vide ou `_blank` |

```html
<a ty-href="cta" ty-bind:target="cta.target">Nous contacter</a>
<span ty-if="cta.linkType == 'tel'" ty-text="cta.value">Téléphone</span>
```

La valeur directe est recommandée dans `ty-href` : elle ajoute automatiquement `mailto:`, `tel:` ou `#`, et résout les pages et fichiers. Utilise `.href` seulement lorsque l’URL résolue elle-même est nécessaire comme texte, comparaison ou autre valeur.

## Fichier ou média : `tilty.file` / `tilty.media`

| Propriété | Sens |
|---|---|
| `href` | URL directe du fichier |
| `name` | Nom du média |
| `description` | Description localisée dans la langue courante |
| `extension` | Extension prête à afficher |
| `size` / `humanSize` | Taille en octets / libellé localisé lisible |
| `type` / `mime` | Type MIME |
| `mediaType` | `image`, `video`, `audio` ou `document` |
| `width` / `height` | Dimensions disponibles pour une image ou vidéo |
| `duration` | Durée disponible pour un média temporel |
| `id3` | Métadonnées techniques disponibles, sans schéma garanti |
| `tags` | Liste d’objets `{name, label}` |
| `meta` | Métadonnées publiques communes |

`meta` expose seulement `uid`, `type`, `id`, `name`, `datecreated`, `datemodified` et `href`. Les propriétés absentes ou non pertinentes peuvent valoir `null` ou une chaîne vide.

```html
<img ty-src="photo" ty-alt="photo.description">
<a ty-href="document.href" ty-bind:download="document.name">
  <span ty-text="document.description ? document.description : document.name">Document</span>
  <small ty-text="document.extension + ' — ' + document.humanSize">PDF — 850 Ko</small>
</a>
```

Pour `resize()`, lis la fiche du skill `tilty-cel`. Ne l’appelle que sur un champ fichier configuré comme image.

## Page : `tilty.page`

Une page expose ses champs de contenu directement (`page.title`) et sous `data` (`page.data.title`). Préfère le chemin direct ; utilise `data` seulement pour lever une ambiguïté avec `meta` ou `tags`. Dans `ty-href`, la page elle-même est navigable : `ty-href="relatedPage"`.

`page.meta` expose seulement :

- `uid`, `type`, `id`, `name`, `datecreated`, `datemodified` ;
- `template`, `publishdate`, `href`, `draft`, `isIndex`, `isPrivate` ;
- `thumbnail`, qui est un fichier/média ou `null` ;
- `seo`, avec `priority`, `changefreq`, `noindex`, `href`, `title` et `description`.

`page.tags` est une liste d’objets `{name, label}`.

`meta.isPrivate` est un booléen qui indique si la page est protégée par l’accès privé du projet. Pour une référence non brouillon, `ty-if="relatedPage"` reste vrai et `ty-href="relatedPage"` produit son URL, même depuis une page publique. Utilise `ty-if="relatedPage != null && relatedPage.meta.isPrivate"` pour afficher un indicateur, ou `ty-if="relatedPage != null && !relatedPage.meta.isPrivate"` pour masquer volontairement ce lien. La page ouverte expose `meta.isPrivate` et `root.meta.isPrivate`. Ce statut ne dit pas si le visiteur est connecté ; le contenu privé reste inaccessible depuis un rendu public.

`meta.isIndex` est un booléen : `true` pour la page d’accueil choisie dans Tilty, `false` pour les autres pages. À la racine du template, `meta.isIndex` et `root.meta.isIndex` désignent la page ouverte. Dans un scope de page ou un item de sélection, `meta.isIndex` désigne cette page ; `root.meta.isIndex` conserve le statut de la page racine. Le même statut est disponible en mode CMS, en aperçu et sur le site publié ; il ne détecte pas le mode CMS. Le nom est `isIndex`, sans alias `isHome` ni `isHomepage`.

`meta.href` et `meta.seo.href` sont localisés. Sans suffixe, ils produisent une chaîne dans la langue courante.
`meta.href.fr` et `meta.href.en` choisissent explicitement une langue configurée.
Sur un champ Page, `relatedPage.meta.href.en` appartient à la page référencée, jamais à la page ouverte.
Cette règle reste valable dans un scope de page et une sélection ; `root.meta.href.en` vise la page racine.
Une URL est calculée pour chaque langue du projet ; le statut brouillon concerne la page entière.

```html
<a ty-href="relatedPage" ty-text="relatedPage.meta.name">Page associée</a>
<a ty-href="relatedPage.meta.href.en">Page associée en anglais</a>
<p ty-text="root.meta.seo.description">Description affichée dans le corps de la page</p>
<img ty-if="relatedPage.meta.thumbnail" ty-src="relatedPage.meta.thumbnail">
<p ty-if="meta.isIndex">Bienvenue sur la page d’accueil.</p>
<span ty-if="relatedPage != null && relatedPage.meta.isIndex">Cette page liée est l’accueil.</span>
```

L’accès à `root.meta.seo.description` peut servir à afficher cette valeur dans le `<body>`. Les balises `<meta>` et `<title>` sont gérées par le CMS : n’y ajoute aucun attribut `ty-*`.

Un champ Page vide ou un brouillon masqué se comporte comme une valeur vide. Teste la page avant ses propriétés lorsque la cible est facultative : `relatedPage != null && relatedPage.meta.name != ''`.

## Sélection

Une sélection n’a pas de `meta` propre. `prev()`, `current()` et `next()` renvoient une page ; dans `ty-selection-item`, `this` est la page courante. Applique alors le contrat `tilty.page`, par exemple `this.meta.uid`, `this.meta.href` ou `this.title`.
