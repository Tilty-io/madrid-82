# Patchs d’architecture de template

L’architecture enregistrée décrit le modèle Atomic attendu par un template. Elle complète la source HTML synchronisée ; elle ne remplace pas une correction du HTML ni ne téléverse le template.

## Métadonnées simples du template

`update_template_metadata` modifie uniquement :

- `name` : nom d’affichage non vide ;
- `description` : description éditeur non vide ;
- `hidden` : présence du template dans les choix proposés aux éditeurs.

Identifie le template par UID ou chemin issu de `list_templates`. Cet outil ne renomme jamais le fichier HTML, ne change pas son chemin et ne modifie pas `htmltemplate.opendata`/l’architecture. Il est idempotent et n’utilise pas le workflow de patch/fingerprint ci-dessous. Relis le template après l’appel.

## Lire et analyser

1. `list_templates` résout le chemin exact.
2. `get_template_architecture` fournit structure, miroirs, métadonnées, fingerprint et état de source.
3. `analyze_template_architecture` compare les attributs synchronisés à l’architecture, signale conflits/champs manquants et fournit des suggestions heuristiques.

Conserve `targetAid` et `structureFingerprint`. Si le fingerprint change, redémarre depuis la lecture/analyse.

## Opérations supportées

### `add_field`

Ajoute un champ sous un conteneur objet. Vise le parent par `targetAid` de préférence, ou par chemin exact, et fournis une définition explicite conforme à `atomic-field-types.md`. Utilise cette opération lorsque tu sais mieux que le Guesser quel type, nom, composant ou réglage correspond au HTML.

### `add_list_item`

Ajoute une possibilité d’item sous un champ liste. Le nom d’item respecte les règles structurelles et sa définition décrit les champs réellement présents dans le fragment HTML. Réutilise le `targetAid`/parent proposé par l’analyse quand tu remplaces une suggestion.

### `add_missing_field`

Accepte une suggestion exacte du Guesser pour un champ manquant. Fournis la `suggestion`/`missingField` retournée et préserve son `targetAid`. Ne l’utilise pas si le type, le composant, la localisation ou le nom doivent être corrigés : emploie alors `add_field` ou `add_list_item` avec une définition explicite.

### `update_field`

Modifie un champ existant en conservant son identité. Vise `targetAid` ou le chemin exact. Peut ajuster notamment nom, type, localisation, valeur par défaut, contraintes de type et métadonnées `admin`.

Un changement de type, la conversion d’un objet/liste avec enfants ou une modification incompatible peut masquer/perdre des données. Expose l’impact et utilise `allowDataLoss=true` uniquement après validation de l’exact dry-run.

Pour un champ texte HTML, choisis explicitement `html-editor-simple`, `html-editor` ou `embed-code`. Les éditeurs riches exigent la confirmation spécifique renvoyée par l’outil ; ne confirme pas à la place de l’architecte. Une valeur par défaut scalaire reste un scalaire ou une map locale/`dv`, jamais un DTO Atomic complet.

### `move_field`

Réordonne un champ uniquement dans son parent actuel. Vise le champ puis donne une destination :

- `position="start"` ou `"end"` ;
- index entier ;
- `beforeAid`/`beforePath` ;
- `afterAid`/`afterPath`.

Un déplacement inter-parent n’est pas supporté par cette opération. Ne le simule pas par suppression/récréation sans plan de migration de données.

### `delete_field`

Supprime un nœud de structure, jamais la racine. Le dry-run est obligatoire. Après que l’architecte a confirmé le résultat exact et l’impact sur les contenus, persiste avec `allowDataLoss=true`. Les valeurs historiques peuvent rester stockées mais devenir invisibles jusqu’à une sauvegarde : signale-le.

### `update_mirrors`

Relie un champ Atomic aux métadonnées du modèle de page. Les cibles publiques sont :

- `name` ;
- `thumbnail` ;
- `seo.slug` ;
- `seo.title` ;
- `seo.description`.

Utilise `targetAid` quand disponible ou `dataPath` exact. `thumbnail` doit normalement viser un champ `file` avec `mediaType=image`. Les miroirs SEO devraient viser des scalaires adaptés et localisés lorsque les langues l’exigent. Une page initialise/synchronise ces miroirs lors de son cycle de sauvegarde ; explique l’impact avant de modifier un template utilisé.

## Métadonnées d’administration

Les patchs de champ/item peuvent modifier `admin.label`, `description`, `component`, `readonly`, `displayValueAsLabel`, `displayValueAsLabelPath`, `icon`, `imageuid` et `items`.

- `admin.icon` doit être une clé exacte de `supportedAdminIcons.names` retournée par l’outil, ou vide pour l’effacer ; n’invente pas un nom d’icône.
- `admin.imageuid` doit viser une vraie image de médiathèque prévue comme aperçu d’item.
- `displayValueAsLabelPath` doit viser un enfant compatible du champ/item.
- `select` exige des objets `{value,label}` complets.

Ces métadonnées améliorent l’édition ; elles ne compensent pas une structure ou un HTML incorrect.

## Dry-run et persistance

Le workflow est toujours :

1. lecture/analyse actuelle ;
2. `update_template_architecture` avec `dryRun=true`, fingerprint actuel et patchs exacts ;
3. présentation lisible des ajouts, conversions, déplacements, suppressions, miroirs et avertissements ;
4. confirmation explicite de l’architecte ;
5. même appel avec `dryRun=false` et `confirmedByUser=true` ;
6. nouvelle lecture/analyse et vérification d’une page représentative.

Ne convertis pas automatiquement l’accord sur la tiltyfication générale en accord sur une perte de données, un composant HTML riche ou un miroir de métadonnées.
