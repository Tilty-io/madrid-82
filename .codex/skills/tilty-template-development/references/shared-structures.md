# Modifier une structure partagée

`ty-structure` mutualise le schéma, tandis que chaque page conserve ses valeurs. Cette surface est distincte de `globals.*` et `update_global_structure`.

## Courte fenêtre de modification

Après l’examen de la proposition, juste avant la lecture finale servant à préparer puis appliquer le plan, annonce :

> Je vais préparer puis appliquer la modification de structure. Pendant cette étape, évitez de modifier les structures concernées dans Tilty, y compris leurs icônes et leurs libellés. Je vous préviendrai dès que vous pourrez reprendre.

Garde cette fenêtre courte : lecture finale, dry-run, application du seul plan validé et vérification. Ne la laisse pas ouverte pendant une longue discussion ou une attente de décision. Après vérification, annonce explicitement : « La modification de structure et sa vérification sont terminées. Vous pouvez reprendre les modifications dans Tilty. » En cas d’échec ou d’interruption, annonce l’arrêt et la possibilité de reprendre ; ouvre une nouvelle fenêtre lorsque le travail peut continuer. Les réponses `get_shared_structure` et `update_shared_structure` rappellent cette consigne dans `editWindow`.

Un plan périmé reste refusé. Explique simplement qu’une modification simultanée impose d’actualiser le plan, relis et compare les différences, puis reconstruis le dry-run en préservant les changements de l’utilisateur, notamment ses icônes et ses libellés. Son autorisation existante reste valable si la proposition et son impact sont identiques. Redemande un accord uniquement si le plan ou son impact change sensiblement.

## Préparer et vérifier le plan

1. Lis `describe_page_content` ou `get_template_architecture` avec le contexte intact. `fieldOrigins` et `architectureTarget` indiquent `ownerUid`, `ownerPath`, `effectivePath` et la chaîne des montages. Un AID sert seulement à retrouver une cible dans la lecture courante.
2. Appelle `get_shared_structure` avec ce contexte ou l’UID propriétaire vérifié. Sans contexte, `list_shared_structures` permet d’identifier les schémas disponibles. Lis la structure et l’impact sur les templates et pages.
3. Prévisualise `update_shared_structure` avec `dryRun=true`, `structureFingerprint` et les chemins **relatifs au propriétaire**. La chaîne vide désigne sa racine. Ne reporte pas directement le chemin complet de la page.
4. Montre à l’utilisateur l’exact changement, ses consommateurs et la migration des valeurs. Un accord déjà donné pour cet exact plan reste valable ; une portée nouvelle exige un nouvel accord.
5. Enregistre le même plan avec `dryRun=false`, `planFingerprint`, `confirmedByUser=true` et `confirmedSharedImpact=true`. Relis ensuite le propriétaire et les contenus. Un plan obsolète impose un nouveau dry-run ; après une réponse perdue, vérifie le résultat avant de recommencer.

L’outil accepte les ajouts, le réordonnancement dans le même conteneur, `update_field` pour les seules métadonnées éditoriales et `set_default_value`/`reset_default_value` pour les prochaines insertions. Lis [les valeurs par défaut utilisables](default-values.md) avant ces deux dernières opérations. Le renommage, la conversion numérique et le retrait d’un modèle suivent les parcours explicites ci-dessous. Une modification masquée par une autre structure doit cibler cet autre propriétaire.

## Renommer et convertir un champ

Utilise `migrate_field` seul pour renommer un champ ou un modèle d’item, quel que soit son type. La conversion numérique concerne seulement les textes et nombres. `field.varName` renomme le champ sans changer son identité, son icône ni les valeurs. Pour convertir le champ en nombre non localisé, fournis aussi `field.type="numeric"` et `field.localized=false` :

```json
{
  "operation": "migrate_field",
  "targetPath": "pricings.cardPrice.titleH2",
  "field": {"varName": "price", "type": "numeric", "localized": false},
  "valueMappings": [
    {"from": {"fr": "120 €", "en": "€120"}, "to": 120}
  ]
}
```

Le chemin et les valeurs sont illustratifs : reprends ceux de l’inspection. Un premier dry-run sans correspondances inventorie les valeurs à traiter et reste non applicable. `from` doit reprendre exactement la valeur stockée complète, avec toutes ses langues, `dv` et autres clés éventuelles. `to` est un nombre fini ; seul un vide peut explicitement devenir `null`. Il n’y a aucun cast, choix automatique de langue ou remplacement implicite par zéro. Une formule ou une valeur structurée ne peut pas devenir un nombre par ce parcours. Les contraintes numériques restent contrôlées.

Lis **toutes** les pages de `inspection` : reprends `inspection.nextOffset` dans `inspectionOffset`, avec les mêmes patchs et empreintes ; `limit` règle la taille de page. L’empreinte du plan reste identique entre ces pages. L’aperçu fournit `beforeStructure`, le schéma proposé, tous les consommateurs/pages, les empreintes des sources, les valeurs et les défauts avant/après. Une valeur ou un défaut sans correspondance rend `impact.applicable=false` et bloque la sauvegarde, même avec les confirmations. Les défauts des conteneurs du propriétaire suivent la migration ; les défauts des conteneurs appartenant à d’autres structures ou templates sont résolus et migrés dans la même transaction, avec leurs avant/après dans `inspection`. Si leurs autres consommateurs exigent des résultats incompatibles, le plan est refusé. Les références incompatibles et les données déjà présentes au nouveau nom sont refusées. Une simple opération de renommage omet `valueMappings` et conserve les traductions exactement.

Après examen et accord sur l’exact plan, applique avec les deux confirmations et `planFingerprint`, puis relis schéma, contenus et défauts. Adapte les vraies sources par le workflow build/sync habituel ; un prix numérique s’affiche avec `ty-text="price.format('currency', 'EUR')"`. Vérifie les empreintes des sources et le rendu de chaque consommateur dans chaque langue. Ne retire pas une branche de compatibilité tant que tous les consommateurs ne sont pas vérifiés. Ce patch ne synchronise ni ne publie de HTML.

## Supprimer un champ ou un modèle d’item

Utilise `delete_field` seul avec le chemin exact lu chez le propriétaire, par exemple `header.headingFloating.kicker` si ce chemin appartient bien à sa structure. Tous les types de champs et les sous-arbres sont concernés ; la racine reste protégée.

Le premier dry-run inventorie toutes les pages consommatrices, valeurs stockées dans toutes les langues et valeurs par défaut, y compris celles des conteneurs d’autres propriétaires. Lis toutes les pages de `inspection`. `impact.applicable` signale la compatibilité ; `impact.requiresAllowDataLossToPersist` signale l’accord encore nécessaire pour retirer les contenus. Rien n’est écrit pendant cet aperçu.

Présente la suppression exacte et la perte des valeurs/défauts à l’utilisateur. Après son accord explicite, ajoute `allowDataLoss=true` au patch, refais le dry-run puis applique son nouveau `planFingerprint` avec `confirmedByUser=true` et `confirmedSharedImpact=true`. L’accord reste valable si cette nouvelle lecture confirme le même changement et le même impact. Une autre portée demande un nouvel accord. Une référence incompatible, un montage dépendant, une donnée ambiguë ou un plan périmé restent refusés même avec `allowDataLoss=true`.

Le schéma, les valeurs ciblées et les défauts de tous les propriétaires compatibles sont modifiés puis relus dans une même transaction. Un échec annule l’ensemble. Les champs voisins, traductions conservées, repères et ordre restent inchangés. Aucun média n’est supprimé. Relis le schéma et les contenus puis vérifie les pages et adapte le HTML par le workflow source habituel ; aucune source ni publication n’est envoyée par cet outil.

Pour le retrait sans perte d’un modèle d’item inutilisé, omets `allowDataLoss` : toute occurrence, même vide, et tout défaut utile du modèle restent bloquants. Les autres possibilités et leurs valeurs sont conservées exactement.

## Remonter un texte enfant dans son item

Pour passer d’un objet `feature` contenant un seul texte `feature` à un item texte, utilise l’opération dédiée :

```json
{
  "operation": "unwrap_single_field",
  "targetPath": "contentTextImage.features.feature",
  "childField": "feature",
  "component": "html-editor-simple",
  "htmlComponentConfirmedByUser": true
}
```

Ce chemin illustre une cible **à retrouver dans la réponse d’inspection**. Ne le devine pas. Le composant doit être celui du texte enfant, explicitement choisi par l’utilisateur. Regroupe les conversions entre elles, séparément des autres opérations.

La conversion conserve toutes les langues stockées, le HTML, les valeurs vides/nulles, l’ordre et l’identité technique des items extérieurs. Les enfants absents reprennent leur ancien défaut effectif. Les listes absentes ou vides et les autres types d’items sont conservés. Des données supplémentaires ou des références incompatibles bloquent la sauvegarde ; `allowDataLoss` ne remplace pas une migration.

## Remonter une liste enfant dans son item

Un objet contenant une seule liste peut devenir directement cette liste avec la même opération. Par exemple, après inspection du propriétaire :

```json
{
  "operation": "unwrap_single_field",
  "targetPath": "stickyKeysMedias",
  "childField": "slides"
}
```

Ne fournis pas de composant de texte pour une liste. Les possibilités de slides, leurs champs, traductions, médias, valeurs vides/nulles et leur ordre sont conservés. Chaque page garde ses propres contenus ; les autres blocs restent inchangés. Les valeurs par défaut des conteneurs suivent la conversion. Dans le HTML source de cet item, remplace `ty-list="slides"` par `ty-list="this"`, puis construis, synchronise et vérifie tous les consommateurs.

Un défaut structuré d’un conteneur appartenant à un autre propriétaire bloque aussi la conversion s’il conserve l’ancienne forme. Prépare sa migration avec ce propriétaire puis relance le dry-run ; ne supprime pas ce défaut pour contourner le refus.

Si l’enfant porte lui-même un montage partagé (par exemple `read.itemsArticle`), l’audit renvoie `proposal=null` et `blockingMounts` avec le template, le propriétaire, le chemin et la structure montée. Le dry-run indique ces mêmes dépendances. Le parcours actuel ne déplace pas atomiquement la déclaration HTML et son montage : synchroniser `ty-list="this"` avant la migration changerait déjà le montage sur l’ancien schéma, tandis que migrer avant la source enlèverait sa cible. Conserve le conteneur et ses défauts jusqu’à une migration coordonnée des sources et montages. Ne modifie pas la structure `itemsArticle` ni ses usages directs dans les pages article/documentation pour contourner le refus.

Le dry-run analyse les sources synchronisées et tous les consommateurs. Si l’analyse est indisponible ou les montages ne sont plus à jour, résous la raison indiquée puis relance le dry-run. Aucune page n’est sauvegardée partiellement : schéma, valeurs et montages certifiés sont enregistrés ensemble, ou l’ensemble est annulé.

Adapte les vraies sources HTML par le workflow normal de build/synchronisation, par exemple `ty-html="feature"` vers `ty-html="this"` dans la portée de l’item. Vérifie la version synchronisée et le rendu dans chaque langue. Une mutation de schéma ne téléverse aucun template et ne publie pas le site.
