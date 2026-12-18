# Contenus partagés et `globals`

## Quand utiliser un global

`globals.*` convient lorsqu’une même donnée doit être lue par plusieurs pages ou templates : navigation principale, footer, coordonnées communes, liens sociaux, mentions ou lexique d’interface générique. Un texte de hero, une image d’article ou un CTA propre à une page restent dans la page.

La répétition actuelle d’une valeur ne suffit pas : confirme qu’elle doit rester synchronisée partout et que les usages partagent le même sens.

## Lire la cible et son impact

1. Utilise `describe_page_content` pour repérer les `varReferences`/références `globals.*` d’un template.
2. Appelle `describe_var` avec l’expression exacte ou le contexte `tiltyvar`.
3. Lis le champ, son type, ses locales, sa valeur et les usages projet retournés.
4. Présente l’impact avec des noms de pages/templates compréhensibles ; garde les UID et fingerprints en interne sauf diagnostic demandé.

`var().champ` est une forme historique normalisée vers `globals.champ`; produis seulement `globals.champ` dans les templates neufs.

## Modifier une valeur partagée

`update_var` utilise les mêmes opérations que le contenu de page : `set_field`, `append_list_item`, `remove_list_item`. Il exige un dry-run et une confirmation d’impact globale :

1. prépare le plus petit patch à partir de `describe_var` ;
2. exécute `dryRun=true` avec l’expression et le `structureFingerprint` exacts, ou le contexte compact inchangé ;
3. montre le résultat et tous les usages affectés ;
4. attends une confirmation explicite de cet impact ;
5. rejoue exactement le plan avec `confirmedGlobalImpact=true` ;
6. redécris la variable et une page représentative de chaque usage important.

Ne présente jamais la confirmation comme locale à la page actuellement ouverte.

## Ajouter un champ global

L’ajout de structure est séparé de l’écriture de valeur :

1. appelle `update_global_structure` sans patch pour inspecter la racine, les chemins et le fingerprint ;
2. prépare uniquement un ajout compatible avec les structures exposées ;
3. exécute le dry-run additif ;
4. expose le plan et l’impact projet ;
5. après accord, persiste le même plan avec son `planFingerprint`/fingerprint et `confirmedGlobalImpact=true` selon le contrat retourné ;
6. redécris la structure avant d’écrire la valeur.

Ce workflow est additif. N’utilise pas `update_global_structure` pour supprimer, renommer, déplacer ou convertir silencieusement un champ partagé.

## Règles de modélisation

- Ne place pas de layout HTML dans un texte riche global.
- Une navigation éditable peut être une liste d’items contenant libellé et lien ; conserve sa structure existante.
- Un même libellé n’est global que s’il représente la même décision éditoriale sur toutes ses occurrences.
- Les contenus partagés peuvent être localisés ; chaque locale réelle doit être traitée explicitement.
- Une modification globale ne publie pas automatiquement le site.

