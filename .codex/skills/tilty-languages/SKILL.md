---
name: tilty-languages
description: "Comprendre les locales configurées, actives, désactivées, par défaut et utilisées dans les contenus et métadonnées Tilty."
---

# Langues et locales Tilty

Appelle `language_status` avant toute modification multilingue ou dès qu’une locale n’est pas explicitement connue.

## Lire le statut

- `locales` : toutes les locales configurées ;
- `activeLocales` : locales disponibles pour le site ;
- `disabledLocales` : locales configurées mais désactivées ;
- `defaultLocale` : locale par défaut du projet ;
- `usedLocales` et `languageUsage` : locales réellement présentes dans le SEO ou les contenus ;
- `localizedTemplateFields` : champs de templates déclarés localisés.

« Configurée », « active » et « utilisée » ne sont pas synonymes. Une locale active peut être vide ; une locale désactivée peut encore contenir des données.

## Écrire une valeur localisée

`describe_page_content` ou `describe_var` indique `localized` pour chaque champ. Si vrai, passe une locale réellement configurée dans le patch. N’utilise jamais `dv` comme locale éditoriale : `dv` est une clé de valeur par défaut interne. Une date reste une date civile sans conversion de fuseau.

Les métadonnées de page `seo.slug`, `seo.title` et `seo.description` sont des objets par locale. Une description de média peut être un objet par locale ou une chaîne accompagnée de `locale`.

Avant de proposer des libellés traduits partagés, lis [leur modélisation par usage](../tilty-structured-content/references/shared-globals.md#regrouper-les-traductions-par-usage).

## Liens, sélections et redirections

- Pour un lien de page, l’UID identifie la page ; le rendu choisit l’URL selon le contexte linguistique.
- Pour une redirection vers une page, `targetLocale` est obligatoire et doit correspondre à la langue de la source ; ne te repose pas sur la locale par défaut.
- Une migration de redirections se fait par lot monolingue `sourceLocale`.
- Une sélection de pages stocke une configuration partagée et s’évalue dans le contexte de rendu ; n’invente pas un champ `locale` si son contrat dit de l’omettre ou d’utiliser `dv`.
- Son critère facultatif `filter={path,operator,values}` suit la localisation du champ comparé : `values.dv` pour un champ commun, ou `values.fr`, `values.en`, etc. pour un champ traduit. Cela vaut aussi pour les nombres, booléens, dates, pages et médias. Le patch de la sélection reste non localisé.
- Une langue sans valeur de comparaison rend le critère invalide pour ce rendu, sans repli sur une autre langue. `0` et `false` sont renseignés ; une référence compare l’identité du contenu choisi, indépendamment de son titre traduit.

## Décider

Ne crée pas, n’active pas et ne désactive pas une langue par déduction : `language_status` est en lecture seule et le MCP n’expose pas de mutation de configuration linguistique. Si le besoin dépasse les contenus/SEO localisés, signale l’action humaine nécessaire.

Après écriture, relis toutes les locales touchées et vérifie le `previewUrl`/les URLs résolues quand le slug change.

