# Fiche pratique : `format()` et `resize()`

Lis cette fiche seulement lorsque tu dois formater une date ou un nombre, ou redimensionner une image. Les signatures sont positionnelles : n’invente pas d’argument nommé et n’omet pas un argument intermédiaire.

## Dates

```text
date.format(motif)
date.format(motif, langue)
```

```html
<time ty-text="eventDate.format('d MMMM y')">29 août 2026</time>
<time ty-text="eventDate.format('dd/MM/y')">29/08/2026</time>
<time ty-text="eventDate.format('MMMM d, y', 'en-US')">August 29, 2026</time>
```

Les motifs suivent ICU et leur casse est significative : `M` désigne le mois, `m` les minutes. Motifs courants : `yyyy-MM-dd`, `dd/MM/y`, `d MMMM y`, `EEEE d MMMM y`, `HH:mm`, `h:mm a` et `d MMMM y 'à' HH:mm`.

Symboles acceptés : `G y M L d E c h H m s S a`. Les symboles de fuseau ou timestamp `z Z X x O V v T t` sont refusés, car une date Tilty est civile. Dans un argument CEL délimité par des apostrophes, échappe les apostrophes littérales : `eventDate.format('d MMMM y \'à\' HH:mm')`.

Sans langue explicite, Tilty utilise celle de la page. Un champ date vide formaté produit une chaîne vide. `string(eventDate)` donne la valeur ISO brute ; `format()` donne le texte visible.

## Nombres

```text
number.format('decimal'[, langue])
number.format('percent'[, langue])
number.format('currency', devise[, langue])
number.format('unit', unité[, langue])
number.format(motif[, langue[, devise]])
```

```html
<span ty-text="price.format('currency', 'EUR')">1 234,50 €</span>
<span ty-text="ratio.format('percent')">25 %</span>
<span ty-text="weight.format('unit', 'kilogram')">12,5 kg</span>
```

- `decimal` localise les séparateurs.
- `percent` transforme une proportion : `0.25` devient `25 %`.
- `currency` exige un code ISO 4217.
- `unit` ajoute une unité Unicode sans convertir la valeur.
- Un autre premier argument est un motif DecimalFormat, par exemple `#,##0.00`.

Un champ numérique vide formaté produit une chaîne vide. N’utilise pas `format()` sur un texte.

## Images

La forme canonique est toujours la plus simple :

```text
image.resize(width, height)
```

```html
<img ty-src="photo.resize(1200, 800)" ty-alt="photo.description">
```

Utilise cette forme à deux arguments par défaut. Elle conserve les proportions, n’agrandit pas l’original et fait tenir l’image dans les dimensions demandées. C’est le comportement attendu dans la grande majorité des templates Tilty.

N’ajoute jamais un mode, un fond, une qualité, un format ou le paramètre `absolute` par réflexe. Le nom du champ, les classes CSS, les dimensions demandées ou le ratio apparent ne suffisent pas à justifier une option avancée. En cas de doute, reste à deux arguments.

### Options avancées exceptionnelles

La signature complète existe pour un besoin de rendu explicitement établi :

```text
image.resize(width, height, mode, background, quality, format, absolute)
```

De deux à sept arguments sont acceptés. Après `width` et `height`, les valeurs par défaut sont `mode='scaledown'`, `background='transparent'`, `quality=80`, `format='webp'`, `absolute=true`.

Utilise un troisième argument ou davantage seulement si le HTML, la maquette, une règle du projet ou la demande de l’utilisateur prouve le comportement attendu. Par exemple :

```html
<!-- La maquette exige un recadrage centré dans un cadre de ratio fixe. -->
<img ty-src="thumbnail.resize(400, 300, 'cover')" ty-alt="thumbnail.description">

<!-- La charte exige que le logo tienne dans un cadre blanc exact. -->
<img ty-src="logo.resize(400, 300, 'pad', '#ffffff')" ty-alt="logo.description">
```

| Mode | Proportions | Agrandit | Résultat |
|---|---|---|---|
| `scaledown` | Oui | Non | Tient dans le cadre ; mode par défaut |
| `scale` | Oui | Oui | Tient dans le cadre |
| `cover` | Oui | Oui | Cadre exact avec recadrage centré |
| `coverdown` | Oui | Non | Recadrage limité par l’original |
| `pad` | Oui | Non | Cadre exact avec marges |
| `contain` | Oui | Oui | Cadre exact avec marges |
| `resize` | Non | Oui | Cadre exact, déformation possible |
| `resizedown` | Non | Non | Dimensions limitées par l’original, déformation possible |

Contraintes : dimensions entières positives ; fond `transparent` ou hexadécimal à 6/8 chiffres ; qualité de `1` à `100` ; format `jpg`, `jpeg`, `png`, `webp` ou `gif` ; `absolute` booléen. JPEG, PNG, GIF et WebP sont redimensionnables ; un SVG conserve son URL d’origine. Une image vide produit une chaîne vide.

Ne précise pas explicitement `'scaledown'` : `image.resize(width, height)` l’applique déjà. `cover`, `coverdown`, `pad`, `contain`, `scale`, `resize` et `resizedown` sont des choix exceptionnels à justifier. N’utilise le mode `resize` que si une déformation est réellement souhaitée.
