# Fiche pratique : rafraîchissement partiel

Lis cette fiche lorsqu’un template initialise un slider, une carte, un lecteur, un composant tiers ou tout autre comportement JavaScript dépendant du DOM. Ce mécanisme concerne uniquement le mode Édition de Tilty ; il ne s’exécute pas sur le site publié.

## Quand intervenir

- Rien à ajouter pour du HTML/CSS sans initialisation JavaScript.
- Un gestionnaire d’événement délégué au `document` continue généralement de fonctionner sans réinitialisation.
- Un composant initialisé seulement à `DOMContentLoaded` doit aussi être initialisé après un remplacement partiel.
- Un composant qui ne supporte pas une réinitialisation locale peut justifier `ty-wy-refresh="page"`.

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

## Forcer un rechargement complet

Utilise ce repli uniquement si le composant ne peut pas être réinitialisé proprement, modifie du DOM hors de sa zone ou dépend du cycle complet de la page.

```html
<section class="interactive-map" ty-wy-refresh="page">
  <!-- Toute modification de cette zone force le rechargement du mode Édition. -->
</section>
```

Place l’attribut sur la plus petite zone concernée. `ty-wy-refresh="page"` sur `<body>` l’applique à toute la page et doit rester exceptionnel.
