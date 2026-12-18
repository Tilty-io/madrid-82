---
name: tilty-seo-audit
description: Auditer le SEO d’un site Tilty à partir de ses pages, templates, contenus rendus, métadonnées et liens.
---

# Audit SEO Tilty

Appuie chaque constat sur les données du projet ou le rendu public actuel. Distingue constat, impact, niveau de confiance et correction proposée.

- Contrôle indexabilité, canonicals, langues, statuts HTTP, redirections, sitemap et robots côté site public.
- Vérifie titres, descriptions, hiérarchie Hn, textes alternatifs, ancres, maillage interne, données structurées et duplication par page représentative.
- Identifie ce qui relève des métadonnées de page, du contenu Atomic, du template HTML ou de la configuration serveur.
- Ne propose pas de formatage CEL sans nécessité de rendu. Utilise `globals.*` uniquement pour un contenu véritablement commun.
- Priorise par risque et effort, puis présente les changements avant toute écriture. Publication et redirections restent des actions séparées et explicites.
