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
- `ty-wy-direction="x"` indique une liste horizontale ; `y` une liste verticale, comportement par défaut.

Sur une liste, alignement et offset peuvent être posés sur l’item ; l’item est prioritaire sur son parent. Utilise ces réglages seulement après avoir constaté un chevauchement ou un ordre inutilisable dans le mode Édition ; ne les copie pas systématiquement.

## Rafraîchissement

Le mode Édition tente un rafraîchissement partiel du fragment modifié. Un composant JavaScript qui conserve des références DOM peut nécessiter destruction et réinitialisation ciblées. Lis `partial-refresh.md` et préfère ses hooks à un rechargement global.

`ty-wy-refresh="page"` force un rechargement complet après édition. Il convient seulement lorsque le composant ne peut pas être remis en état localement ou lorsque le changement affecte réellement toute la page. Documente la raison et vérifie qu’il n’interrompt pas inutilement la saisie.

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
