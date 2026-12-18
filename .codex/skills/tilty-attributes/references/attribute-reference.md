# Référence des attributs de template Tilty

Cette fiche décrit les attributs publics reconnus par le parseur. Elle ne couvre pas les attributs internes ajoutés par Tilty au DOM rendu.

Ne place aucun attribut `ty-*` sur `<meta>` ou `<title>`, même `ty-content` ou `ty-bind:content`. Le CMS gère les métadonnées SEO et sociales ; les balises techniques ou personnalisées restent statiques. Lis [la règle des métadonnées du document](shared-structures-and-ignore.md#balises-title-et-meta) avant toute modification de ces balises.

## Cibles de valeur directes

Une cible directe reçoit une expression de template :

| Attribut | Effet attendu |
|---|---|
| `ty-text` | remplace le contenu par du texte échappé |
| `ty-html` | injecte un champ HTML prévu pour cela et assaini selon son composant |
| `ty-tag` | choisit un nom de balise autorisé par la donnée/le runtime |
| `ty-src` | lie l’attribut `src`, notamment pour un fichier ou une image transformée |
| `ty-srcset` | remplace `srcset` sur `img` ou `source` par une chaîne ou une map descripteur → URL |
| `ty-href` | lie une destination de lien ou de page |
| `ty-alt` | lie le texte alternatif |
| `ty-title` | lie l’attribut HTML `title` |
| `ty-target` | lie la cible d’un lien |
| `ty-id` | lie l’identifiant HTML |
| `ty-placeholder` | lie le placeholder d’un contrôle |
| `ty-value` | lie la valeur d’un contrôle |
| `ty-content` | lie l’attribut HTML `content` ; ne l’utilise pas sur `<meta>` |
| `ty-class` | remplace toute la valeur de `class` par une chaîne ou une map de booléens |
| `ty-style` | remplace toute la valeur de `style` par une chaîne ou une map de propriétés CSS |
| `ty-width` / `ty-height` | lient les dimensions HTML |
| `ty-checked` | lie l’état booléen `checked` |
| `ty-attr` | compatibilité historique dépréciée ; ne pas produire |
| `ty-add-class` | ajoute des classes calculées aux classes statiques |
| `ty-add-style` | ajoute des déclarations calculées au style statique |

`ty-html` et `ty-text` ne peuvent pas cibler le même élément. Choisis selon le type et le composant du champ, pas selon la commodité.

### Sémantique à ne pas deviner

- `ty-text` produit du texte, jamais du markup interprété. `ty-html` est réservé au HTML fourni par un composant compatible ; un éditeur riche complet placé sur une balise inline est ramené à un rendu inline et signalé.
- `ty-tag` remplace le nom de la balise en conservant attributs et enfants. Le nom doit respecter `^[a-zA-Z][a-zA-Z0-9:._-]*$`; une valeur vide/invalide produit un diagnostic et un `<div>` de repli.
- `ty-class` remplace toutes les classes du template. `ty-add-class` conserve les classes statiques et ajoute les classes calculées. `ty-bind:class` suit le remplacement.
- `ty-style` remplace tout le style inline. `ty-add-style` conserve le style statique et ajoute les déclarations calculées après lui. `ty-bind:style` suit le remplacement.
- Les cibles scalaires convertissent leur valeur en texte HTML sûr avant de l’écrire. Un fichier, un média ou une page utilisé directement comme valeur finale d’un attribut HTML produit son URL. `ty-tag` reste réservé à un nom de balise textuel. Pour `ty-id`, une valeur vide ne remplace pas l’identifiant statique.
- `ty-src` accepte une URL texte, un fichier, un média ou une page. `ty-href` accepte aussi un lien géré, qui peut poser ou retirer `target`. Un `href` vide retire l’attribut.
- `ty-if` attend une condition booléenne et retire la branche lorsque la condition est fausse.

### Maps de classes et de styles

Utilise une map CEL pour regrouper plusieurs conditions ou déclarations ; les chaînes restent acceptées.

```html
<p class="muted" ty-class="{'active': isActive, 'disabled': !isActive}">État</p>
<article class="card" ty-add-class="{'featured shadow': isFeatured}">Carte</article>
<strong class="muted" ty-bind:class="{'active': isActive}">État lié</strong>
<p style="color: gray" ty-style="{'color': textColor, 'font-size': string(fontSize) + 'px'}">Texte</p>
<p style="padding: 8px" ty-add-style="{'color': textColor, 'opacity': 0.5}">Texte espacé</p>
<p style="color: gray" ty-bind:style="{'color': textColor}">Texte lié</p>
```

Avec `isActive = true`, `isFeatured = true`, `textColor = 'seagreen'` et `fontSize = 18`, les classes finales sont `active`, `card featured shadow`, `active` ; les styles sont `color: seagreen; font-size: 18px`, `padding: 8px; color: seagreen; opacity: 0.5`, `color: seagreen`.

- Classes : clés non vides, éventuellement plusieurs classes séparées par des espaces ; valeurs strictement booléennes. Inclure les clés `true`, omettre les clés `false`. Ne pas convertir `'true'`, `1` ou `null` en booléen.
- Styles : noms CSS tels que `font-size` ou `--accent` ; valeurs texte ou nombres finis. Aucune conversion de `fontSize` en `font-size`, aucune unité automatique. Une valeur `null` ou vide omet la déclaration. Un booléen est invalide.
- `{}` et une valeur finale `null` vident une cible de remplacement ; une cible d'ajout conserve le template. Une liste ou une map imbriquée est invalide.
- Une entrée invalide refuse toute la map avec le diagnostic local `cel.type.invalid_attribute_value`. La cible de remplacement est vidée ; l'ajout conserve le template ; les enfants et les voisins continuent à rendre.
- Ne pas fusionner implicitement les classes statiques avec `ty-class` ou `ty-bind:class`. Choisir explicitement `ty-add-class` pour cette intention.
- Cette conversion concerne uniquement les cibles CSS. Les autres attributs gardent leur contrat scalaire/métier ; `ty-text` et `ty-html` gardent la sérialisation JSON des maps et listes.

## Images responsives

`ty-srcset` et `ty-bind:srcset` sont équivalents. Ils remplacent toute la valeur `srcset` du template. Conserve les chaînes existantes ; une map rend l’association des variantes plus lisible :

```html
<img ty-src="photo.resize(800, 600, 'cover')"
  ty-srcset="{'400w': photo.resize(400, 300, 'cover'), '800w': photo.resize(800, 600, 'cover')}"
  sizes="(max-width: 600px) 100vw, 600px" alt="Paysage">
<picture>
  <source ty-bind:srcset="{'1x': photo.resize(400, 300, 'cover'), '2x': photo.resize(800, 600, 'cover')}">
  <img ty-src="photo.resize(400, 300, 'cover')" width="400" height="300" alt="Paysage">
</picture>
```

- Les clés sont des descripteurs positifs : largeur entière `400w`, ou densité `1x`, `1.5x`, `2x`. Ne mélange pas `w` et `x` ; ne répète pas une même valeur numérique, même sous deux écritures (`1x` / `1.0x`).
- Chaque valeur doit être une URL texte calculée, par exemple avec `resize()` ou `photo.href`. Aucune conversion implicite des fichiers ou objets imbriqués dans la map. Les valeurs `null` ou vides sont omises ; `{}` ou un résultat final `null` vide `srcset`.
- Un descripteur `w` doit annoncer la largeur réelle de l’image. `cover` garantit ici les dimensions ; le mode par défaut peut produire une variante plus petite. Précise aussi `sizes` pour les largeurs.
- Les espaces et virgules à l’intérieur des URL sont encodés. Une liste, une entrée invalide ou une URL interdite vide seulement `srcset` et remonte un diagnostic local ; `src` et les autres contenus restent utilisables.
- Ces maps sont propres à la cible `srcset`. Elles ne changent pas le contrat des autres attributs `ty-bind:*`.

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
- `ty-wy-clic="default|ignore|parent"` : surcharge le réglage `admin.wysiwygClick` pour une seule occurrence HTML. Absent = hériter ; `default` force le comportement habituel ; `ignore` exclut l’élément seul ; `parent` ouvre le parent Atomic de la cible résolue par `ty-wy-edit` ou la sélection habituelle. Voir [les priorités et cas d’usage](wysiwyg-ux.md#clic--règle-de-propriété-et-exception-html).

Deux attributs enfants ont un autre contrat statique :

- `ty-list-item="feature"` nomme exactement un type d’item de la structure de liste et doit être enfant direct du `ty-list` ;
- `ty-selection-item="condition"` porte une condition d’expression évaluée pour chaque page sélectionnée, ou une valeur vide pour le fallback final ; il doit être enfant direct du `ty-selection`.

Lis `scopes-lists-selections.md` avant de les combiner.

## WYSIWYG et CMS

- `ty-wy-ignore` exclut un fragment des interactions du mode Édition ; valeurs : vide, `children` ou `self`.
- `ty-wy-text-edit="off"` désactive seulement l’édition de texte en place sur la balise `ty-text` ou `ty-html` concernée ; la zone et le panneau d’édition classique restent disponibles.
- `ty-wy-refresh="page"` demande un rechargement complet après une modification ; toujours pris en charge et non obsolète, il reste un dernier recours après vérification du rafraîchissement partiel et de la réinitialisation locale avec `ty-wy:refresh`. N'ajoute pas cet attribut par précaution ; lis `partial-refresh.md` et documente la limite constatée.
- `ty-wy-list-item-ignore` désactive des familles de contrôles ; valeurs combinables : `sort`, `add`, `duplicate`, `delete`, ou vide pour tout désactiver.
- `ty-wy-align` combine une position verticale et horizontale. `ty-wy-offset="X Y"` applique deux décalages entiers. `ty-wy-direction` détecte l’axe de la liste (`auto` par défaut) ou impose `x` ou `y`.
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
