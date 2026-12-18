# Workflow de tiltyfication d’un HTML existant

## But

Transformer le véritable HTML du projet en template Tilty éditable sans inventer de balise, de champ, de composant, de hiérarchie ou de comportement. Le HTML, les exemples de rendu et les conventions du dépôt sont les preuves ; les suggestions de Tilty restent des hypothèses à valider.

## 1. Lire la source avant de modéliser

1. Localise le fichier source réellement construit, ses includes, composants, styles et scripts.
2. Lis les données statiques présentes dans le HTML : textes, liens, médias, attributs, répétitions, variantes et valeurs par défaut.
3. Identifie les composants JavaScript qui conservent un état ou doivent être réinitialisés après édition.
4. Repère les conventions voisines déjà utilisées dans le projet : noms de champs, structure des listes, composants d’édition et commandes de build.

Ne pars jamais d’une capture seule si le code est accessible. Ne remplace pas le DOM existant par une structure « plus pratique » sans demande explicite. Pour les adaptations locales nécessaires à l’édition d’un texte d’un seul tenant, suis [la préparation du HTML éditable](../../tilty-template-development/references/editable-html.md) en préservant le rendu et les comportements.

## 2. Décider qui possède chaque donnée

Pour chaque valeur visible ou comportement conditionnel, choisis une seule source de vérité :

| Besoin | Propriétaire |
|---|---|
| structure, classes, grille, composant, script | source HTML/CSS/JS |
| texte, lien, fichier ou valeur propre à une page | contenu Atomic de la page |
| navigation, footer ou libellé véritablement partagé | `globals.*` |
| répétition éditoriale interne à une page | champ `list` et item nommé |
| collection d’autres pages avec plusieurs fragments de rendu | champ `selection` et conditions `ty-selection-item` |
| choix automatique d’autres pages | sélection de pages configurée |
| URL, titre et description de recherche | métadonnées SEO de la page |

Un contenu répété visuellement n’est pas forcément global. Un bloc visuel n’est pas forcément un objet. Modélise selon la responsabilité éditoriale, pas selon le seul aspect.

Avant de proposer des libellés traduits partagés, lis [les règles de modélisation par usage](../../tilty-structured-content/references/shared-globals.md#regrouper-les-traductions-par-usage).

### Interdiction absolue : aucun identifiant Tilty en dur dans un template

Ne code jamais un identifiant de donnée Tilty dans la source HTML, une expression `ty-*`, un style ou un script du template : ID numérique, UID de page/média ou `aid`. Un identifiant lu et vérifié via le MCP reste interdit dans le template. Les références de pages et médias sont des valeurs de champs Tilty ; le template utilise leurs liaisons directes.

Cet exemple est interdit :

```html
<a ty-if="link.linkType != 'page' || !(string(link.value) in ['707', '708'])"
   ty-href="link" ty-text="label">Le projet</a>
```

Remplacer les nombres par `htmlpage@707`, une URL ou un libellé codé en dur pour reconnaître les mêmes pages reste interdit. Pour retirer ces entrées de la navigation, décris puis modifie la liste de données concernée avec le MCP, en respectant son contrat de confirmation. Le template conserve une liaison indépendante des pages choisies :

```html
<li ty-list-item="navigationItem">
  <a ty-href="link" ty-text="label">Le projet</a>
</li>
```

Si le besoin réel est de pouvoir masquer temporairement un item, propose un champ explicite de visibilité après vérification de la structure existante et place sa condition sur l’item entier. N’ajoute pas ce champ pour éviter de corriger une liste. Pour une sélection automatique, configure ses critères dans Tilty ; utilise un tag ou une propriété fonctionnelle documentée comme `meta.isIndex` lorsque le besoin le justifie.

Les attributs HTML `id` servant aux ancres, à l’accessibilité ou aux hooks JavaScript restent autorisés : ce ne sont pas des identifiants de données Tilty.

## 3. Choisir la liaison minimale

1. Utilise une cible directe comme `ty-text`, `ty-html`, `ty-src` ou `ty-href` quand elle exprime exactement le besoin.
2. Utilise `ty-bind:nom` pour un attribut HTML, ARIA, `data-*` ou SVG sans cible directe.
3. Introduis `ty-scope` seulement lorsqu’un groupe de champs forme réellement un objet ou simplifie plusieurs chemins cohérents.
4. Introduis `ty-list` seulement pour un nombre d’items éditable ; garde le markup répétable comme enfant direct dans `ty-list-item`.
5. Introduis `ty-selection` seulement pour résoudre une collection d’autres pages ; utilise des `ty-selection-item` conditionnels quand leur type/contenu exige plusieurs fragments HTML.
6. Ajoute une expression de template seulement pour une condition, un calcul, un formatage ou une propriété publique documentée. Une liaison directe reste la règle.

Avant d’écrire, lis les références `attribute-reference.md`, `scopes-lists-selections.md`, `atomic-field-types.md` et `expression-language.md`.

## 4. Préserver les valeurs par défaut

Le contenu statique du HTML sert de valeur par défaut et d’aperçu. Conserve-le dans la balise liée :

```html
<h1 ty-text="hero.title">Un titre réellement présent dans la maquette</h1>
```

Pour une liste, chaque exemple structurel doit rester un vrai item. Pour une sélection, chaque fragment conditionnel et le fallback éventuel doivent provenir du design réel. N’invente pas une valeur éditoriale pour combler une source vide ; signale le manque.

## 5. Modifier la vraie source

- Édite le fichier source connecté au build, pas le HTML rendu dans un dossier généré sauf si le dépôt le définit explicitement comme source.
- Préserve les classes, identifiants, attributs d’accessibilité, hooks JavaScript et ordre du DOM qui ne sont pas concernés.
- N’écris aucun attribut interne Tilty : `*-done`, `ty-wy-edit-aid`, `ty-aids` ou `ty-iid-*`.
- Construis le projet, puis utilise `sync_source_files` après confirmation humaine, ou le dossier connecté dans Tilty. Suis la référence source/build de `tilty-template-development` ; aucun transfert ne publie le site.

## 6. Construire, synchroniser et analyser

1. Exécute la commande de build propre au dépôt.
2. Si la sortie est remplacée de façon non atomique, suspends la synchronisation pendant tout le build.
3. Laisse Tilty synchroniser le résultat complet.
4. Appelle `list_templates` puis `get_template_architecture` ou `analyze_template_architecture`.
5. Vérifie `source.exists`, `source.sha1`, `tyAttributes` et `analysisAvailable`.
6. Traite les champs manquants, conflits et diagnostics un par un.

`analyze_template_architecture` peut proposer une architecture par heuristique. Une suggestion n’est jamais une preuve. Garde son `targetAid` et son fingerprint, corrige les types/composants/noms qui ne correspondent pas au HTML, puis effectue un dry-run avant toute persistance.

## 7. Vérifier comme un architecte

- Compare le DOM source et les styles avant/après : seules les liaisons demandées, leurs valeurs par défaut et les adaptations nécessaires à l’édition du texte doivent changer.
- Vérifie un état rempli, vide, multilingue, une liste à zéro/un/plusieurs items et chaque condition/fallback d’une sélection.
- Vérifie les URLs, textes alternatifs, booléens HTML et attributs ARIA au rendu.
- En mode Édition, teste l’édition inline, l’ajout/suppression/réordonnancement des listes et le rafraîchissement des composants JavaScript.
- Relis l’architecture enregistrée et le contenu d’une page représentative.
- Ne publie pas : la publication est un workflow séparé et explicitement demandé.
