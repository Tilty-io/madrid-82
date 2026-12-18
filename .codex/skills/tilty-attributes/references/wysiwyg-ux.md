# Mode Édition, WYSIWYG et métadonnées d’administration

## Quand utiliser ces attributs

Ajoute un attribut `ty-wy-*` seulement pour rendre l’édition dans la page compréhensible ou pour gérer le cycle d’un composant après une modification. Ces attributs configurent l’expérience d’édition ; ils ne doivent pas porter une donnée métier ni réparer le rendu public.

## Zone éditable

`ty-wy-edit="champ"` rattache un élément à un champ direct du scope courant. La valeur n’est pas une expression calculée. Utilise-le lorsque la balise interactive qui doit recevoir le contrôle d’édition n’est pas elle-même la cible `ty-text`, `ty-html`, `ty-src` ou équivalente.

`ty-wy-ignore` exclut volontairement un élément ou fragment des interactions du mode Édition :

- valeur vide : ignore l’élément et ses descendants ;
- `self` : ignore l’élément lui-même ;
- `children` : ignore ses descendants.

Emploie-le pour une décoration, un contrôle purement technique ou une copie visuelle qui ne doit pas devenir une deuxième entrée d’édition. Il ne rend pas la donnée inexistante et ne doit pas cacher une liaison ambiguë.

N’écris jamais `ty-wy-edit-aid` : Tilty le calcule depuis l’architecture.

### Clic : règle de propriété et exception HTML

Depuis le MCP 0.3.181, le réglage architecte **Clic WYSIWYG** est stocké dans `admin.wysiwygClick` : `default`, `ignore` ou `parent`. Absent, il vaut `default`. Il concerne toutes les occurrences utilisant cette définition de champ, y compris dans une structure partagée. Il ne modifie ni la valeur, ni le rendu, ni les droits, ni l’accès au champ depuis l’arbre ou le panneau.

`ty-wy-clic` est une valeur statique, pas une expression CEL :

| HTML de l’occurrence | Effet |
| --- | --- |
| Attribut absent | Hérite du réglage de la propriété ciblée. |
| `ty-wy-clic="default"` | Force la sélection habituelle, même si la propriété est globalement `ignore` ou `parent`. Un `ty-wy-edit` explicite reste prioritaire pour désigner la donnée. |
| `ty-wy-clic="ignore"` | Exclut l’élément lui-même des cibles, même avec `ty-wy-edit`. Les enfants gardent leur propre comportement. |
| `ty-wy-clic="parent"` | Résout d’abord la donnée ciblée, notamment par `ty-wy-edit`, puis ouvre son parent **Atomic dans l’arborescence**, pas le parent HTML. |

Sans surcharge HTML, `ignore` exclut seulement la propriété des candidats : d’autres propriétés liées à la même balise peuvent rester sélectionnables. Un cadre exclu laisse passer le pointeur ; un conteneur situé derrière peut donc recevoir le clic. `parent` impose au contraire une destination. Un parent ignoré, redirigé à son propre parent ou inaccessible est sauté ; sans ancêtre admissible, rien ne s’ouvre. La règle ne se transmet pas aux enfants.

`ty-wy-edit` choisit la donnée ; `ty-wy-clic` choisit l’action. Avec les deux sur la même balise : `ignore` gagne, `parent` ouvre le parent de la cible explicite, `default` ouvre cette cible. Sans `ty-wy-clic`, le réglage de cette cible s’applique même si elle est désignée par `ty-wy-edit`. Avec `ty-wy-edit="this"`, `parent` remonte donc au-dessus de l’objet courant.

Les exclusions `ty-wy-ignore` restent prioritaires : `ty-wy-clic="default"` ne réactive pas un fragment exclu. Une valeur invalide ou vide produit un diagnostic architecte et suit le repli de l’attribut absent. Le réglage vaut aussi pour le survol, le menu de la cible et la sélection au double clic ; une redirection vers un parent ouvre son panneau au lieu de lancer la saisie en place. Les contrôles de liste se règlent toujours avec `ty-wy-list-item-ignore`. Les liaisons restent actives pour actualiser le rendu. Ces attributs d’édition sont retirés du HTML de preview et de publication.

Cas courant : une propriété `style` pilote un attribut sur un grand conteneur. Choisis `parent` dans sa structure si chaque occurrence doit ouvrir l’objet contenant ce style. Choisis `ignore` pour la retirer des cibles sans imposer de destination. Ajoute une surcharge HTML si une occurrence doit faire exception :

```html
<div ty-bind:data-heading-style="style" ty-wy-edit="style" ty-wy-clic="parent">
  <h3 ty-html="title"></h3>
</div>
<button ty-wy-edit="style" ty-wy-clic="default">Modifier le style</button>
```

Pour agir via MCP :

1. Vérifie que la connexion expose ce contrat ; ne suppose pas qu’un ancien serveur accepte cet attribut.
2. Lis la source et `fieldDefinitions` avec `get_template_architecture`/`analyze_template_architecture`. Inspecte `ownerUid`/`ownerPath`, les consommateurs et le réglage actuel. Pour un champ monté, utilise `get_shared_structure` et son propriétaire réel ; pour `globals.*`, utilise `update_global_structure` en inspection.
3. Pour la règle générale, applique `update_field` avec le chemin **lu** et le paramètre de métadonnée au premier niveau : `{"operation":"update_field","targetPath":"bloc.style","wysiwygClick":"parent"}`. Les outils de template, structure partagée et globals réutilisent cette validation. Suis leur preview, fingerprint et confirmation habituels. Ne change pas le contenu, `readonly` ou `hideInUi` pour régler un clic. `default` rétablit le comportement général habituel.
4. Pour une exception locale, modifie le fichier HTML source, build/synchronise par le workflow autorisé, puis vérifie le SHA et l’aperçu CMS. N’envoie pas le HTML par un patch de contenu. Ne code jamais d’identifiant Atomic dans le template.
5. Vérifie la cible obtenue, une occurrence sans surcharge et les enfants éditables. Une sauvegarde de structure ou un succès de synchronisation ne prouve pas le comportement du clic.

### Édition de texte en place

Ajoute `ty-wy-text-edit="off"` directement sur une balise `ty-text` ou `ty-html` lorsque le texte doit rester éditable dans le panneau classique, mais pas dans la page. La zone WYSIWYG reste sélectionnable et le clic continue d’ouvrir le champ ; seul le calque de saisie au double clic est désactivé.

```html
<blockquote ty-html="citation" ty-wy-text-edit="off"></blockquote>
```

L’attribut ne s’applique pas aux descendants. Sans attribut, Tilty choisit automatiquement si l’édition en place est possible. La seule valeur valide est `off`.

## Contrôles de liste

`ty-wy-list-item-ignore` est le seul attribut public de filtrage des contrôles de liste. Il peut être placé sur l’item ou sur son parent `ty-list` :

- valeur vide : désactive tous les contrôles ;
- `sort` : désactive déplacement/tri ;
- `add` : désactive insertion ;
- `duplicate` : désactive duplication ;
- `delete` : désactive suppression ;
- plusieurs mots séparés par des espaces combinent les interdictions, par exemple `sort delete`.

Cet attribut ne remplace ni `ty-list`, ni `ty-list-item`, ni les contraintes d’identité des items. N’invente pas d’attribut `ty-wy-list-add` ou `ty-wy-list-delete` : ces contrôles sont générés par l’éditeur.

## Position de l’interface

- `ty-wy-align` contient exactement une position verticale (`top`, `middle`, `bottom`) et une horizontale (`left`, `center`, `right`), dans n’importe quel ordre : `top right`, `center middle`, etc.
- `ty-wy-offset="X Y"` contient exactement deux entiers en pixels, positifs ou négatifs, par exemple `10 -5`.
- `ty-wy-direction="auto"` ou l’absence d’attribut adapte les contrôles à la disposition des éléments. `x` force l’axe horizontal et `y` l’axe vertical.

Sur une liste, alignement et offset peuvent être posés sur l’item ; l’item est prioritaire sur son parent. Utilise ces réglages seulement après avoir constaté un chevauchement ou un ordre inutilisable dans le mode Édition ; ne les copie pas systématiquement.

## Rafraîchissement

Le mode Édition tente un rafraîchissement partiel du fragment modifié. Un composant JavaScript qui conserve des références DOM peut nécessiter destruction et réinitialisation ciblées. Lis `partial-refresh.md` et préfère ses hooks à un rechargement global.

`ty-wy-refresh="page"` force un rechargement complet après édition. Toujours pris en charge, ni obsolète ni déprécié, il reste **un dernier recours**. Le WYSIWYG a beaucoup progressé depuis son introduction : reproduis le problème sans cet attribut et vérifie la réinitialisation locale avec `ty-wy:refresh` avant tout ajout. Ni une bibliothèque JavaScript ni un changement touchant plusieurs zones ne justifie cet attribut à lui seul. Documente pourquoi un rechargement complet reste indispensable, limite l'attribut à la plus petite zone et vérifie les effets sur la saisie, les menus et les animations. Ne l'ajoute pas par précaution ni pour masquer un défaut du WYSIWYG ; ne supprime pas systématiquement un usage existant.

## Surcharges `ty-cms:*`

`ty-cms:{attribute}="{value}"` surcharge un attribut HTML ordinaire uniquement dans le rendu CMS/éditeur. Exemple : `ty-cms:loading="eager"` devient `loading="eager"` dans le CMS. Dans les autres rendus, la surcharge `ty-cms:*` est supprimée et l’attribut ordinaire existant reste inchangé.

Le préfixe accepte une cible d’attribut qualifiée valide, par exemple `loading`, `autoplay`, `class` ou `style`. Si une liaison `ty-*` écrit aussi cette même cible, le rendu dynamique `ty-*` gagne. Utilise cette surcharge uniquement pour rendre un composant utilisable dans le CMS sans modifier son comportement public ; ne l’emploie pas pour stocker un libellé, un composant d’édition, une contrainte de type ou une donnée métier.

Toutes les surcharges `ty-cms:*` sont retirées du HTML final. Vérifie les deux contextes, CMS et public.

## Métadonnées d’architecture associées

Un champ d’architecture peut exposer un nom, un libellé, une aide, un composant, un statut localisé, une position et des contraintes propres au type. Les items de liste peuvent avoir une miniature ou des métadonnées d’administration. Les miroirs de template comme `name`, `thumbnail` ou `seo.*` se règlent dans l’architecture, pas avec une liaison de contenu arbitraire.

Ne change ces métadonnées que si l’interface d’édition ou le modèle l’exige. Utilise `targetAid` et le fingerprint du plan d’analyse ; ne recrée jamais un champ existant pour changer son libellé.

## Recette du mode Édition

Vérifie au minimum :

1. le contrôle s’attache au bon champ et à la bonne locale ;
2. le clic n’est pas intercepté par un overlay ou un composant du site ;
3. le texte simple et le HTML riche conservent leur type ;
4. ajout, suppression et tri d’items touchent le bon item ;
5. une modification réinitialise seulement les composants nécessaires ;
6. les offsets et l’orientation restent utilisables sur les largeurs représentatives ;
7. aucun attribut interne généré n’a été recopié dans la source.
