---
name: tilty-pages
description: "Trouver, lire, créer, modifier et supprimer des pages Tilty, avec leurs templates, brouillons, dates, miniatures, tags, URLs et métadonnées SEO."
---

# Pages Tilty

Utilise ce module dès que la demande concerne une page, une URL, un brouillon, une date de publication, une miniature ou des métadonnées SEO. Pour les champs éditoriaux de la page, bascule vers `tilty-structured-content`.

Lis [la fiche du cycle de vie et des métadonnées](references/page-lifecycle-and-metadata.md) avant une création, un changement de template, d’URL, de SEO, de date, de miniature ou une suppression.

## Identifier avant d’écrire

1. `find_pages` recherche par nom, template, SEO ou contenu ; `list_pages` inventorie et filtre les brouillons/tags.
2. `get_page` confirme la page exacte. Le mode compact donne surtout UID, nom, template et `previewUrl` ; demande `standard` ou `full` pour les URLs localisées, le SEO et l’état détaillé.
3. `language_status` confirme les locales avant tout objet SEO localisé.
4. `list_templates` confirme un template ; `list_media` confirme une miniature ; `list_tags` confirme les tags.

Ne devine jamais l’UID, le chemin de template, la locale ou l’URL finale.

## Séparer métadonnées et contenu

- `update_page` modifie nom, template, brouillon, date de publication, miniature, tags et SEO.
- `describe_page_content` puis `update_page_content` modifient les champs Atomic.
- Un changement de source HTML/CSS/JS se fait dans le dépôt local du site, pas avec `update_page`.

Après écriture, relis avec `get_page`. La modification ne publie pas le site.


## Activer ou retirer une formule

Lis [le contrat des formules MCP](../tilty-structured-content/references/formulas.md) avant de remplacer une valeur par une formule, y compris sur le nom, la miniature, les textes SEO et les défauts de modèle ou de structure. Utilise une cellule explicite, conserve la valeur manuelle et vérifie les miroirs ; une chaîne reste littérale.
