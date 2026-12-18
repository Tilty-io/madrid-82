---
name: tilty-site-redesign
description: Encadrer une refonte de site Tilty depuis l’inventaire jusqu’aux templates, contenus, SEO et validation.
---

# Refonte d’un site Tilty

Commence par inventorier les pages, templates, composants récurrents, contenus globaux, médias, routes et contraintes SEO. Sépare ce qui doit rester fidèle, ce qui peut évoluer et ce qui exige une décision utilisateur.

- Définis l’architecture de l’information et les familles de templates avant les champs.
- Avant de générer ou reprendre le HTML des composants, lis [la préparation du HTML éditable](../tilty-template-development/references/editable-html.md).
- Mutualise navigation, footer et lexique générique dans `globals.*`.
- Tiltyfie chaque famille de templates avec le module `tiltyfication`, en justifiant structures et formatages.
- Préserve les URLs utiles ou prépare séparément les redirections ; la migration CEL des templates est encore un workflow distinct.
- Évalue accessibilité, responsive, performance, états vides, formulaires et contenus multilingues.
- Modifie les sources HTML dans leur dépôt, synchronise-les via Tilty et valide chaque template sur des pages représentatives avant publication.
