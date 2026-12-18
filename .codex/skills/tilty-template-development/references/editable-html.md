# Préparer un HTML éditable

Applique cette règle dès la génération, l’import, la copie d’un composant, la refonte ou la migration de HTML destiné à Tilty, avant de définir les champs. Elle concerne autant le nouveau HTML que l’adaptation d’une source existante.

## Définir les unités éditoriales

Un texte qui se rédige d’un seul tenant reste dans un seul champ. Les variations de couleur, police, graisse, italique, taille, les retours à la ligne et les éléments HTML séparés ne justifient pas des champs distincts. Ne crée pas de champs « avant », « mot accentué », « après » pour reproduire une composition graphique.

| Exemple | Modélisation |
|---|---|
| « The art of the unhurried day. » | un texte enrichi, avec « unhurried » en italique |
| « Sur les traces du BASAJAUN » | un texte enrichi, avec « BASAJAUN » en gras, stylé dans le composant |
| « Stars Today. Habits Tomorrow. » | un texte enrichi, avec des mises en forme distinctes sur « Today » et « Tomorrow » |
| nom complet ou « anfalova.art » avec deux traitements typographiques | un seul champ, enrichi si nécessaire |
| « Wedding Invitation » sur deux lignes | un seul champ ; la ligne visuelle ne définit pas une donnée |
| « You see the art. We plan the way there. » | une seule accroche enrichie malgré les deux phrases et leurs styles |

Un titre et des paragraphes peuvent aussi former un bloc éditorial unique lorsqu’ils doivent se réécrire ensemble. La proximité visuelle ne suffit toutefois pas à fusionner des contenus indépendants : conserve une séparation justifiée par un usage propre, une réutilisation, une condition ou un comportement distinct. Un lien inclus dans une phrase peut rester dans le texte enrichi ; il n’impose pas à lui seul un champ séparé.

## Porter le formatage dans le texte

Utilise un champ `text` avec `html-editor-simple` pour une mise en forme en ligne avec liens, ou `html-editor` pour un contenu en blocs. Lis [le contrat du HTML riche](../../tilty-structured-content/references/rich-text-and-links.md) pour les balises autorisées et les liens gérés. Un texte sans mise en forme peut rester en texte brut.

Lie le texte enrichi entier avec `ty-html`. Les balises de mise en forme comme `strong`, `em` et `br` restent dans sa valeur ; leur apparence est définie par les styles du composant. N’ajoute ni `class` ni `style` dans la valeur du champ.

```html
<h1 class="hero-title" ty-html="title">Stars <strong>Today.</strong><br>Habits <em>Tomorrow.</em></h1>
```

```css
.hero-title strong { color: #b57726; }
.hero-title em { color: #7051e8; }
```

La personne qui édite doit pouvoir remplacer la phrase et déplacer ses mises en valeur sans reconstruire des fragments de champs. Ne cible pas les mots littéraux ou leur position pour retrouver les styles. Garde les retours automatiques liés à la largeur dans la mise en page ; conserve un `br` seulement si la coupure est éditorialement voulue.

Pour une source importée, adapte seulement le balisage et les styles nécessaires à cette édition continue. Préserve l’apparence, la sémantique, l’accessibilité et les hooks du composant ; son découpage actuel en `span` n’est pas le modèle de contenu. Le texte enrichi ne doit pas englober une grille, des médias ou des contrôles interactifs pour éviter de les modéliser.

## Distinguer formatage et comportement

Une phrase fixe suivie de qualificatifs qui alternent justifie un champ pour la partie fixe et une liste pour les variantes. Par exemple, dans « Imagine et développe des solutions numériques élégantes », « élégantes » appartient à cette liste si le composant le remplace successivement par d’autres qualificatifs. Vérifie le script ou le comportement réel : une capture fixe ne prouve pas cette alternance.

Une animation qui révèle les lettres ou les mots d’un même texte conserve au contraire un champ unique. Les découpages nécessaires à l’effet restent dans la couche de présentation et sont réinitialisés après édition ; ils ne deviennent pas des champs par lettre, mot ou ligne.

## Nommer les champs des modèles interchangeables

Quand tu proposes les champs d’une nouvelle liste ou d’un template importé, repère les rôles éditoriaux communs aux variantes. Utilise le même nom et le même chemin relatif pour les champs équivalents. Par exemple, les modèles `titre1`, `titre2`, `titre3` et `citation` peuvent tous lier leur contenu principal avec `ty-text="texte"`. Le nom du `ty-list-item` et le libellé de chaque modèle décrivent sa présentation. Garde des noms distincts pour les rôles différents dans un même bloc, comme `texte` et `auteur`.

Lors d’un changement de modèle, Tilty associe les champs par leur chemin dans le bloc et conserve leurs valeurs si le type, le format, la localisation et les contraintes du modèle cible les acceptent. Deux champs nommés `titre` et `citation` ne se correspondent pas. Applique cette convention aux champs que tu proposes et traite tout renommage de champs existants à la demande de l’utilisateur.

## Adapter et vérifier

- Lors d’une génération, prévois les unités éditoriales avant de fragmenter le HTML pour le design ou les animations.
- Lors d’un import ou d’une copie, distingue les fragments de présentation des contenus indépendants avant de proposer des champs.
- Lors d’une migration, n’effectue pas de fusion opportuniste des champs existants. Une évolution du modèle doit préserver les valeurs, les langues, les défauts et les références, avec le plan et les confirmations prévus par les outils.
- Vérifie l’édition du texte entier, le déplacement des mises en valeur, un texte plus long et une autre langue si disponible, ainsi que le rendu responsive et les animations concernés.
