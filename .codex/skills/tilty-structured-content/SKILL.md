---
name: tilty-structured-content
description: Comprendre les types Atomic et modifier précisément champs, listes, HTML riche, liens, médias, pages, sélections et contenus partagés Tilty.
---

# Contenu structuré Tilty

La structure du template définit le modèle ; les pages portent leurs valeurs ; la variable globale porte les valeurs partagées.

## Références obligatoires selon le besoin

- [Types de champs Atomic](references/atomic-field-types.md) avant de choisir ou écrire une valeur.
- [Patchs de contenu d’une page](references/page-content-patches.md) avant `update_page_content`.
- [Contenus partagés et traductions regroupées par usage](references/shared-globals.md) avant de proposer des libellés partagés ou d’utiliser `describe_var`, `update_var` ou `update_global_structure`.
- [HTML riche et liens gérés](references/rich-text-and-links.md) avant tout champ `html-editor`, `html-editor-simple`, `embed-code` ou lien riche.
- [Valeurs par défaut utilisables](../tilty-template-development/references/default-values.md) avant de préparer les contenus initiaux d’un champ ou d’un bloc, y compris ses objets et listes imbriqués. Vérifie une insertion réelle dans chaque langue ; un nombre d’items seul ne valide pas leur contenu.

- Lis la structure, le contrat de valeur et le contenu actuels avant de proposer un patch.
- Utilise `globals.*` seulement si la même donnée doit servir plusieurs pages ou templates. Navigation, footer et libellés d’action génériques sont de bons candidats.
- Conserve une donnée éditoriale propre à une page dans cette page.
- Respecte types, locales, items de liste, `aid`, fingerprints et composants d’édition existants.
- Pour un contenu global, montre l’impact sur toutes les références trouvées, exécute le dry-run exact et demande une confirmation explicite avant l’écriture.
- Pour regrouper des champs frères existants, utilise le patch isolé `group_fields` selon [le parcours coordonné des sources et contenus](references/shared-globals.md#regrouper-des-champs-existants). Fais valider le nom proposé et le lot ; synchronise d’abord le HTML compatible, puis applique le plan vérifié et synchronise les chemins définitifs. Ne supprime/recrée jamais les enfants.
- Pour ajouter un champ global ou ajuster ses métadonnées d’édition, inspecte d’abord `update_global_structure` sans patch, puis exécute un dry-run. Un passage de `html-editor` à `html-editor-simple` est un changement de `component`, pas de type. Ne persiste que le plan inchangé avec son fingerprint et `confirmedGlobalImpact=true` après accord explicite.
- Pour retirer un champ global obsolète, utilise `delete_global_field` selon [le parcours de suppression](references/shared-globals.md#supprimer-un-champ-global-obsolète). Présente la cible, toutes les langues concernées et les limites de recherche avant confirmation ; ne simule jamais un déplacement.
- Pour simplifier un item global objet en texte enrichi simple, utilise le patch `convert_list_item_to_text` de `update_global_structure` selon [le parcours de conversion](references/shared-globals.md#simplifier-un-item-global-en-texte-enrichi-simple), avec mapping complet, aperçu de toutes les langues et confirmation explicite.
- Ne transforme pas un contenu HTML riche en structure de mise en page ; les grilles, cartes et blocs appartiennent au template ou aux items de liste.

## Activer ou retirer une formule

Lis [le contrat des formules MCP](references/formulas.md) avant de remplacer une valeur par une formule, y compris sur le nom, la miniature, les textes SEO et les défauts de modèle ou de structure. Utilise une cellule explicite, conserve la valeur manuelle et vérifie les miroirs ; une chaîne reste littérale.
