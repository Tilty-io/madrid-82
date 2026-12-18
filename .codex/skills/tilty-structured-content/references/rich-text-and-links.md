# HTML riche et liens gérés

## Choisir le bon composant

- `html-editor-simple` : mise en forme en ligne, liens compris.
- `html-editor` : contenu éditorial en blocs avec liens.
- `embed-code` : intégration brute explicitement demandée, pas du texte riche.
- Pour une grille, carte, colonne, image, tableau de mise en page ou composant interactif, utilise le template, une liste ou un fragment conditionnel de sélection — jamais un champ HTML riche.

## Balises autorisées

`html-editor-simple` autorise exactement :

`br`, `strong`, `b`, `em`, `i`, `u`, `s`, `strike`, `small`, `a`, `code`.

`html-editor` autorise exactement :

`p`, `br`, `strong`, `b`, `em`, `i`, `u`, `s`, `strike`, `small`, `a`, `ul`, `ol`, `li`, `blockquote`, `h1`, `h2`, `h3`, `h4`, `h5`, `h6`, `code`, `pre`.

Seule la balise `a` accepte des attributs, exactement `href`, `target` et `rel`. Aucun autre attribut n’est autorisé.

## Interdictions de mise en page

Les attributs `class`, `style`, `id`, `width`, `height`, `align`, `valign`, `bgcolor`, `border`, `cellpadding`, `cellspacing` et tout attribut d’événement `on*` sont interdits.

Les balises de layout/média/formulaire interdites comprennent : `div`, `section`, `article`, `aside`, `main`, `nav`, `header`, `footer`, `table`, `thead`, `tbody`, `tfoot`, `tr`, `td`, `th`, `col`, `colgroup`, `figure`, `figcaption`, `picture`, `img`, `video`, `audio`, `iframe`, `canvas`, `svg`, `form`, `input`, `button`, `select`, `textarea`.

La valeur envoyée est la chaîne HTML complète du champ et de la locale, pas un fragment de patch DOM.

## Liens dans les deux éditeurs HTML

Un lien géré reste une balise `<a>`, mais son `href` contient l’objet lien Tilty sérialisé en JSON :

```html
<a href='{"linkType":"page","value":"htmlpage@12","suffix":"#section","target":""}'>Voir la page</a>
```

L’objet contient toujours :

- `linkType` : `url`, `email`, `tel`, `page`, `anchor` ou `file` ;
- `value` : URL/email/téléphone/ancre, ou UID de page/média ;
- `suffix` : suffixe optionnel, notamment query/ancre d’une page ;
- `target` : cible optionnelle, chaîne vide si absente.

Utilise des apostrophes autour de `href` pour conserver les guillemets JSON.

Exemples avec des paragraphes dans `html-editor` :

```html
<p><a href='{"linkType":"url","value":"https://example.com","suffix":"","target":"_blank"}'>Site</a></p>
<p><a href='{"linkType":"file","value":"media@34","suffix":"","target":""}'>Télécharger</a></p>
<p><a href='{"linkType":"email","value":"contact@example.com","suffix":"","target":""}'>Écrire</a></p>
<p><a href='{"linkType":"tel","value":"+33123456789","suffix":"","target":""}'>Appeler</a></p>
<p><a href='{"linkType":"anchor","value":"contact","suffix":"","target":""}'>Contact</a></p>
```

Résous les UID avec les outils pages/médias. Une URL href simple peut être normalisée par Tilty, mais utilise directement l’objet JSON pour une page ou un fichier géré.

Au rendu `ty-html`, Tilty transforme l’objet JSON en URL finale et applique `target`. Ne pré-résous pas l’URL d’une page ou d’un média dans le contenu si le lien doit rester géré.

## Champ `link` autonome

Un champ Atomic `link` reçoit directement l’objet `linkType/value/suffix/target`, sans balise `<a>`. Dans le template, `ty-href="cta"` résout la destination ; `cta.target`, `cta.linkType`, `cta.value` ou `cta.href` sont disponibles selon le contrat public.

## `embed-code`

Pour un champ `embed-code`, transmets le code complet comme chaîne brute et préserve balises, wrappers, attributs, espace et retours à la ligne exactement. Ne le convertis pas en HTML riche et n’y applique pas les règles de nettoyage de `html-editor`. Le choix de ce composant doit être explicite car il autorise une intégration technique, pas de la mise en page éditoriale libre.
