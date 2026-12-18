---
name: sync-src-element-demos
description: Synchroniser tout nouvel élément HTML créé ou ajouté dans un dossier de `src` avec le catalogue `_all.html` du même dossier et la page `demos/demo-*.html` associée. Utiliser cette skill lorsque l’utilisateur demande de « rajouter », « ajouter », « créer » ou décliner un élément, composant, atom, molecule ou organism dans une collection de `src`, afin d’insérer son bloc de démonstration et son lien d’ancrage en première position, avec sa description.
---

# Synchroniser les éléments et leurs démos

Maintenir ensemble le fichier source de l’élément, le catalogue `_all.html` de sa collection et la page de démonstration correspondante.

Le nouvel élément doit occuper la première position dans les deux listes visibles : premier bloc du catalogue et premier bouton d’ancrage du header. L’ordre du header doit toujours refléter l’ordre des blocs rendus dans le catalogue.

## Contexte obligatoire

Avant toute modification HTML :

1. Lire `AGENTS.md` et `.github/copilot-instructions.md`.
2. Utiliser la skill `starter-zero-style-compliance` et suivre son audit.
3. Lire `.github/agent-instructions-to-understand-tilty.md` si la demande ajoute ou modifie des attributs `ty-*`.

Respecter les exceptions du dépôt. Ne jamais modifier manuellement un `_all.html` déclaré comme généré automatiquement, notamment `src/atoms/icons/_all.html`.

## Repérer les trois fichiers

À partir du nouvel élément placé dans `src` :

1. Prendre son dossier parent comme collection.
2. Repérer le `_all.html` dans ce même dossier.
3. Repérer la démo associée dans `demos/`, sans créer de sous-dossier. Prioriser, dans cet ordre :
   - le chemin fourni par l’utilisateur ;
   - la page qui inclut déjà le `_all.html` de la collection ;
   - `demos/demo-<nom-de-la-collection>.html`.
4. En cas de plusieurs correspondances plausibles, inspecter les collections voisines et choisir le modèle cohérent avec le niveau concerné (`atoms`, `molecules`, `organisms`, etc.). Ne pas modifier une démo sans lien avec la collection.

## Ajouter l’élément

Créer ou modifier le fichier demandé dans son dossier de `src`. Reprendre les conventions des éléments voisins pour le nom, les commentaires, les alias d’include, le balisage, la typographie, les couleurs et le formatage.

## Compléter `_all.html`

Ajouter le nouvel élément au début des blocs existants, immédiatement après le commentaire introductif éventuel de `_all.html`, sans réordonner ni réécrire les blocs déjà présents.

- Reprendre exactement la structure du premier bloc comparable.
- Ajouter un séparateur après le nouveau bloc si le catalogue en utilise entre ses entrées.
- Donner au bloc l’identifiant `id="<nom-du-fichier-sans-extension>"`.
- Afficher le nom et le chemin de l’élément selon le format local.
- Inclure le fichier avec l’alias déjà employé par la collection ; ne pas inventer d’alias.
- Garantir une seule occurrence du nouvel include.

Exemple de forme à adapter au catalogue local :

```html
<!--- nouvel-element -->
<section id="nouvel-element" class="space-y-4">
    <div>
        <span class="kbd-inline">nouvel-element</span>
        <div class="p-sm text-base-content/60 mt-1">
            Description concise · <code class="label">@alias/collection/nouvel-element.html</code>
        </div>
    </div>
    <include file="@alias/collection/nouvel-element.html" />
</section>
```

## Compléter la page de démo

Ajouter dans le `<nav>` du header un lien avant les autres boutons d’éléments afin qu’il apparaisse en première position :

```html
<a class="kbd-inline" href="#nouvel-element">nouvel-element</a>
```

Faire correspondre exactement le `href` du lien avec l’`id` du bloc.

- Le nouveau lien `kbd-inline` doit être le premier bouton de la liste du header, comme son bloc est le premier du catalogue.
- Si la page inclut déjà le `_all.html`, ne pas dupliquer le bloc dans la page : le bloc ajouté au catalogue constitue la nouvelle démo.
- Si la page maintient directement ses blocs au lieu d’inclure `_all.html`, ajouter le nouveau bloc avant les autres, avec sa description, en reprenant leur structure locale.
- Si aucune page de démo associée n’existe, créer `demos/demo-<nom-de-la-collection>.html` d’après la démo voisine la plus proche, puis ajouter le lien du header et l’include du `_all.html`.
- Ne jamais quantifier le nombre de variantes dans le texte introductif.

## Vérifier

Avant de terminer :

1. Vérifier que le fichier de l’élément, le `_all.html` et la page de démo sont tous synchronisés.
2. Vérifier l’unicité de l’include, du bloc, de son `id` et du lien du header.
3. Vérifier que le lien pointe vers un `id` réellement rendu dans la page.
4. Vérifier que le bloc, sa description et le bouton `kbd-inline` sont présents, et que le bloc et le bouton occupent tous deux la première position de leur liste.
5. Vérifier que l’ordre complet des boutons du header correspond à l’ordre complet des blocs du catalogue.
6. Exécuter l’audit imposé par `starter-zero-style-compliance` sur les fichiers modifiés.
7. Exécuter le build ou la vérification ciblée pertinente du projet.

Ne pas annoncer l’ajout comme terminé si l’un des trois emplacements manque ou si l’ancre du header est cassée.
