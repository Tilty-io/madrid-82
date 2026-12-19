# Patchs d’architecture de template

L’architecture enregistrée décrit le modèle Atomic attendu par un template. Elle complète la source HTML synchronisée ; elle ne remplace pas une correction du HTML ni ne téléverse le template.

## Métadonnées simples du template

`update_template_metadata` modifie uniquement :

- `name` : nom d’affichage non vide ;
- `description` : description éditeur non vide ;
- `hidden` : présence du template dans les choix proposés aux éditeurs ;
- `icon` : icône du modèle dans l’arborescence Architecture et le menu de choix du modèle. Choisis une clé exacte dans `uxHints.supportedAdminIcons.names`, renvoyé par `get_template_architecture`. La chaîne vide rétablit l’icône de fichier. `list_templates` renvoie le choix enregistré dans `templates[].icon`.

Identifie le template par UID ou chemin issu de `list_templates`. Cet outil ne renomme jamais le fichier HTML, ne change pas son chemin et ne modifie pas `htmltemplate.opendata`/l’architecture. Il est idempotent et n’utilise pas le workflow de patch/fingerprint ci-dessous. Relis le template après l’appel.

## Lire et analyser

1. `list_templates` résout le chemin exact.
2. `get_template_architecture` fournit structure, miroirs, métadonnées, fingerprint et état de source.
3. `analyze_template_architecture` compare les attributs synchronisés à l’architecture, signale conflits/champs manquants et fournit des suggestions heuristiques.

Conserve `targetAid` et `structureFingerprint`. Si le fingerprint change, redémarre depuis la lecture/analyse.

Pour des libellés traduits partagés repérés pendant l’analyse, lis [la référence des contenus partagés](../../tilty-structured-content/references/shared-globals.md#regrouper-les-traductions-par-usage). Leur structure se traite avec `update_global_structure`, séparément de celle du template.

## Opérations supportées

Le stockage ne réduit pas les opérations proposées. Résous le propriétaire avec `fieldOrigins`/`architectureTarget`, puis utilise l’outil correspondant ; les montages et consommateurs sont traités côté serveur. Un champ monté conserve ses valeurs propres à chaque page. Les valeurs de `globals.*` sont, elles, communes au projet.

| Intention | Structure locale | Structure montée | Structure globale |
| --- | --- | --- | --- |
| Lire champs et métadonnées d’édition | `get_template_architecture` | `get_shared_structure` | `update_global_structure` sans patch |
| Créer un champ/modèle d’item | `add_field` / `add_list_item` | Identique | Identique |
| Modifier les métadonnées d’édition | `update_field` | Identique | Identique |
| Réordonner dans le parent | `move_field` | Identique | Identique |
| Migrer nom/valeurs | `migrate_field` isolé | Identique | Identique |
| Retirer champ/valeurs/défauts | `delete_field` isolé | Identique | Identique |

Pour les valeurs, `update_page_content` et `update_var` partagent `set_field`, `append_list_item` avec position facultative, `move_list_item`, `swap_list_items` et `remove_list_item`. Types, langues, lecture préalable, gardes d’item, bornes et readonly restent contrôlés. Les confirmations portent sur l’impact réel : une valeur globale ou un schéma partagé peut toucher plusieurs pages.

Les métadonnées natives d’enregistrement (`name`, miniature, SEO…) gardent leur schéma métier et leurs outils de record. Une clé système n’est pas un champ Atomic à créer ou supprimer. Leurs valeurs et miroirs fonctionnent aussi lorsque le champ de contenu est monté ; le stockage ne justifie aucun détour par le navigateur.

### `set_default_value` et `reset_default_value`

Lis [les valeurs par défaut utilisables](default-values.md) pour le contrat commun des templates, structures partagées et variables globales. Ces opérations règlent les prochaines insertions sans réécrire les contenus existants. Pour les enregistrer, répète le `planFingerprint` du dry-run en plus du fingerprint de lecture et de `confirmedByUser=true`.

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

Supprime un nœud de structure, jamais la racine, avec ses valeurs et défauts dans toutes les pages consommatrices. Le moteur de plan et de transaction est commun aux structures locales et partagées. Lis toutes les pages de `inspection`, présente le résultat exact et la perte des contenus, puis, après accord explicite, ajoute `allowDataLoss=true`, refais le dry-run et persiste son nouveau `planFingerprint` avec `confirmedByUser=true`. Les références et montages incompatibles restent bloquants. Un échec annule toutes les écritures ; les valeurs voisines sont conservées et vérifiées.

### `migrate_field`, `unwrap_single_field` et `group_fields`

Ces opérations isolées utilisent le même contrat que [les structures partagées](shared-structures.md) : chemins relatifs à la racine locale, inspection paginée, valeurs/défauts avant-après et `planFingerprint` exact. `migrate_field` renomme sans recréer les valeurs ou convertit explicitement texte/nombre en nombre non localisé via `valueMappings` complets. Une valeur non mappée bloque le plan. `unwrap_single_field` et `group_fields` suivent leurs protections de données et de sources ; un regroupement exige le `sourceSync` du build compatible terminé. La persistance locale exige `confirmedByUser=true`, sans confirmation d’impact partagé supplémentaire.

### `update_mirrors`

Relie un champ Atomic aux métadonnées du modèle de page. Les cibles publiques sont :

- `name` ;
- `thumbnail` ;
- `seo.slug` ;
- `seo.title` ;
- `seo.description`.

Utilise `targetAid` quand disponible ou `dataPath` exact. `thumbnail` doit normalement viser un champ `file` avec `mediaType=image`. Les miroirs SEO devraient viser des scalaires adaptés et localisés lorsque les langues l’exigent. Une page initialise/synchronise ces miroirs lors de son cycle de sauvegarde ; explique l’impact avant de modifier un template utilisé.

## Métadonnées d’administration

Les patchs de champ/item peuvent modifier `admin.label`, `description`, `component`, `readonly`, `displayValueAsLabel`, `displayValueAsLabelPath`, `wysiwygClick`, `icon`, `imageuid` et `items`.

Pour **Clic WYSIWYG**, utilise le paramètre de patch au premier niveau `wysiwygClick: "default" | "ignore" | "parent"` sur le propriétaire réel du champ. Ce réglage est stocké dans `admin.wysiwygClick` et touche toutes ses occurrences ; l’attribut HTML `ty-wy-clic` permet une exception locale. Lis [les priorités, exemples et étapes de vérification](../../tilty-attributes/references/wysiwyg-ux.md#clic--règle-de-propriété-et-exception-html) avant de choisir entre métadonnée et HTML. Les confirmations et fingerprints du workflow d’architecture restent requis.

- `admin.icon` doit être une clé exacte de `supportedAdminIcons.names` retournée par l’outil, ou vide pour l’effacer ; n’invente pas un nom d’icône.
- `admin.imageuid` doit viser une vraie image de médiathèque prévue comme aperçu d’item. Suis [la recette des vignettes de blocs](../../tilty-media/references/list-item-previews.md) pour la créer et la vérifier dans « Ajouter ».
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
