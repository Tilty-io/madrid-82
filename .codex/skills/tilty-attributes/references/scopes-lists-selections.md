# Scopes, listes et sélections

## Références structurelles

`ty-scope`, `ty-list`, `ty-selection` et `ty-wy-edit` acceptent un nom ou chemin direct. N’y place pas de concaténation, ternaire, appel de fonction ou propriété publique calculée. `ty-list-item` est un nom statique de type d’item. `ty-selection-item` est au contraire une condition d’expression, ou une valeur vide pour le fallback.

Le parseur traite d’abord la structure, puis les liaisons de valeur de l’élément. Une expression enfant est relative au scope ou à l’item courant.

## Scope objet

```html
<section ty-scope="hero">
  <h1 ty-text="title">Titre</h1>
  <p ty-text="subtitle">Sous-titre</p>
</section>
```

Dans cet exemple, `title` signifie `hero.title`. Utilise `parent` ou `root` seulement si le besoin traverse réellement les scopes. Ne crée pas un scope pour chaque wrapper HTML : il doit correspondre à un objet du modèle.

## Liste et item

```html
<ul ty-list="features">
  <li ty-list-item="feature">
    <strong ty-text="title">Titre</strong>
  </li>
</ul>
```

Contraintes :

- un item est un enfant direct du conteneur `ty-list` ;
- chaque structure d’item du conteneur est unique ;
- le nom d’item respecte `^[a-z][a-zA-Z0-9]*$` ;
- les expressions de l’item sont relatives à celui-ci ;
- `index` donne la position courante quand le contexte le fournit ;
- `ty-void="typeA,typeB"` se place sur le conteneur `ty-list` et énumère, séparés par des virgules, les types d’items volontairement non rendus. Il ne sert pas à masquer un type dont le template devrait exister.

Une liste contient des données répétables ; les contrôles `ty-wy-list-*` ne créent pas le modèle à eux seuls.

## Sélection de pages et variantes de rendu

```html
<section ty-selection="relatedPages">
  <article ty-selection-item="this.meta.template == 'news.html'">…</article>
  <article ty-selection-item>…</article>
</section>
```

Contraintes :

- `ty-selection` désigne directement un champ Atomic `selection` et résout ses pages selon la configuration stockée ;
- chaque `ty-selection-item` est un enfant direct du conteneur ;
- sa valeur non vide est une condition évaluée dans le contexte de chaque page résultat (`this` est cette page, `index` sa position) ;
- les variantes conditionnelles sont testées dans l’ordre et la première vraie est choisie ;
- une seule variante sans condition est autorisée et elle doit être placée en dernier ; elle sert de fallback ;
- si aucune condition ne correspond et qu’il n’existe pas de fallback, aucune variante n’est rendue pour cette page ;
- la source doit contenir au moins un `ty-selection-item`.

Vérifie chaque condition avec des pages réellement représentatives, le fallback, une sélection vide et une sélection invalide. Si le fragment rendu initialise du JavaScript, documente et teste son cycle de rafraîchissement.

## Sélection de pages

Un champ Atomic `selection` de pages est une configuration fermée, pas une liste de pages stockée manuellement. Sa valeur canonique contient :

```json
{
  "templates": ["article.html"],
  "includeTagUids": ["tag@1"],
  "excludeTagUids": [],
  "excludeCurrentPage": true,
  "sort": {"source":"meta","path":"publishdate","valueType":"date","direction":"desc"},
  "limit": 3
}
```

- `templates` est une liste non vide, unique, de chemins existants et autorisés par le champ ;
- `includeTagUids` conserve une page ayant au moins un tag inclus ; `excludeTagUids` retire une page ayant au moins un tag exclu ;
- chaque tag doit être éditorial, applicable aux pages et, si l’architecture définit `allowedTagUids`, appartenir à cette liste blanche ;
- `excludeCurrentPage` est un booléen obligatoire ;
- `sort.direction` vaut `asc` ou `desc` ;
- tri `meta` : `name` avec `valueType=text`, ou `publishdate`, `datecreated`, `datemodified` avec `valueType=date` ;
- tri `data` : un chemin commun à tous les templates, hors listes, de type `text`, `numeric` ou `date`, avec le `valueType` correspondant ;
- `limit` vaut `null` ou un entier supérieur ou égal à 1.
- `filter`, facultatif, compare un champ commun `data.*` ou une métadonnée autorisée `meta.*` à une valeur explicite : `{path, operator, values}`.

Les valeurs de tri absentes/invalides sont placées à la fin, puis l’identifiant de page stabilise les égalités. N’invente pas de mode, page UID manuelle, critère SQL, locale ou chemin arbitraire.

Le critère de champ se combine avec les templates et tags avant le décompte, le tri et la limite ; la navigation conserve ce même critère. Il peut comparer une référence de page à l’UID d’une page résolue, ce qui permet une association sans tag supplémentaire. Le type et la localisation sont déduits du champ ; les valeurs du critère sont communes (`dv`) ou par langue pour tous les types traduits. Aucun concept de valeur dynamique « cette page » n’est disponible.

Lis `tilty-structured-content/references/atomic-field-types.md` pour les champs, opérateurs et valeurs absentes, et `page-content-patches.md` du même module pour modifier la configuration complète via MCP. Le HTML `ty-selection` conserve une référence directe au champ sélection.

## Navigation relative dans une collection

Dans un contexte de collection compatible :

- `current()` renvoie l’élément courant ;
- `prev()` et `next()` renvoient le voisin ;
- `prev('loop')` et `next('loop')` bouclent en bord de collection.

Pour la navigation, Tilty conserve filtres et ordre mais ignore volontairement `excludeCurrentPage` et `limit` afin de retrouver les voisins de la page courante dans la séquence complète. Le mode `loop` ne boucle que s’il existe plus d’une page.

N’utilise ces fonctions que lorsque le contexte de rendu garantit une collection courante. Elles ne remplacent pas la modélisation d’une liste ou d’une sélection.

## Imbrication

Une liste peut contenir des objets et, si l’architecture l’autorise, d’autres structures. Chaque niveau possède son scope. Pour remonter :

- `this` : valeur/scope courant ;
- `parent` : parent immédiat ;
- `root` : racine de la page ou du contenu courant ;
- `globals` : contenu partagé distinct.

Évite les chemins absolus depuis `root` lorsque la donnée appartient au scope courant : ils rendent les items difficiles à réutiliser et peuvent contourner la structure attendue.

## Diagnostic

Les erreurs fréquentes sont : item non direct, nom de list-item invalide/dupliqué, plusieurs fallbacks de sélection, fallback non placé en dernier, champ structurel absent, expression calculée là où une référence directe est requise, condition de sélection invalide ou liaison enfant résolue dans le mauvais scope. Corrige le HTML source et relance l’analyse ; ne force pas l’architecture pour masquer un DOM incorrect.
