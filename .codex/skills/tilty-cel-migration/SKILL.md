---
name: tilty-cel-migration
description: Auditer et moderniser les anciennes syntaxes d’expressions de templates Tilty, avec comparaison de rendu et revue des incompatibilités.
---

# Modernisation des expressions de templates

Cette migration concerne les sources HTML d’un site Tilty existant vers le profil d’expressions actuel (CEL sous le capot), pas une migration d’URLs ou de redirections. Lis d’abord `tilty-cel/references/expression-language.md`.

Pour une adaptation du balisage ou du modèle de contenu, applique [la préparation du HTML éditable](../tilty-template-development/references/editable-html.md). Une correction de syntaxe seule n’autorise pas une fusion de champs existants.

1. Appelle `workflow_help` avec `goal=cel_template_migration`, puis `audit_cel_templates`.
2. Traite une seule incompatibilité active à la fois, dans l’ordre des templates et des lignes.
3. Montre la source HTML exacte et classe le cas : `source-rewrite`, `runtime-compatibility`, `architecture-review`, `comparison-state` ou `environment-parity`.
4. Une réécriture automatique n’est acceptable que si la détection et le remplacement sont non ambigus. Ne fais jamais de remplacement global aveugle.
5. Modifie le vrai fichier source local, jamais le DOM rendu ni `htmltemplate.opendata` comme substitut.
6. Fais construire et synchroniser la source dans Tilty, puis vérifie le SHA, les attributs et l’analyse.
7. Si une installation historique est disponible, compare les deux rendus avec la même page, locale, viewport et état. Ignore les écarts de phase purement temporels, mais contrôle leurs invariants stables.

Ne modifie jamais la version historique de référence. Termine le cycle de vérification avant de passer au constat suivant.
