---
name: tilty-cel
description: Écrire les expressions de template Tilty correctes pour afficher, conditionner, formater les dates/nombres, redimensionner les images et lire les contenus partagés.
---

# Expressions de templates Tilty

Tilty utilise un profil CEL strict comme moteur technique. Route vers ce module d’après l’intention — expression, condition, formatage, redimensionnement, chaîne, collection — même si l’utilisateur ne connaît pas le terme CEL.

Préfère une liaison directe lorsque la valeur métier correspond déjà à la sortie attendue. Ajoute une transformation seulement lorsque le HTML, un exemple de rendu, le type Atomic, le contexte linguistique ou la demande utilisateur prouve qu’un formatage est nécessaire.

Lis [la référence complète du langage d’expressions](references/expression-language.md) avant de produire une expression non triviale. Avant un `format()` de date/nombre ou un `resize()` d’image, lis aussi [les signatures et options exactes](references/format-and-resize.md). L’arité seule ne permet pas de deviner les arguments.

- Pour une image, produis par défaut uniquement `photo.resize(width, height)`. N’ajoute un mode ou un autre argument que si le rendu attendu le prouve explicitement ; en cas de doute, conserve la forme à deux arguments.
- N’infère pas un format depuis le seul nom d’un champ. Compare la valeur source, le rendu attendu et les conventions voisines.
- Pour une date, un nombre, un fichier, une chaîne ou une collection, conserve la valeur typée jusqu’à la dernière transformation utile.
- Déduis le format depuis le template existant lorsqu’il est non ambigu. Sinon, expose l’incertitude au lieu d’inventer.
- Utilise `globals.chemin` pour les contenus réellement partagés entre toutes les pages : navigation, footer, coordonnées communes et lexique d’interface générique comme « Envoyer » ou « Télécharger ».
- Garde dans la page ce qui varie selon la page, même si le nom du champ paraît générique.
- `var().chemin` est une forme historique acceptée en migration ; la forme canonique à produire est `globals.chemin`.
- Utilise `this`, `parent`, `root`, `globals`, `locale` et `index` comme identifiants CEL, sans appels `value`, `locale()` ou `index()`.
- Si le HTML contient `var()`, `value`, `$champ`, `locale()`, `index()`, `.includes()`, `ty-attr`, `db(uid)` ou une compréhension historique, annonce explicitement que la syntaxe Tilty est obsolète avant de proposer une correction.

## Activer ou retirer une formule

Lis [le contrat des formules MCP](../tilty-structured-content/references/formulas.md) avant de remplacer une valeur par une formule, y compris sur le nom, la miniature, les textes SEO et les défauts de modèle ou de structure. Utilise une cellule explicite, conserve la valeur manuelle et vérifie les miroirs ; une chaîne reste littérale.
