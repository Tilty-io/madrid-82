# Fiche pratique : rafraîchissement partiel

Lis cette fiche lorsqu’un template initialise un slider, une carte, un lecteur, un composant tiers ou tout autre comportement JavaScript dépendant du DOM. Ce mécanisme concerne uniquement le mode Édition de Tilty ; il ne s’exécute pas sur le site publié.

## Quand intervenir

- Rien à ajouter pour du HTML/CSS sans initialisation JavaScript.
- Un gestionnaire d’événement délégué au `document` continue généralement de fonctionner sans réinitialisation.
- Un composant initialisé seulement à `DOMContentLoaded` doit aussi être initialisé après un remplacement partiel.
- `ty-wy-refresh="page"` reste un dernier recours après vérification des possibilités de réinitialisation locale ; il n'est ni obsolète ni déprécié.

## Événement `ty-wy:refresh`

Lorsqu’une zone HTML est remplacée dans le mode Édition, Tilty émet `ty-wy:refresh` sur `document`. `event.detail.target` contient la nouvelle racine connectée au DOM. Limite toujours la recherche à cette racine et à ses descendants.

```javascript
function elementsIn(root, selector) {
  const elements = root instanceof Element && root.matches(selector) ? [root] : [];
  return elements.concat(Array.from(root.querySelectorAll(selector)));
}

function initSliders(root) {
  for (const element of elementsIn(root, '.slider')) {
    if (element.dataset.sliderReady === 'true') continue;
    element.dataset.sliderReady = 'true';
    // Initialise le composant avec `element`.
  }
}

document.addEventListener('DOMContentLoaded', () => initSliders(document));
document.addEventListener('ty-wy:refresh', (event) => {
  const target = event.detail?.target;
  if (target instanceof Element) initSliders(target);
});
```

La fonction d’initialisation doit être idempotente : plusieurs appels sur la même zone ne doivent ni dupliquer le composant, ni ses écouteurs, ni son balisage. Ne relance pas une recherche globale comme `document.querySelectorAll(...)` à chaque événement.

L’événement accompagne le remplacement d’une racine HTML. Ne suppose pas qu’il sera émis pour une simple modification de texte ou d’attribut qui ne remplace aucun nœud.

## Rendre éditable du HTML ajouté dynamiquement

Lorsqu’un script du template injecte après le chargement un fragment HTML déjà rendu par Tilty, demande au mode Édition de rechercher les nouvelles zones éditables après leur insertion :

```javascript
async function appendRenderedFragment(url, target) {
  const response = await fetch(url);
  const html = await response.text();
  target.insertAdjacentHTML('beforeend', html);

  if (window.ty) {
    window.ty.refreshWysiwyg();
  }
}
```

`window.ty.refreshWysiwyg()` rescane le document sans recréer les contrôles déjà présents. Appelle cette méthode après l’injection, uniquement pour du HTML rendu par Tilty. N’ajoute jamais `ty-aids` ou `ty-iid-*` dans le template source : Tilty produit ces repères dans le HTML rendu.

Ne confonds pas les deux sens du rafraîchissement :

- le script du template appelle `window.ty.refreshWysiwyg()` après avoir ajouté du HTML afin que Tilty le rende éditable ;
- Tilty émet `ty-wy:refresh` après avoir remplacé une zone afin que les composants JavaScript du template se réinitialisent.

## Forcer un rechargement complet

`ty-wy-refresh="page"` reste pris en charge et utile, **uniquement en dernier recours**. Il n'est ni obsolète ni déprécié. Le WYSIWYG a beaucoup progressé depuis son introduction : la présence d'un slider, d'une carte ou d'une bibliothèque JavaScript ne justifie pas à elle seule cet attribut.

Avant de l'ajouter :

1. reproduis le problème sans cet attribut, avec le rafraîchissement partiel normal ;
2. vérifie si une mise à jour, une destruction ou une réinitialisation locale avec `ty-wy:refresh` remet le composant en état ;
3. si le cycle complet de chargement reste indispensable, documente la limite observée et la raison du rechargement.

Ne l'ajoute jamais par précaution ni pour masquer un défaut du WYSIWYG. Des transformations du DOM, même hors du composant, ne suffisent pas à conclure sans vérification. Réévalue un usage ancien dans le cas étudié, sans le supprimer systématiquement.

```html
<section class="interactive-map" ty-wy-refresh="page">
  <!-- Dernier recours confirmé : ce composant exige le cycle complet de chargement après édition. -->
</section>
```

Place l'attribut sur la plus petite zone concernée : une modification de cette zone recharge néanmoins toute la page affichée dans Tilty et peut réinitialiser menus et animations. `ty-wy-refresh="page"` sur `<body>` ne se justifie que si aucune zone plus restreinte ne suffit.
