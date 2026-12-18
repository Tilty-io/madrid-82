# Types de champs Atomic

L’architecture d’un template définit les champs disponibles. `describe_page_content` et `describe_var` restent la source exacte pour une page ou une variable donnée ; cette fiche explique comment interpréter leurs contrats.

## Types structurels

| Type | Valeur éditoriale | Contraintes principales |
|---|---|---|
| `text` | chaîne | composant d’édition obligatoire/cohérent |
| `numeric` | entier ou décimal | `integer`, `min`, `max` |
| `date` | chaîne ISO civile | `dateMode=date|datetime`, sans fuseau |
| `color` | couleur hexadécimale | `alpha` contrôle `#RRGGBB` ou `#RRGGBBAA` |
| `bool` | booléen | `true` ou `false` |
| `link` | objet lien géré | `linkType`, `value`, `suffix`, `target` |
| `file` | UID de média | `mediaType`, `mimeType`, `accept`, tags et upload |
| `page` | UID de page | templates éventuellement autorisés |
| `selection` | configuration de pages | non localisée, templates/tags/tri/limite |
| `object` | groupe de champs | enfants dans `fields` |
| `list` | collection d’items | possibilités dans `possibilities`, items identifiés |

N’utilise pas `int` ou `double` comme type d’architecture : un champ numérique est `numeric`, avec `integer=true` pour imposer un entier.

## Texte et composant d’édition

Les composants de texte supportés sont :

- `input` : texte court brut ;
- `multiline` : texte brut multiligne ;
- `html-editor-simple` : HTML inline limité ;
- `html-editor` : HTML éditorial riche ;
- `embed-code` : code d’intégration brut à préserver exactement ;
- `select` : valeur textuelle choisie dans `admin.items`.

Pour `select`, chaque item est un objet avec `value` technique non vide et `label` éditeur non vide. Ne passe jamais une liste de chaînes ou des choix sans libellé.

Un champ destiné à `ty-html` doit avoir un composant choisi explicitement. `html-editor-simple` et `html-editor` sont assainis selon `rich-text-and-links.md`. `embed-code` conserve le code complet — wrappers, iframe/script, attributs, espaces et retours — et ne doit pas être « nettoyé » comme du texte riche.

## Numérique

La valeur peut être un nombre ou une chaîne numérique acceptée par l’outil, puis elle est normalisée :

- `integer=true` produit un entier ;
- sinon la valeur est décimale ;
- `min` et `max`, s’ils existent, sont contraignants.

N’ajoute pas unité, symbole monétaire ou séparateur localisé dans la donnée. Formate au rendu avec `format()`.

## Date civile

- `dateMode=date` : vide ou `YYYY-MM-DD` exact ;
- `dateMode=datetime` : vide ou `YYYY-MM-DDTHH:mm:ss` exact ; une valeur sans secondes `YYYY-MM-DDTHH:mm` est normalisée avec `:00`.

Il n’y a ni fuseau, ni conversion UTC : c’est une date civile. Utilise `format()` pour le texte visible.

## Couleur

La valeur est vide ou hexadécimale. Les formes courtes peuvent être normalisées :

- `alpha=false` : sortie `#RRGGBB`, l’alpha éventuel est ignoré ;
- `alpha=true` : sortie `#RRGGBBAA`, `FF` est ajouté à une couleur sans alpha.

Ne stocke pas un nom CSS, une variable CSS ou un dégradé dans un champ `color`.

## Booléen

Écris `true` ou `false`. L’outil accepte certaines chaînes booléennes explicites, mais un agent doit produire le type booléen. Pour un attribut HTML booléen, lie la valeur avec la cible/`ty-bind:*` appropriée ; la chaîne `"false"` ne signifie pas l’absence de l’attribut.

## Lien

La forme complète est :

```json
{"linkType":"url","value":"https://example.com","suffix":"","target":"_blank"}
```

`linkType` vaut `url`, `email`, `tel`, `page`, `anchor` ou `file`. Pour `page`, `value` est un UID `htmlpage@…` résolu par les outils de pages ; pour `file`, un UID `media@…`. Une simple chaîne est normalisée comme lien `url`, mais la forme objet rend l’intention explicite.

## Fichier

La valeur est un UID `media@…` existant, jamais un chemin, un nom de fichier ou une URL inventée. Respecte :

- `mediaType` parmi `all`, `image`, `video`, `audio`, `document`, `other`, `advanced` ;
- `mimeType` exact lorsqu’il existe ;
- `accept`, qui peut imposer un MIME ou une extension exacte ;
- `tagFilterUids`, suggestions OR de la médiathèque ;
- `allowUpload`, qui décrit l’UX autorisée mais ne dispense pas de valider le fichier.

Utilise `list_media`/`get_media` ou un outil d’upload avant le patch. Les propriétés publiques au rendu sont dans `tilty-attributes/references/public-value-fields.md`.

## Page

La valeur est un UID `htmlpage@…` existant. `templates`, s’il est fourni, limite les templates compatibles. Résous la page avec `find_pages`, `list_pages` ou `get_page`. Un champ page n’est pas une sélection automatique.

## Sélection de pages

Une sélection n’est jamais localisée. Sa valeur canonique comporte :

- `templates` : chemins uniques autorisés ;
- `includeTagUids` / `excludeTagUids` selon le contrat du résolveur ;
- `excludeCurrentPage` booléen ;
- un objet `sort` valide ;
- `limit`, `null` ou entier supérieur ou égal à 1.

Le tri `meta` accepte `name` avec `valueType=text`, ou `publishdate`, `datecreated`, `datemodified` avec `valueType=date`. Un tri `data` vise un champ Atomic commun de type `text`, `numeric` ou `date`, hors listes. `direction` vaut `asc` ou `desc`. Les tags inclus/exclus doivent être des tags éditoriaux de pages et respecter `allowedTagUids`. Préserve la configuration retournée par la description et n’invente ni mode, page manuelle, chemin ni locale.

## Objet et liste

Un `object` porte des `fields`; il n’ajoute aucune mise en page. Une `list` porte des `possibilities`, chaque possibilité ayant un type d’item et une structure. Les valeurs d’items contiennent des identités (`aid`) gérées par Tilty : ne les régénère pas et utilise `itemAid` lors d’une suppression concurrente.

## Localisation et valeur `dv`

- Champ `localized=true` : chaque patch exige une locale réelle configurée ; `dv` est interdit.
- Champ non localisé : omets `locale` ou utilise `dv` uniquement si le contrat l’exige.
- Une sélection ne peut pas être localisée.

N’écris jamais un objet multilingue complet comme valeur d’un seul `set_field`. Émets un patch par chemin et locale à partir de la description actuelle.

## Métadonnées d’administration

`admin.label`, `description`, `component`, `readonly`, `displayValueAsLabel`, `displayValueAsLabelPath`, `icon`, `imageuid` et `items` pilotent l’administration. Elles ne sont pas le contenu public. Modifie-les avec le workflow d’architecture et conserve l’identité du champ.
