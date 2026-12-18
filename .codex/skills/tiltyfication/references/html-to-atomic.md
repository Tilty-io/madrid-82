# Du HTML au modèle Atomic

Détermine d’abord les unités éditoriales avec [la préparation du HTML éditable](../../tilty-template-development/references/editable-html.md) ; les fragments de présentation ne définissent pas les champs.

## Décision par besoin HTML

| Besoin observé | Type Atomic conseillé | Composant ou contrainte | Liaison habituelle |
|---|---|---|---|
| texte court | `text` | `input` ou `textarea` | `ty-text` |
| texte mis en forme | `text` | `html-editor-simple` ou `html-editor` | `ty-html` |
| bloc de code embarqué explicitement demandé | `text` | `embed-code` | `ty-html` selon le contrat du template |
| entier | `numeric` | `integer=true` et bornes éventuelles | cible texte/attribut avec formatage si nécessaire |
| nombre décimal | `numeric` | `integer=false` et bornes éventuelles | idem |
| vrai/faux éditorial | `bool` | interrupteur | `ty-if`, `ty-checked` ou `ty-bind:*` selon le rendu |
| date civile | `date` | date ou date-heure | `format()` au dernier moment |
| couleur éditoriale | `color` | sélecteur de couleur | `ty-style`, `ty-bind:*` ou classe prévue |
| lien externe/interne/téléphone/email | `link` | éditeur de lien | `ty-href`; texte/cible via propriétés publiques documentées |
| image, vidéo, son ou document | `file` | filtre média documenté | `ty-src` et propriétés publiques du fichier |
| référence choisie vers une page | `page` | sélecteur de page | `ty-href`/propriétés de page selon le besoin |
| pages choisies ou filtrées automatiquement | `selection` | mode manuel/tags/tri | `ty-selection` ou itération prévue |
| groupe logique de champs | `object` | sans mise en page implicite | `ty-scope` puis liaisons enfants |
| nombre éditable de blocs identiques | `list` | item structurel nommé | `ty-list` + `ty-list-item` |
| collection d’autres pages, éventuellement rendues différemment | `selection` | templates/tags/tri/limite | `ty-selection` + conditions `ty-selection-item` |

Ce tableau guide une décision ; le type final doit être confirmé par l’architecture existante, les champs voisins et le rendu attendu.

## Localisation

Un champ est localisé seulement si sa valeur éditoriale varie réellement selon la langue. Les textes, textes riches, descriptions et certains liens le sont souvent ; une couleur, une quantité, un booléen ou un réglage technique le sont rarement. Consulte `language_status` et l’architecture existante.

Ne transforme pas une valeur en objet `{fr:…, en:…}` dans le HTML. La locale appartient à la donnée Atomic et au contexte de rendu ; le template lie le champ.

## Objets et scopes

Crée un objet lorsque plusieurs valeurs forment une unité éditoriale durable, par exemple `hero.title`, `hero.image`, `hero.link`. Utilise alors :

```html
<section ty-scope="hero">
  <h1 ty-text="title">Titre</h1>
  <img ty-src="image" ty-alt="image.description">
  <a ty-href="link" ty-text="linkLabel">Découvrir</a>
</section>
```

Ne crée pas un objet uniquement pour reproduire une `<div>` ou une classe CSS. Un scope change le contexte des expressions et doit correspondre à un vrai objet du modèle.

## Listes

Une liste représente une collection éditable dont les items partagent la même structure. L’item déclaré par `ty-list-item` doit être un enfant direct de `ty-list`. Les noms d’items commencent par une lettre minuscule et ne contiennent que lettres et chiffres.

```html
<ul ty-list="features">
  <li ty-list-item="feature">
    <h2 ty-text="title">Titre de la fonctionnalité</h2>
    <p ty-text="description">Description</p>
  </li>
</ul>
```

Si la source contient plusieurs exemples d’items aux structures différentes, ne les fusionne pas artificiellement : vérifie s’il s’agit de plusieurs types d’items de liste, de fragments conditionnels pour des pages sélectionnées, de plusieurs listes ou d’un markup incohérent à faire arbitrer.

## Sélections

Une sélection résout une collection d’autres pages à partir de templates, tags, exclusion de la page courante, tri et limite. Chaque résultat utilise le premier fragment `ty-selection-item` dont la condition est vraie ; un fragment vide placé en dernier sert de fallback.

Ne convertis pas une liste éditoriale interne, un menu ou un carrousel en sélection de pages simplement parce qu’il propose plusieurs éléments. Lis `scopes-lists-selections.md`.

## Valeurs par défaut et exemples

- Le texte déjà présent dans la balise liée reste l’exemple et la valeur par défaut de la source.
- Un attribut existant comme `src`, `href`, `alt` ou `class` doit rester cohérent quand on lui ajoute une liaison.
- Chaque item de liste ou fragment conditionnel de sélection doit venir de la maquette, pas d’un placeholder inventé.
- Une absence de contenu ou de fichier doit être représentée selon le comportement existant du template, souvent avec `ty-if`; ne fabrique pas un fallback métier non demandé.

## Nommer les champs

Réutilise les noms existants quand leur sens concorde. Sinon :

- nom métier stable, en camelCase compatible avec les conventions du projet ;
- item de liste singulier et explicite ;
- pas de nom dérivé uniquement de la balise (`div2`, `text3`) ou de la position visuelle (`leftBox`) si le sens métier est connu ;
- pas de renommage opportuniste d’un champ existant : une identité Atomic peut porter des données et des miroirs.
