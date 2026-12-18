# Métadonnées GeoJSON pour la carte

## Mise en service rapide

Un fichier GeoJSON destiné à la carte doit idéalement être une `FeatureCollection` avec un `name` clair et des propriétés régulières dans chaque entité.

Exemple minimal :

```json
{
  "type": "FeatureCollection",
  "name": "Piscicultures",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "NOM": "Station nord",
        "TYPE": "Pisciculture",
        "label": "Station nord"
      },
      "geometry": {
        "type": "Point",
        "coordinates": [2.942587, 42.846181]
      }
    }
  ]
}
```

Les coordonnées doivent être en longitude puis latitude, comme dans GeoJSON : `[lng, lat]`.

Référence complète des champs reconnus :

| Champ | Exemple | Usage sur le site |
|---|---|---|
| `name` à la racine du fichier | `"Zones sensibles"` | Nom général de la collection, utilisé comme libellé de secours. |
| `NOM`, `NAME`, `TYPO`, `label` dans `properties` | `"Zone littorale nord"` | Candidats au titre de la fiche, dans cet ordre de priorité. |
| `TYPO`, `TYPE`, `CATEGORIE`, `CATEGORY`, `CLASS`, `CLASSE`, `NATURE` | `"Zone sensible"` | Catégorisation des lignes et des polygones et génération de la légende. |
| `COLOR`, `COULEUR`, `COLOUR` | `"FF00FF88"` | Couleur de l'entité, avec ou sans transparence. |
| `FILL`, `FILL_COLOR`, `fillColor`, `FILL_COLOUR`, `fillColour` | `"#00FFFF66"` | Autres noms reconnus pour une couleur de remplissage. |
| `label` | `"Zone sensible"` | Texte affiché sur les points et les zones. |
| `description` | `"<p>Texte <strong>important</strong></p>"` | Contenu texte pouvant être formaté en HTML (prise en charge du gras, des liens, de l'italique et des listes). |
| `info_link` | `"https://example.com/fiche"` | Lien cliquable affiché dans la fiche. |
| `info_window_url` | `"https://example.com/integration"` | Contenu externe intégré dans une iframe. |
| `SURF_M2` ou tout champ contenant `surf_m2` | `1512000` | Surface affichée en mètres carrés, sans décimale. |
| `AREA` ou tout champ contenant `area` | `2285000` | Surface affichée en mètres carrés, sans décimale. |
| Tout champ contenant `surf`, `popu`, `perimeter`, `perimetre`, `length` ou `longueur` | `4150.5` | Nombre formaté en français, avec deux décimales au maximum. |
| Tout autre champ de `properties` | `"date_controle": "2026-09-15"` | Donnée libre affichée automatiquement si sa valeur n'est pas vide. Le nom du champ est conservé sans traduction. |

Tous les noms placés dans `properties` sont détectés sans tenir compte des majuscules et minuscules : `NOM`, `Nom` et `nom` sont équivalents, comme `INFO_LINK`, `Info_Link` et `info_link`. Il est néanmoins préférable de conserver une graphie régulière dans le fichier. Si plusieurs variantes du même nom coexistent, la première rencontrée est utilisée.

En dehors des métadonnées cartographiques décrites dans le tableau, aucun vocabulaire métier n'est imposé. Les propriétés libres ne doivent être ajoutées que si elles correspondent réellement aux données à présenter.

### Exemple complet des métadonnées principales

```json
{
  "type": "FeatureCollection",
  "name": "Zones sensibles",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "nom": "Zone littorale nord",
        "Type": "Zone sensible",
        "Label": "Zone sensible",
        "Description": "<p>Accès réglementé. <strong>Consulter les consignes</strong>.</p>",
        "couleur": "FF00FF88",
        "Info_Link": "https://example.com/zone-littorale-nord",
        "info_window_url": "https://example.com/integration/zone-littorale-nord",
        "surface_m2": 1512000,
        "perimetre": 4960.25,
        "date_controle": "2026-09-15",
        "niveau_vigilance": "Élevé"
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[
          [2.942, 42.846],
          [2.946, 42.846],
          [2.946, 42.849],
          [2.942, 42.849],
          [2.942, 42.846]
        ]]
      }
    }
  ]
}
```

Dans cet exemple, `Label` inscrit « Zone sensible » sur la zone, `Description` enrichit la fiche au clic et `couleur` applique un remplissage magenta semi-transparent. Les variantes de casse démontrent qu'elles sont toutes reconnues. Les propriétés libres `date_controle` et `niveau_vigilance` apparaissent dans la fiche sans renommage. Le contour reste opaque et visible ; les teintes très claires sont automatiquement assombries pour le contour.

### Organiser le panneau des couches

Dans la liste Tilty des couches, ajouter un élément de type `groupe`, saisir son intitulé, puis placer juste après les couches à ranger dans ce groupe.

- Le groupe contient toutes les couches qui le suivent.
- Un nouveau groupe termine le groupe précédent.
- Les couches placées avant le premier groupe restent directement visibles dans le panneau.
- Les groupes sont fermés par défaut.
- Ouvrir ou fermer un groupe ne change pas la visibilité des couches sur la carte.

### Résultat dans la fiche au clic

- Le titre de la couche apparaît en tête de fiche.
- Le titre de l'entité est recherché dans `NOM`, `NAME`, `TYPO`, puis `label`, sans tenir compte de la casse.
- Les propriétés non vides alimentent les lignes de détail, à l'exception de `NAME`, `NOM`, `TYPE`, `LABEL`, `COLOR`, `COLOUR` et `COULEUR`. La comparaison ne tient pas compte de la casse.
- `description` est rendue comme du HTML éditorial nettoyé, quelle que soit la casse utilisée pour nommer le champ.
- `info_link` reste affiché sous la forme d'un lien et `info_window_url` ouvre la fenêtre d'information intégrée.

Le masquage concerne uniquement l'affichage dans les lignes de détail. Il ne retire aucun champ du GeoJSON et ne désactive pas son usage pour le titre, la légende, les couleurs ou les libellés cartographiques.

Checklist avant livraison :

- Le fichier est un `.geojson` valide.
- Les géométries sont en WGS84 longitude/latitude.
- Chaque feature a un objet `properties`, même vide.
- Les champs de nommage sont cohérents entre les entités.
- Les champs catégoriels restent lisibles et n'ont pas des centaines de valeurs différentes.
- Les champs couleur, s'ils existent, contiennent des couleurs CSS valides, idéalement au format hexadécimal `RRGGBB` ou `RRGGBBAA`, avec ou sans `#` (`2f80ed`, `ff00ff88`).
- Les champs d'URL, s'ils existent, contiennent des URLs absolues `https://` valides.
- Les informations qui doivent apparaître dans les lignes de détail n'utilisent pas un nom de champ masqué.
- Le fichier est aussi léger que possible pour un affichage rapide.
- Les groupes et les couches sont placés dans l'ordre souhaité dans Tilty.

---

## Détail technique

### Structure acceptée

La carte accepte les géométries GeoJSON suivantes :

| Type GeoJSON | Rendu sur la carte |
|---|---|
| `Point`, `MultiPoint` | Cercles, avec le texte de `label` lorsqu'il est renseigné. |
| `LineString`, `MultiLineString` | Lignes. |
| `Polygon`, `MultiPolygon` | Surfaces colorées avec contour et texte de `label` lorsqu'il est renseigné. |

Les fichiers peuvent contenir plusieurs familles de géométries. La carte crée alors les sous-couches nécessaires et filtre leur rendu par type : les points restent des cercles, les lignes ne sont jamais remplies comme des surfaces et les polygones ne génèrent pas de marqueurs sur leurs sommets.

### Exemple de rivière avec une `LineString`

Une rivière peut être représentée par une succession de coordonnées. La carte relie les points dans leur ordre et arrondit les jonctions pour produire un tracé continu.

```json
{
  "type": "Feature",
  "properties": {
    "NOM": "Rivière de démonstration",
    "description": "<p>Cette ligne simule le tracé sinueux d'une rivière.</p>",
    "TYPE": "Cours d'eau sinueux",
    "COLOR": "#1971C2",
    "longueur": 6300,
    "usage": "Démonstration"
  },
  "geometry": {
    "type": "LineString",
    "coordinates": [
      [2.910, 42.849],
      [2.925, 42.852],
      [2.943, 42.847],
      [2.961, 42.853],
      [2.982, 42.849]
    ]
  }
}
```

- `LineString` relie les coordonnées sans fermer la forme ni créer de surface.
- `TYPE` fournit la catégorie affichée dans la légende.
- `COLOR` définit la couleur du trait.
- `description` explique le tracé dans la fiche ouverte au clic.
- `longueur` est automatiquement formaté comme un nombre dans la fiche.

### Nom de couche

Le champ racine `name` sert de nom de secours. Il peut être utilisé pour identifier ou nommer une couche lorsque le CMS ne fournit pas déjà un titre explicite.

```json
{
  "type": "FeatureCollection",
  "name": "Herbiers 2022",
  "features": []
}
```

Dans Tilty, le titre et la description renseignés sur la couche restent prioritaires pour l'interface.

### Titre de fiche

Quand l'utilisateur clique une entité, la carte cherche automatiquement un champ de titre dans cet ordre :

1. `NOM`
2. `NAME`
3. `TYPO`
4. `label`

Si aucun de ces champs n'existe, le titre de la fiche retombe sur le nom de la couche.

### Champs affichés dans la fiche

Les champs `properties` non vides sont affichés dans la fiche d'information au clic, sauf les champs masqués suivants. La comparaison de leur nom ne tient pas compte des majuscules et minuscules.

| Champs masqués | Usage conservé |
|---|---|
| `NAME`, `NOM` | Titre de la fiche. |
| `TYPE` | Catégorisation des lignes et des polygones et génération de la légende. |
| `COLOR`, `COLOUR`, `COULEUR` | Symbologie issue du GeoJSON. |
| `LABEL` | Texte affiché sur les points et les zones. |

Ce filtrage porte uniquement sur les lignes de détail générées pour l'interface. Les propriétés restent présentes dans les données, les exports et les autres traitements de la carte.

À l'exception de `description` et `info_link`, qui ont un affichage dédié, le nom de chaque champ est présenté comme dans le GeoJSON. Il n'est ni traduit ni interprété, et ses `_` sont conservés. Quand plusieurs graphies ne diffèrent que par leur casse, la première rencontrée dans le fichier sert de libellé commun.

Les champs contenant `surf_m2` ou `area` sont formatés en mètres carrés. Les champs contenant `surf`, `popu`, `perimeter`, `perimetre`, `length` ou `longueur` sont formatés comme nombres. Ce formatage concerne uniquement la valeur et ne modifie jamais le nom du champ. Tous les autres champs sont affichés comme du texte. Les valeurs absentes, `null` ou vides ne produisent pas de ligne dans la fiche.

### Description HTML

Le champ `description` accepte toutes les variantes de casse comme `Description` et `DESCRIPTION`. Son contenu est nettoyé avant affichage.

Les balises éditoriales autorisées sont `p`, `br`, `strong`, `b`, `em`, `i`, `u`, `ul`, `ol`, `li`, `code` et `a`. Les attributs sont retirés, sauf les liens `href` utilisant `http`, `https`, `mailto` ou `tel`. Les scripts, styles, iframes, objets, SVG et autres contenus exécutables sont supprimés.

### Liens et fenêtres d'information

Deux champs optionnels permettent d'ajouter des contenus externes aux fiches d'entités :

| Champ | Effet |
|---|---|
| `info_link` | Ajoute une propriété `Lien` dans la fiche. La valeur est affichée comme lien cliquable ouvrant dans un nouvel onglet. |
| `info_window_url` | Ajoute une iframe dans la fiche d'information quand l'utilisateur clique l'entité. |

Leur nom est détecté sans tenir compte de la casse.

Les valeurs doivent être des URLs absolues en `https://`. Les URLs `http://` et les chemins relatifs ne sont pas pris en charge.

Pour intégrer une vidéo YouTube dans la fenêtre iframe, utiliser une URL d'embed en `https://`, par exemple `https://www.youtube-nocookie.com/embed/VIDEO_ID`. Les URLs de lecture comme `https://www.youtube.com/watch?v=VIDEO_ID` ou `https://youtu.be/VIDEO_ID` ne sont pas recommandées pour ce champ.

Exemple :

```json
{
  "type": "Feature",
  "properties": {
    "NOM": "Vidéo SIG",
    "TYPE": "Vidéo",
    "info_link": "https://www.youtube.com/watch?v=WpoSofhf9Y0",
    "info_window_url": "https://www.youtube-nocookie.com/embed/WpoSofhf9Y0"
  },
  "geometry": {
    "type": "Point",
    "coordinates": [2.942587, 42.846181]
  }
}
```

Si `info_window_url` pointe vers un site externe, l'affichage dans l'iframe de la fiche dépend aussi des règles de sécurité du site cible. Certains sites interdisent volontairement l'intégration en iframe.

Le site ne peut pas corriger un lien GeoJSON qui ne fonctionne pas ou qui ne fonctionne plus. Il ne peut pas non plus adapter le responsive du contenu distant affiché dans l'iframe de la fiche : si la page cible n'est pas prévue pour ce format, son rendu peut être inconfortable.

### Légende et couleurs

Pour les lignes et les polygones, la carte cherche un champ catégoriel afin de colorer automatiquement les entités et produire une légende.

Priorité des champs :

1. `TYPO`
2. `TYPE`
3. `CATEGORIE`
4. `CATEGORY`
5. `CLASS`
6. `CLASSE`
7. `NATURE`

La priorité est appliquée sans tenir compte de la casse du nom réellement utilisé dans le fichier.

Le champ est retenu s'il contient entre 2 et 64 valeurs distinctes.

Si aucun champ prioritaire n'est trouvé, la carte peut choisir un autre champ textuel, à condition qu'il ne ressemble pas à un identifiant technique (`id`, `code`, `numero`, `num_`, `fid`) et qu'il contienne entre 2 et 24 valeurs distinctes.

Sans champ catégoriel exploitable, la couche utilise une symbologie simple avec une seule couleur.

La carte cherche automatiquement un champ couleur dans les propriétés des entités. Si aucun champ couleur valide n'est présent, elle utilise la palette du thème.

Priorité des champs couleur :

1. `COLOR`
2. `COULEUR`
3. `COLOUR`
4. `FILL`
5. `FILL_COLOR`, `fillColor`
6. `FILL_COLOUR`, `fillColour`

Ces noms sont également détectés sans tenir compte de la casse.

Les valeurs doivent être des couleurs CSS valides, par exemple `#2f80ed`, `2f80ed`, `ff00ff88`, `rgb(47, 128, 237)` ou `red`.

Les formats hexadécimaux sont acceptés avec ou sans `#`, en majuscules comme en minuscules : `FF00FF`, `ff00ff`, `FF00FFFF` et `ff00ff88` sont donc valides. Le format `RRGGBBAA` ajoute un canal alpha : `FF00FFFF` est opaque, tandis que `FF00FF88` produit environ 53 % d'opacité. Cette transparence se combine avec l'opacité générale choisie pour la couche.

| Exemple | Résultat |
|---|---|
| `FF00FF` ou `#FF00FF` | Magenta opaque. |
| `FF00FFFF` ou `#FF00FFFF` | Magenta opaque avec canal alpha explicite. |
| `FF00FF88` ou `#FF00FF88` | Magenta semi-transparent, environ 53 % d'opacité. |
| `00000000` ou `#00000000` | Remplissage totalement transparent, contour noir opaque. |
| `FF000000` ou `#FF000000` | Remplissage rouge totalement transparent, contour rouge opaque. |

Les polygones utilisent toujours un contour opaque obtenu à partir de leur couleur, sans son canal alpha. Lorsque la couleur du remplissage est très claire, le contour est automatiquement assombri en conservant sa teinte. Les couleurs déjà suffisamment contrastées restent inchangées. Ce contour reste visible indépendamment de l'alpha du remplissage. Si aucune couleur GeoJSON exploitable n'est disponible, la couleur `base-content` du thème est utilisée comme solution de secours.

Effet sur le site :

| Cas | Effet |
|---|---|
| Champ catégoriel + champ couleur | La légende reste basée sur les catégories, avec les couleurs fournies par le GeoJSON quand elles sont valides. |
| Champ couleur sans catégorie | Les entités peuvent être colorées directement par leur champ couleur. |
| Aucun champ couleur valide | La palette automatique du thème est utilisée. |
| Valeur couleur invalide | La carte revient à la couleur automatique pour l'entité ou la catégorie concernée. |

### Libellés des points et des zones

La propriété `label` est affichée comme texte sur les géométries de type `Point`, `Polygon` et `MultiPolygon`. Son nom est détecté sans tenir compte de la casse : `label`, `Label` et `LABEL` sont donc équivalents.

Les valeurs doivent rester courtes pour préserver la lisibilité de la carte, idéalement 24 caractères maximum. Les lignes ne reçoivent pas de libellé.

### Affichage dans le panneau des couches

Chaque couche affiche son titre, sa commande d'opacité et son bouton de visibilité. Quand la légende est dépliée, la description éventuelle est suivie directement des éléments de légende.

Le nom technique du champ utilisé pour construire la légende, par exemple `NOM`, n'est pas affiché. Le poids du fichier GeoJSON n'apparaît pas non plus dans ce panneau.

La liste `layers` accepte deux types d'éléments :

- `layer`, un objet contenant la configuration d'une couche ;
- `groupe`, une valeur texte simple utilisée comme intitulé d'une section repliable.

```html
<div ty-list="layers">
    <div ty-list-item="groupe" ty-text="value" data-map-layer-group>
        Périmètres et activités
    </div>

    <div ty-list-item="layer" data-map-layer>
        <!--- Configuration de la couche. -->
    </div>
</div>
```

Le catalogue est lu dans l'ordre du HTML. Chaque marqueur `[data-map-layer-group]` ouvre une nouvelle section et rattache les couches suivantes à cette section. Les groupes sans couche ne sont pas affichés. La collection métier des couches reste indépendante de cette organisation visuelle.

### Champs gérés dans le CMS

Certains éléments affichés par le site ne viennent pas du GeoJSON mais de la configuration de la couche dans le CMS Tilty :

| Donnée CMS | Effet |
|---|---|
| Identifiant de couche | Identifiant stable de la couche, idéalement déduit automatiquement du fichier média Tilty. |
| Fichier GeoJSON | Média `.geojson` chargé par la carte. |
| Visible par défaut | Affiche la couche au chargement si l'option est activée. |
| Titre de couche | Titre visible dans l'interface. |
| Description de couche | Description visible dans l'interface. |
| Groupe de couches | Texte simple qui crée une section repliable pour les couches suivantes. |

Ces valeurs sont destinées à être renseignées ou déduites dans Tilty. Les attributs techniques utilisés par le template restent internes au site et ne sont pas l'interface de travail des intégrateurs GIS.
