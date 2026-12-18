---
name: tilty-seo-audit
description: Auditer le SEO d’un site Tilty et installer Google Search Console avec sa vérification, ses sources HTML synchronisées et son lien dans les services externes.
---

# Audit SEO Tilty

Appuie chaque constat sur les données du projet ou le rendu public actuel. Distingue constat, impact, niveau de confiance et correction proposée.

- Contrôle indexabilité, canonicals, langues, statuts HTTP, redirections, sitemap et robots côté site public.
- Vérifie titres, descriptions, hiérarchie Hn, textes alternatifs, ancres, maillage interne, données structurées et duplication par page représentative.
- Identifie ce qui relève des métadonnées de page, du contenu Atomic, du template HTML ou de la configuration serveur.
- Le CMS gère le `<title>` et les balises meta SEO et sociales. Corrige les métadonnées de page avec le patch `seo` de `update_page`, après `get_page` et `language_status`, et la miniature avec les outils de page. N’ajoute aucun attribut `ty-*` sur `<meta>` ou `<title>`, notamment `ty-content` ou `ty-bind:content`, même pour `locale`. Conserve les balises techniques ou personnalisées statiques, sans liaison Tilty.
- Ne propose pas de formatage CEL sans nécessité de rendu. Utilise `globals.*` uniquement pour un contenu véritablement commun.
- Priorise par risque et effort, puis présente les changements avant toute écriture. Publication et redirections restent des actions séparées et explicites.

## Installer Google Search Console

Utilise `workflow_help` avec `goal=google_search_console` et le module `tilty-project`. Cette demande comprend obligatoirement le lien dans les services externes, même si l’utilisateur fournit seulement la balise de vérification.

1. Confirme le projet, l’URL exacte de la propriété Search Console et le code de vérification fourni. Pour une vérification par balise HTML, conserve la balise `google-site-verification` statique dans le `<head>` de l’accueil ou son fragment partagé, sans attribut `ty-*` et sans supprimer les balises d’autres propriétaires. Une propriété de domaine se vérifie par DNS ([aide Google](https://support.google.com/webmasters/answer/9008080?hl=fr)).
2. Suis le workflow des sources HTML : modification locale, build éventuel, synchronisation Tilty et contrôle de la version attendue.
3. Lis `list_external_services`, prévisualise puis applique `upsert_external_service` avec le libellé « Google Search Console », l’URL de la propriété et `withTiltyUserToken=false`. Réutilise une entrée existante et conserve sa visibilité. Relis la liste pour vérifier le lien enregistré.

Rends compte séparément de la balise, de la synchronisation et du lien. Signale ce qui reste à publier ou à valider dans Google ; n’annonce jamais une validation de propriété sans preuve. Les outils d’audit se configurent séparément avec `list_audit_tools` et `update_audit_tools`, uniquement pour les activations demandées.
