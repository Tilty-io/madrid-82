# Exemple complet de tiltyfication

Cet exemple illustre le raisonnement. Il ne constitue pas un template universel : conserve toujours le DOM, les classes et les conventions du projet réel.

## HTML source

```html
<main class="landing">
  <section class="hero">
    <img class="hero__image" src="/img/hero.jpg" alt="Atelier lumineux">
    <p class="hero__eyebrow">Nouveauté</p>
    <h1>Fabriqué avec soin</h1>
    <div class="hero__copy"><p>Une introduction avec <strong>mise en valeur</strong>.</p></div>
    <a class="button" href="/atelier">Découvrir l’atelier</a>
  </section>

  <section class="features">
    <article class="feature">
      <h2>Matériaux durables</h2>
      <p>Une description courte.</p>
    </article>
  </section>
</main>
```

## Source tiltyfiée sans réinventer le HTML

```html
<main class="landing">
  <section class="hero" ty-scope="hero">
    <img
      class="hero__image"
      src="/img/hero.jpg"
      alt="Atelier lumineux"
      ty-src="image.resize(1600, 900)"
      ty-alt="image.description">
    <p class="hero__eyebrow" ty-text="eyebrow">Nouveauté</p>
    <h1 ty-text="title">Fabriqué avec soin</h1>
    <div class="hero__copy" ty-html="introduction"><p>Une introduction avec <strong>mise en valeur</strong>.</p></div>
    <a class="button" href="/atelier" ty-href="link" ty-text="linkLabel">Découvrir l’atelier</a>
  </section>

  <section class="features" ty-list="features">
    <article class="feature" ty-list-item="feature">
      <h2 ty-text="title">Matériaux durables</h2>
      <p ty-text="description">Une description courte.</p>
    </article>
  </section>
</main>
```

## Modèle attendu

- `hero` : objet ;
  - `image` : fichier image, non localisé sauf besoin réel ;
  - `eyebrow` : texte court ;
  - `title` : texte court localisé ;
  - `introduction` : texte `simple-html` ou `full-html` selon les balises réellement autorisées ;
  - `link` : lien géré, localisé si la destination varie selon la langue ;
  - `linkLabel` : texte court localisé du bouton ;
- `features` : liste ;
  - item `feature` avec `title` et `description` textuels.

## Pourquoi ces choix

- Le `<main>`, les sections, classes et balises sont inchangés.
- `hero` est un scope parce que ses champs forment une unité éditoriale cohérente ; ce n’est pas une conséquence automatique de la `<section>`.
- Le texte riche utilise `ty-html` parce que la source contient une balise `<strong>` ; un texte brut aurait utilisé `ty-text`.
- Le lien reste un type `link` : `ty-href="link"` obtient sa destination. Le contrat public d’un lien n’expose pas de `label`, donc le texte visible utilise le champ distinct `linkLabel`.
- Le redimensionnement emploie la forme canonique à deux arguments. Un mode supplémentaire ne serait justifié que par une exigence explicite de recadrage, de marges, d’agrandissement ou de déformation.
- `features` est une liste parce que le nombre de cartes doit pouvoir varier et que chaque carte partage la même structure.

## Ce qu’il ne faut pas inventer

- pas de carrousel, variante, bouton secondaire, champ couleur ou animation absent du HTML ;
- pas de `globals.*` sans preuve que la donnée est partagée entre pages/templates ;
- pas de `ty-selection` simplement parce qu’il existe plusieurs cartes ;
- pas de nouveau wrapper pour satisfaire le modèle ;
- pas de texte alternatif calculé depuis le nom du fichier ;
- pas de `target="_blank"` forcé : la cible vient de la propriété publique du lien si le modèle la prévoit.

## Vérification

Après build et synchronisation :

1. vérifie que l’analyse retrouve `hero` et `features` avec leurs enfants ;
2. compare les types/composants proposés au modèle attendu ci-dessus ;
3. corrige toute suggestion heuristique erronée en conservant `targetAid` et le fingerprint ;
4. exécute le dry-run du patch d’architecture ;
5. relis l’architecture enregistrée ;
6. teste une page avec contenu vide, contenu rempli, zéro et plusieurs `feature`, puis chaque locale active ;
7. vérifie le rendu `src`, `alt`, `href`, le HTML riche et le mode Édition.
