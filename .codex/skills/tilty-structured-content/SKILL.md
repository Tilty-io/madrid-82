---
name: tilty-structured-content
description: Comprendre les types Atomic et modifier précisément champs, listes, HTML riche, liens, médias, pages, sélections et contenus partagés Tilty.
---

# Contenu structuré Tilty

La structure du template définit le modèle ; les pages portent leurs valeurs ; la variable globale porte les valeurs partagées.

## Références obligatoires selon le besoin

- [Types de champs Atomic](references/atomic-field-types.md) avant de choisir ou écrire une valeur.
- [Patchs de contenu d’une page](references/page-content-patches.md) avant `update_page_content`.
- [Contenus partagés](references/shared-globals.md) avant `describe_var`, `update_var` ou `update_global_structure`.
- [HTML riche et liens gérés](references/rich-text-and-links.md) avant tout champ `html-editor`, `html-editor-simple`, `embed-code` ou lien riche.

- Lis la structure, le contrat de valeur et le contenu actuels avant de proposer un patch.
- Utilise `globals.*` seulement si la même donnée doit servir plusieurs pages ou templates. Navigation, footer et libellés d’action génériques sont de bons candidats.
- Conserve une donnée éditoriale propre à une page dans cette page.
- Respecte types, locales, items de liste, `aid`, fingerprints et composants d’édition existants.
- Pour un contenu global, montre l’impact sur toutes les références trouvées, exécute le dry-run exact et demande une confirmation explicite avant l’écriture.
- Pour ajouter un champ global, inspecte d’abord `update_global_structure` sans patch, puis exécute un dry-run additif. Ne persiste que le plan inchangé avec son fingerprint et `confirmedGlobalImpact=true` après accord explicite.
- Ne transforme pas un contenu HTML riche en structure de mise en page ; les grilles, cartes et blocs appartiennent au template ou aux items de liste.
