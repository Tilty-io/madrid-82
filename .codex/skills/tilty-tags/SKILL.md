---
name: tilty-tags
description: "Lire et gérer le catalogue partagé des tags de pages et médias Tilty, leurs traductions, périmètres et impacts de suppression."
---

# Tags Tilty

Les tags sont partagés entre pages et médias. Leur `name` est un identifiant stable ; `labels` contient les libellés traduits affichés aux éditeurs.

## Quand les utiliser

Utilise un tag pour catégoriser durablement des pages ou médias, filtrer `list_pages`/`list_media`, restreindre une sélection éditoriale de pages ou suggérer des médias compatibles. N’utilise pas un tag pour une propriété ponctuelle qui devrait être un champ de contenu.

## Lire

`list_tags` accepte :

- `scope=all|pages|media` ;
- `includeSystem`, vrai par défaut.

Les tags système sont visibles mais verrouillés. Résous toujours les UID par `list_tags` avant de les passer à un autre outil.

## Créer et modifier

`manage_tags(action=create)` accepte `name`, `labels`, `scopePages` et `scopeMedia`. Pour modifier, fournis `action=update`, l’UID exact et au moins un de ces champs. Préserve les traductions non concernées si l’outil attend un objet complet dans le contexte observé.

`update_page.tagUids` et `update_media.tagUids` remplacent la liste complète d’affectations : relis l’existant et renvoie les tags à conserver. Les changements de tags système exigent des droits architecte.

Dans l’architecture :

- un champ `selection` peut définir `allowedTagUids` pour limiter les tags de pages autorisés ;
- un champ `file` peut définir `tagFilterUids` comme suggestions OR de médias.

## Supprimer

Appelle `manage_tags(action=delete, dryRun=true)`. Le résultat décrit les affectations et bloque la suppression si le tag est utilisé par une structure `selection`. Si elle est permise, présente l’impact et attends une confirmation explicite, puis rejoue exactement `uid` et `confirmedName` avec `dryRun=false` et `confirmedByUser=true`.

La suppression détache les affectations page/média et ne doit jamais être déduite d’un simple renommage.

