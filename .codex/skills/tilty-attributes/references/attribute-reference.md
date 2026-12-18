# Référence des attributs de template Tilty

Cette fiche décrit les attributs publics reconnus par le parseur. Elle ne couvre pas les attributs internes ajoutés par Tilty au DOM rendu.

## Cibles de valeur directes

Une cible directe reçoit une expression de template :

| Attribut | Effet attendu |
|---|---|
| `ty-text` | remplace le contenu par du texte échappé |
| `ty-html` | injecte un champ HTML prévu pour cela et assaini selon son composant |
| `ty-tag` | choisit un nom de balise autorisé par la donnée/le runtime |
| `ty-src` | lie l’attribut `src`, notamment pour un fichier ou une image transformée |
| `ty-href` | lie une destination de lien ou de page |
| `ty-alt` | lie le texte alternatif |
| `ty-title` | lie l’attribut HTML `title` |
| `ty-target` | lie la cible d’un lien |
| `ty-id` | lie l’identifiant HTML |
| `ty-placeholder` | lie le placeholder d’un contrôle |
| `ty-value` | lie la valeur d’un contrôle |
| `ty-content` | lie l’attribut `content`, par exemple dans une balise meta |
| `ty-class` | remplace la valeur dynamique de `class` selon le contrat du runtime |
| `ty-style` | remplace la valeur dynamique de `style` selon le contrat du runtime |
| `ty-width` / `ty-height` | lient les dimensions HTML |
| `ty-checked` | lie l’état booléen `checked` |
| `ty-attr` | compatibilité historique dépréciée ; ne pas produire |
| `ty-add-class` | ajoute des classes calculées aux classes statiques |
| `ty-add-style` | ajoute des déclarations calculées au style statique |

`ty-html` et `ty-text` ne peuvent pas cibler le même élément. Choisis selon le type et le composant du champ, pas selon la commodité.

### Sémantique à ne pas deviner

- `ty-text` produit du texte, jamais du markup interprété. `ty-html` est réservé au HTML fourni par un composant compatible ; un éditeur riche complet placé sur une balise inline est ramené à un rendu inline et signalé.
- `ty-tag` remplace le nom de la balise en conservant attributs et enfants. Le nom doit respecter `^[a-zA-Z][a-zA-Z0-9:._-]*$`; une valeur vide/invalide produit un diagnostic et un `<div>` de repli.
- `ty-class` remplace la classe dynamique. `ty-add-class` conserve les classes statiques et ajoute la chaîne calculée.
- `ty-style` remplace le style inline après assainissement. `ty-add-style` conserve le style statique, ajoute le séparateur nécessaire puis la valeur assainie.
- Les cibles scalaires convertissent leur valeur en texte HTML sûr avant de l’écrire. Un fichier, un média ou une page utilisé directement comme valeur finale d’un attribut HTML produit son URL. `ty-tag` reste réservé à un nom de balise textuel. Pour `ty-id`, une valeur vide ne remplace pas l’identifiant statique.
- `ty-src` accepte une URL texte, un fichier, un média ou une page. `ty-href` accepte aussi un lien géré, qui peut poser ou retirer `target`. Un `href` vide retire l’attribut.
- `ty-if` attend une condition booléenne et retire la branche lorsque la condition est fausse.

## Conditions et attributs génériques

- `ty-if="expression"` conserve ou masque conditionnellement l’élément.
- `ty-bind:nom-attribut="expression"` lie explicitement un attribut HTML, ARIA, `data-*` ou SVG sans cible directe.

Exemples :

```html
<button ty-bind:aria-expanded="isOpen" ty-bind:data-panel="panelId">Ouvrir</button>
<svg ty-bind:viewBox="icon.viewBox" aria-hidden="true"></svg>
<div ty-bind:data-src="audio" ty-bind:data-page="relatedPage"></div>
```

Dans le dernier exemple, `audio` et `relatedPage` produisent leur URL. Cette conversion finale n’autorise pas leur concaténation implicite dans une expression CEL.

Pour les attributs HTML booléens, l’expression doit être booléenne. Le registre traite exactement les cibles suivantes comme présences/absences, pas comme chaînes `"false"` :

`allowfullscreen`, `alpha`, `async`, `autofocus`, `autoplay`, `checked`, `controls`, `default`, `defer`, `disabled`, `formnovalidate`, `headingreset`, `inert`, `ismap`, `itemscope`, `loop`, `multiple`, `muted`, `nomodule`, `novalidate`, `open`, `playsinline`, `readonly`, `required`, `reversed`, `selected`, `shadowrootclonable`, `shadowrootcustomelementregistry`, `shadowrootdelegatesfocus`, `shadowrootserializable`.

Les attributs énumérés comme `hidden`, `contenteditable` ou `spellcheck` ne sont volontairement pas dans cette liste et suivent un contrat scalaire.

## Attributs structurels

Ces attributs attendent une référence directe de champ, jamais une expression calculée :

- `ty-scope="objet"` : change le contexte vers un objet ;
- `ty-list="items"` : ouvre une collection ;
- `ty-selection="pagesAssociees"` : résout un champ sélection de pages ;
- `ty-wy-edit="field"` : rattache un bloc éditable inline à un champ direct.

Deux attributs enfants ont un autre contrat statique :

- `ty-list-item="feature"` nomme exactement un type d’item de la structure de liste et doit être enfant direct du `ty-list` ;
- `ty-selection-item="condition"` porte une condition d’expression évaluée pour chaque page sélectionnée, ou une valeur vide pour le fallback final ; il doit être enfant direct du `ty-selection`.

Lis `scopes-lists-selections.md` avant de les combiner.

## WYSIWYG et CMS

- `ty-wy-ignore` exclut un fragment des interactions du mode Édition ; valeurs : vide, `children` ou `self`.
- `ty-wy-refresh="page"` demande un rechargement complet après une modification ; utilise-le seulement si le rafraîchissement partiel documenté ne suffit pas.
- `ty-wy-list-item-ignore` désactive des familles de contrôles ; valeurs combinables : `sort`, `add`, `duplicate`, `delete`, ou vide pour tout désactiver.
- `ty-wy-align` combine une position verticale et horizontale ; `ty-wy-offset="X Y"` applique deux offsets entiers ; `ty-wy-direction="x|y"` indique l’orientation de la liste.
- `ty-cms:attribut="valeur"` surcharge un attribut HTML uniquement dans le rendu CMS ; il est retiré du HTML final et ne constitue pas une donnée Atomic.

Lis `wysiwyg-ux.md` pour les contraintes exactes et le moment où les utiliser.

## Attributs réservés et interdits à la main

N’écris jamais :

- `ty-wy-edit-aid` ;
- `ty-class-source` et `ty-style-source` ;
- les suffixes internes `*-done` ;
- `ty-aids` ;
- les attributs `ty-iid-*`.

Ils sont générés par Tilty. Leur présence dans une source locale indique une copie de DOM rendu ou une corruption à corriger.

## Attributs historiques

`ty-attr` et les formes anciennes signalées par `audit_cel_templates` sont des compatibilités de migration. Dès qu’elles sont observées, annonce clairement : « Attention, cette syntaxe Tilty est obsolète. » Classe la correction comme automatique seulement si la cible et le sens sont non ambigus.

## Validation minimale

Après modification du HTML :

1. construis et synchronise la source ;
2. vérifie l’inventaire `tyAttributes` ;
3. lance `analyze_template_architecture` ;
4. corrige conflits, références inconnues et attributs structurels mal placés ;
5. vérifie le rendu public et le mode Édition sur une page représentative.
