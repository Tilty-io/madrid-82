# Langage des expressions de template

Tilty utilise un profil strict du Common Expression Language (CEL) sous le capot. Pour travailler sur un template, raisonne d’abord en intention — afficher, conditionner, formater, lier un attribut — puis vérifie que l’expression appartient au profil Tilty ci-dessous.

## Quand écrire une expression

Une référence directe suffit dans la majorité des cas :

```html
<h1 ty-text="title">Titre</h1>
<img ty-src="photo" ty-alt="photo.description">
<a ty-href="cta.link" ty-text="cta.label">Action</a>
```

Écris une expression plus riche seulement pour :

- une condition `ty-if` ou un booléen d’attribut ;
- un choix ternaire de valeur ;
- une comparaison ou une appartenance à une liste ;
- un formatage de date/nombre ou une transformation d’image ;
- une opération de chaîne documentée ;
- une propriété publique documentée d’un lien, média, fichier, page ou résultat de sélection ;
- une navigation relative ou une macro de collection explicitement supportée.

Les attributs structurels `ty-scope`, `ty-list`, `ty-selection` et `ty-wy-edit` exigent une référence directe. N’y place pas d’expression calculée.

## Discipline de types

Le profil est strict : ne compte pas sur une conversion implicite entre texte, nombre, booléen, date, page, lien ou fichier. Utilise `string(x)`, `int(x)`, `double(x)` ou `bool(x)` seulement lorsque cette conversion est intentionnelle et valide pour toutes les valeurs possibles.

```text
price > 0                  # valide si price est numérique
string(quantity) + ' kg'  # conversion explicite
enabled ? label : ''       # les deux branches doivent rester compatibles
```

Évite `price + ' €'`, `count == '3'` ou `enabled == 1`. Un champ vide ou nul doit être testé selon son type et le contrat de la donnée ; n’invente pas une valeur par défaut métier.

## Contextes réservés

- `this` : valeur ou scope courant ;
- `parent` : scope parent immédiat ;
- `root` : racine du contenu de page/variable courant ;
- `globals` : contenu partagé de la variable globale ;
- `locale` : locale courante ;
- `index` : index courant dans une collection lorsque disponible.

Préfère les chemins relatifs au scope courant. `root` et `parent` servent à une dépendance réelle, pas à contourner une structure mal conçue.

## Opérateurs utiles

Le langage accepte les opérateurs CEL usuels du profil exposé : accès `objet.champ`, index de collection/map, parenthèses, négation, arithmétique typée, comparaisons, `&&`, `||`, ternaire `condition ? siVrai : siFaux` et appartenance `valeur in collection`.

Exemples :

```html
<p ty-if="published && title != ''" ty-text="title">Titre</p>
<span ty-text="featured ? 'À la une' : ''"></span>
<div ty-if="locale in ['fr', 'en']">…</div>
```

Une chaîne littérale utilise des apostrophes dans les attributs HTML à guillemets. Échappe une apostrophe littérale selon la syntaxe CEL.

## Fonctions globales autorisées

| Fonction | Arity | But |
|---|---:|---|
| `string(x)` | 1 | conversion explicite vers texte |
| `int(x)` | 1 | conversion explicite vers entier |
| `double(x)` | 1 | conversion explicite vers décimal |
| `bool(x)` | 1 | conversion explicite vers booléen |
| `size(x)` | 1 | taille d’une chaîne ou collection compatible |
| `has(x)` | 1 | test de présence CEL compatible |

N’invente pas une fonction globale depuis JavaScript, PHP, Twig ou un autre moteur.

## Méthodes de chaîne et valeur

Les méthodes réceptrices autorisées et leur nombre d’arguments sont :

- recherche : `startsWith(1)`, `endsWith(1)`, `contains(1)`, `matches(1)` ;
- taille/espaces : `size(0)`, `trim(0)`, `trimStart(0)`, `trimEnd(0)` ;
- casse ASCII : `upperAscii(0)`, `lowerAscii(0)` ;
- casse Unicode/localisée : `uppercase(0)`, `lowercase(0)` ;
- première lettre : `upperFirst(0)`, `lowerFirst(0)` ;
- texte : `replace(2 ou 3)`, `truncate(1 ou 2)`, `wordCount(0)` ;
- rendu : `format(1 à 3)`, `resize(2 à 7)` ;
- navigation de sélection : `prev(0 ou 1)`, `current(0)`, `next(0 ou 1)`.

`matches()` évalue une expression régulière dans les limites de sécurité du runtime. Utilise-le seulement si `startsWith`, `endsWith` ou `contains` ne suffit pas.

`texte.replace(recherche, remplacement)` remplace toutes les occurrences littérales. Le troisième argument limite le nombre de remplacements à un entier positif. Zéro conserve le texte et une limite négative remplace toutes les occurrences.

Lis `format-and-resize.md` avant tout appel `format()` ou `resize()` : leurs arguments sont positionnels et dépendent du type du récepteur.

## Macros de collection

Le profil expose `all`, `exists`, `exists_one`, `filter` et `map`. Elles utilisent la forme CEL avec variable d’itération et expression, par exemple une collection puis deux arguments logiques ; `map` accepte aussi une variante à trois arguments. Ne réemploie pas l’ancienne syntaxe de compréhension `$item in items`.

Les macros peuvent coûter cher et sont soumises aux limites du runtime. Préfère une donnée déjà structurée ou une sélection configurée lorsque le besoin est éditorial, et garde les expressions simples.

## Pages, liens, fichiers et sélections

Ces valeurs ne sont pas des objets de base de données libres. Seules leurs propriétés publiques documentées sont accessibles. Lis `tilty-attributes/references/public-value-fields.md` avant d’utiliser `.meta`, `.href`, `.description`, `.thumbnail`, `.tags` ou une autre propriété.

Dans `ty-href` et `ty-src`, la valeur directe résout généralement la bonne URL. N’ajoute `.href` que lorsque l’URL elle-même est requise comme texte, comparaison ou attribut différent.

## Formes historiques à signaler

N’en produis aucune. Si elles sont observées, annonce « Attention, cette syntaxe Tilty est obsolète. » puis classe la correction :

| Historique | Forme moderne certaine |
|---|---|
| `$field` | `field` |
| `value` | `this` |
| `value.field` | `this.field` |
| `var().field` | `globals.field` |
| `locale()` | `locale` |
| `index()` | `index` |
| `text.includes(x)` | `text.contains(x)` |
| `ty-attr` | un ou plusieurs `ty-bind:*` explicites |

`db(uid)` et la compréhension `$item in items` sont supprimés sans remplacement automatique universel. Leur migration exige de comprendre l’intention et le modèle actuel.

## Validation

Après modification, construis/synchronise le template puis utilise `audit_cel_templates` et `analyze_template_architecture`. Une expression valide syntaxiquement peut encore viser le mauvais type ou le mauvais scope : vérifie le rendu avec valeurs remplies, vides, locales et collections représentatives.
