---
name: tilty-redirections
description: "Créer, modifier, supprimer ou migrer les redirections Tilty en conservant les langues, les preuves de mapping et les garanties anti-boucle."
---

# Redirections Tilty

Une redirection est une ressource distincte d’une page et de la publication. Elle ne doit pas être créée comme effet secondaire d’un changement de slug sans demande ou plan explicite.

## Redirection unitaire

1. Appelle `list_redirections` si la source peut déjà exister.
2. Choisis `301` pour un déplacement permanent, `302` seulement pour un besoin temporaire documenté.
3. Utilise une source unique sans query ni fragment, par exemple `/ancienne-page`.
4. Cible URL : `targetType=url` et `targetUrl` HTTP(S) ou root-relative.
5. Cible page : appelle `list_pages`, puis passe `targetType=page`, `targetPageUid` exact et `targetLocale` explicite correspondant à la langue de la source.
6. Ajoute `notes` pour la preuve, la raison, la campagne ou la date/condition de revue d’un 302.

`create_redirection` crée ; `update_redirection` exige `redirectionUid` et au moins un champ. Passer `notes=null` efface la note. Relis avec `list_redirections` après écriture.

## Migration en lot

Utilise `migrate_redirections` uniquement pour une migration explicite de site, refonte, crawl, sitemap, analytics ou import de table de redirections. Une redirection quotidienne reste unitaire.

Le lot contient de 1 à 500 `mappings` et une seule `sourceLocale`. Chaque mapping déclare :

- `source` exacte ;
- `confidence=certain|probable|ambiguous` ; seul `certain` peut être appliqué ;
- `notes` non vides donnant la preuve ; pour un 302, la condition/date de revue ;
- `targetType` et la cible correspondante ;
- éventuellement `code`, sinon `defaultCode`.

Pour une page cible, `targetLocale` doit être identique à `sourceLocale`. Sépare un inventaire multilingue en lots distincts.

## Plan puis application

1. `action=plan` avec le lot complet et fondé sur des preuves.
2. Corrige tout mapping incertain, source dupliquée, conflit, auto-redirection, chaîne ou boucle.
3. `allowExistingUpdates=true` seulement si le plan doit modifier explicitement des sources existantes uniques.
4. Présente chaque source, destination, locale, code, note et statut création/mise à jour.
5. Après confirmation explicite, rejoue les arguments exacts avec `action=apply`, `planFingerprint`, `stateFingerprint` et `confirmedByUser=true`.

L’application est atomique et idempotente, mais ne publie pas. Si plan ou application échoue, arrête-toi sur l’erreur exacte : ne contourne pas avec des créations unitaires ou l’interface admin.

## Suppression

Identifie l’UID avec `list_redirections` puis suis le dry-run et la confirmation de `delete_resource`. La suppression ne publie pas automatiquement le changement.

