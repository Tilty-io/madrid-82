# Contenus partagés et `globals`

## Quand utiliser un global

`globals.*` convient lorsqu’une même donnée doit être lue par plusieurs pages ou templates : navigation principale, footer, coordonnées communes, liens sociaux, mentions ou lexique d’interface générique. Un texte de hero, une image d’article ou un CTA propre à une page restent dans la page.

La répétition actuelle d’une valeur ne suffit pas : confirme qu’elle doit rester synchronisée partout et que les usages partagent le même sens.

## Regrouper les traductions par usage

Avant de créer des libellés traduits qui fonctionnent ensemble, reconnais leur usage commun et propose une arborescence lisible sous `globals.translations`. Réutilise un groupe existant si son sens convient ; sinon, nomme le sous-objet d’après l’usage. Évite un dictionnaire entièrement plat et les imbrications sans utilité.

Pour les boutons précédent/suivant de navigation entre articles, propose par exemple :

| Chemin | Type | `fr` | `en` |
|---|---|---|---|
| `globals.translations.pagination.previous` | `text`, `localized=true` | Précédent | Previous |
| `globals.translations.pagination.next` | `text`, `localized=true` | Suivant | Next |

`translations` et `pagination` sont des objets ; les deux champs texte sont localisés. `pagination` illustre un nom fonctionnel, il n’est pas imposé. Consulte `language_status` avant les écritures et traite chaque locale explicitement.

```html
<button type="button" ty-text="globals.translations.pagination.previous">Précédent</button>
<button type="button" ty-text="globals.translations.pagination.next">Suivant</button>
```

Les `ty-text` suivent les chemins retenus, y compris si un autre groupe existant convient. Tilty résout les valeurs dans la langue courante ; n’invente aucun dictionnaire ni mécanisme de traduction JavaScript.

Cette règle guide les propositions de champs, pas une migration automatique. Si des champs sont déjà utilisés, leur migration exige une demande explicite, la préservation de toutes les valeurs et locales et la mise à jour des vraies sources HTML. Le regroupement ci-dessous déplace les nœuds existants ; ne le simule jamais par suppression/recréation.

## Lire la cible et son impact

1. Pars d’une expression exacte `globals.*` ou d’un contexte `tiltyvar`. Si l’expression manque et qu’une inspection du template est nécessaire, appelle `get_template_architecture` avec `includeSource=true` et lis la référence dans ses attributs `ty-*`.
2. Appelle `describe_var` avec l’expression exacte ou le contexte `tiltyvar`.
3. Lis le champ, son type, ses locales, sa valeur et les usages projet retournés.
4. Présente l’impact avec des noms de pages/templates compréhensibles ; garde les UID et fingerprints en interne sauf diagnostic demandé.

`var().champ` est une forme historique normalisée vers `globals.champ`; produis seulement `globals.champ` dans les templates neufs.

`describe_page_content` décrit uniquement les champs et valeurs propres à la page. La lecture et la modification des contenus partagés passent par leurs outils dédiés.

## Modifier une valeur partagée

`update_var` utilise les mêmes opérations que le contenu de page : `set_field`, `append_list_item`, `remove_list_item`, `move_list_item`, `swap_list_items`. Pour insérer, `index` choisit la position ; pour déplacer, fournis `index`, `itemAid` et `toIndex` ; pour permuter, désigne les deux items avec `index`/`itemAid` et `otherIndex`/`otherItemAid`, comme sur une page. Il exige un dry-run et une confirmation d’impact globale :

1. prépare le plus petit patch à partir de `describe_var` ;
2. exécute `dryRun=true` avec l’expression et le `structureFingerprint` exacts, ou le contexte compact inchangé ;
3. montre le résultat et tous les usages affectés ;
4. attends une confirmation explicite de cet impact ;
5. rejoue exactement le plan avec `confirmedGlobalImpact=true` ;
6. redécris la variable et une page représentative de chaque usage important.

Ne présente jamais la confirmation comme locale à la page actuellement ouverte.

## Ajouter un champ global ou ajuster son éditeur

L’ajout de structure est séparé de l’écriture de valeur :

1. appelle `update_global_structure` sans patch pour inspecter la racine, les chemins et le fingerprint ;
2. prépare un ajout compatible, ou `update_field` limité aux métadonnées d’édition du champ existant ;
3. exécute le dry-run ;
4. expose le plan et l’impact projet ;
5. après accord, persiste le même plan avec son `planFingerprint`/fingerprint et `confirmedGlobalImpact=true` selon le contrat retourné ;
6. redécris la structure avant d’écrire la valeur.

Pour passer un texte enrichi complet en texte enrichi simple, conserve `type: text` et utilise `operation: update_field`, la cible exacte, `component: html-editor-simple` et `htmlComponentConfirmedByUser: true` après le choix explicite de l’architecte. La valeur et l’identité du champ sont conservées.

`update_field` ne modifie que les métadonnées d’édition. Pour les défauts, utilise `set_default_value`/`reset_default_value` selon [le parcours des valeurs par défaut](../../tilty-template-development/references/default-values.md), dans un lot séparé des autres opérations. Les contenus globaux existants sont conservés ; `confirmedGlobalImpact=true` confirme le plan exact. `move_field` réordonne un champ dans son parent. Les migrations explicites et suppressions suivent le contrat ci-dessous ; elles ne passent jamais par une suppression/recréation implicite.

## Migrer ou supprimer un champ avec le contrat commun

`update_global_structure` accepte un patch isolé `migrate_field` ou `delete_field`, selon [le contrat commun des champs](../../tilty-template-development/references/shared-structures.md). Les chemins sont relatifs à la racine globale, sans préfixe `globals.`. Les valeurs et défauts, y compris dans les items de liste, utilisent le même moteur de migration que les structures locales et montées. Le renommage conserve les identités et langues ; une conversion numérique exige des `valueMappings` exacts.

Inspecte d’abord la structure sans patch, puis prévisualise avec son `structureFingerprint`. Lis toutes les pages de `inspection` (`inspectionOffset`/`limit`) et les références. Exige `impact.applicable=true`. Les références connues, accès calculés potentiellement concernés, sources indisponibles, collisions et valeurs non mappées bloquent la persistance. Présente aussi les limites de l’inventaire : les consommateurs externes et contenus générés exigent un examen humain.

Après accord explicite sur le plan, son impact global et ces limites, applique avec `planFingerprint`, `confirmedByUser=true`, `confirmedGlobalImpact=true` et `confirmedReferenceLimitations=true`. Pour supprimer des valeurs/défauts, ajoute `allowDataLoss=true` au patch après accord, refais le dry-run et utilise cette nouvelle empreinte. Une transaction et une relecture vérifient le schéma et les valeurs, sans réhydrater les voisins. Relis ensuite les globals et vérifie leurs usages. Aucun envoi de source ni publication.

## Regrouper des champs existants

Après demande explicite, propose le nom technique et le libellé d’un nouvel objet, les enfants exacts et leurs chemins avant/après. Un patch isolé conserve les nœuds existants, leurs types, métadonnées, valeurs et défauts dans toutes les langues, même désactivées. Les repères `aid` sont conservés pour la continuité interne ; ils ne deviennent pas des identités durables. Seuls les nouveaux contenants reçoivent de nouveaux repères aléatoires. Les ancêtres doivent être des objets non localisés ; les collisions et chemins de libellés calculés sont refusés.

```json
{"structureFingerprint":"<empreinte inspectée>","dryRun":true,"structurePatches":[{"operation":"group_fields","parentPath":"translations.search","fields":["empty","followup"],"name":"emptyMessages","label":"Aucun résultat"}]}
```

Le premier aperçu expose les structures et contenus complets avant/après, les consommateurs et les blocages. Ne transmets aucun build avant validation du nom, du lot et du plan par l’utilisateur. Prépare dans les vraies sources deux branches temporaires portant exactement les mêmes liaisons :

```html
<span ty-if="!has(globals.translations.search.emptyMessages)">
  <span ty-text="globals.translations.search.empty">Aucun résultat</span>
  <span ty-text="globals.translations.search.followup">Réessayez</span>
</span>
<span ty-if="has(globals.translations.search.emptyMessages)">
  <span ty-text="globals.translations.search.emptyMessages.empty">Aucun résultat</span>
  <span ty-text="globals.translations.search.emptyMessages.followup">Réessayez</span>
</span>
```

Conserve textes, attributs d’interaction et ordre des enfants. Construis et synchronise le build complet avec `sync_source_files`, son activation humaine et son bail habituels. Inclus tous les consommateurs déjà présents, même les anciens templates de démo sans page ; ne laisse pas une copie source obsolète. `complete` doit confirmer le manifeste entier avant un nouvel aperçu du regroupement. Les chemins directs doivent avoir leur garde exacte ; branches non appariées, accès calculés, parents, contenus générés, références indirectes ou sources invérifiables bloquent l’écriture. Examine également les consommateurs externes, hors du relevé Tilty.

Après approbation du plan exact et de cet examen, rejoue `confirmation.set`. Si `sourceSyncRequired=true`, conserve le bail du build compatible et ajoute au patch `group_fields` son `sourceSync={sessionId,leaseToken,revision}` courant. Ce contrôle reprend l’identité, l’activation humaine, le bail et la révision de la synchronisation habituelle ; il ne synchronise aucun fichier. Garde ce bail jusqu’à la vérification et la synchronisation finale. Toute mutation concurrente de structure, contenu, sources ou consommateurs impose un nouvel aperçu. Une sauvegarde privée précède l’application ; le verrou commun des sources et la vérification atomique des contenus empêchent les écritures partielles. Un échec laisse les contenus précédents et le HTML compatible utilisables.

Relis et compare tous les enfants, valeurs/langues et voisins ; vérifie les pages et leurs interactions. Remplace ensuite les deux branches par les seules liaisons définitives, construis/synchronise et vérifie de nouveau. Conserve le build compatible pour un retour arrière : il fonctionne avec les deux organisations. La restauration d’une sauvegarde exige de vérifier les modifications postérieures pour ne pas les perdre. Rien n’est publié ; ne rejoue pas un regroupement réussi.

## Simplifier un item global en texte enrichi simple

Après inspection par `describe_var` ou `update_global_structure`, appelle `update_global_structure` avec un unique patch `convert_list_item_to_text`, séparé de toute autre modification. Précise l’expression exacte de la liste, son `structureFingerprint`, la variante `itemType` et le mapping ordonné de **tous** ses champs texte. Par exemple :

```json
{"structureFingerprint":"<empreinte inspectée>","dryRun":true,"structurePatches":[{"operation":"convert_list_item_to_text","expression":"globals.translations.contact.headlines","itemType":"headline","parts":[{"field":"text"},{"field":"punctuation","tag":"strong"}]}]}
```

`Contact` et `.` deviennent `Contact<strong>.</strong>`. Les sources restent du texte : les caractères HTML sont échappés, puis seules les balises inline demandées sont ajoutées, sans attributs. Les items conservent leur ordre, leur variante et leurs repères locaux ; les autres champs et variantes restent intacts. L’aperçu montre chaque valeur avant/après dans chaque langue et les valeurs par défaut, sans troncature ni écriture.

Le parcours accepte une liste non localisée appartenant à des objets, dont la variante contient uniquement des textes simples (`input` ou `multiline`) de même localisation. Chaque champ doit apparaître une fois dans le mapping, avec les mêmes langues que les autres champs de son item. Les traductions absentes ou nulles, contenus incompatibles, textes déjà enrichis, listes imbriquées et défauts de conteneur sont refusés ; complète ou prépare ces cas avant de réessayer.

Avant application, adapte les consommateurs par la synchronisation habituelle des sources : liste globale directe, `ty-list-item` de la variante, puis `ty-html="this"`. Les anciennes références aux sous-champs, accès indirects/calculés, sources indisponibles et expressions d’item non prises en charge bloquent la conversion. Une classe calculée depuis `index` reste admise. Le relevé inclut les branches inactives ; il ne couvre pas les usages externes ou le HTML produit depuis les contenus. Examine aussi ces usages et explique cette limite.

Présente toutes les valeurs et langues, le mapping, le choix du texte enrichi simple, les templates/pages concernés et les limites du relevé. Après accord explicite sur cet ensemble, rejoue exactement `confirmation.set`. Un changement concurrent de contenu, structure ou consommateurs impose un nouvel aperçu et un nouvel accord. Une sauvegarde privée précède l’écriture ; son nom est retourné pour une récupération par un administrateur. Si la sauvegarde ou la vérification échoue, la conversion n’est pas appliquée.

Relis ensuite les valeurs avec `describe_var` et vérifie le rendu de chaque usage important. La couleur des `strong`/`b` appartient au template. Aucune source n’est envoyée et aucune publication n’est déclenchée. Ne rejoue pas une conversion réussie.

## Supprimer un champ global obsolète

Utilise `delete_global_field` avec l’expression exacte, par exemple `globals.translations.previous`, et `dryRun=true`. La prévisualisation présente le champ, ses valeurs supprimées (aperçu borné), langues, valeurs par défaut et références connues. Aucun contenu n’est supprimé à cette étape. Une référence au champ, à un parent ou un accès calculé potentiellement concerné bloque l’application, ainsi qu’une source de template indisponible. Seuls les templates certifiés sans fichier source et sans aucune page liée, brouillons compris, sont écartés et listés dans `ignoredUnavailableTemplates` ; ils restent intacts. Une source existante mais vide ou illisible et un usage non vérifiable restent bloquants. Une source disponible est toujours analysée, même sans page liée.

L’inventaire couvre les expressions `ty-*` des templates connus. Il ne prouve pas l’absence d’usages dans du HTML produit depuis les contenus, des sources externes ou d’autres consommateurs dynamiques. Examine ces usages et explique cette limite. Après l’accord explicite sur la cible, la perte de ses valeurs dans toutes les langues, l’impact global et cette limite, rejoue exactement `confirmation.set`. Un changement de structure, de données, de sources ou la réactivation d’un template écarté impose une nouvelle prévisualisation et un nouvel accord.

La suppression retire le champ et ses valeurs, puis vérifie la conservation exacte du reste. Relis ensuite la structure avec `update_global_structure`, les valeurs conservées avec `describe_var`, les références et le rendu des pages concernées. Ne rejoue pas une suppression déjà réussie. Aucune publication n’est déclenchée.

Le parcours accepte les champs d’objet, y compris un objet ou une liste entiers. Il refuse la racine, les champs à l’intérieur des éléments de liste et les cibles sous un conteneur ayant des valeurs par défaut : utilise alors le patch `delete_field` de `update_global_structure` et son plan commun ci-dessus. Il ne déplace ni ne regroupe des champs. Pour `previous` et `next`, prévisualise, confirme, applique et vérifie chaque champ séparément ; le second plan doit refléter le premier résultat.

## Règles de modélisation

- Ne place pas de layout HTML dans un texte riche global.
- Une navigation éditable peut être une liste d’items contenant libellé et lien ; conserve sa structure existante.
- Pour retirer une entrée de navigation, modifie cette liste avec `describe_var` puis `update_var` selon le contrat d’impact global. Il est interdit de masquer l’entrée dans le template avec un ID, un UID, une URL ou un libellé codé en dur ; ne crée pas un champ de visibilité uniquement pour contourner la correction de la liste.
- Un même libellé n’est global que s’il représente la même décision éditoriale sur toutes ses occurrences.
- Les contenus partagés peuvent être localisés ; chaque locale réelle doit être traitée explicitement.
- Une modification globale ne publie pas automatiquement le site.

