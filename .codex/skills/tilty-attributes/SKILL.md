---
name: tilty-attributes
description: Choisir, placer et vérifier les attributs ty-* publics d’un template Tilty, leurs scopes, listes, sélections, propriétés de valeurs et contrôles du mode Édition.
---

# Attributs Tilty

N’invente jamais un attribut. Pars de la source HTML, de [la référence des attributs publics](references/attribute-reference.md), de l’architecture exposée et des diagnostics du parseur.

## Références obligatoires selon le besoin

- [Référence des attributs](references/attribute-reference.md) : toutes les cibles publiques, `ty-bind:*`, booléens, structure et attributs réservés.
- [Scopes, listes et sélections](references/scopes-lists-selections.md) : placement, références directes, types d’items, conditions de rendu et navigation.
- [Structures partagées et fragments ignorés](references/shared-structures-and-ignore.md) : `ty-structure`, `ty-ignore`, `ty-void` et `<title>`.
- [Propriétés publiques des valeurs](references/public-value-fields.md) : liens, fichiers, médias, pages et sélections.
- [Mode Édition et WYSIWYG](references/wysiwyg-ux.md) : zones éditables, contrôles de liste et métadonnées d’administration.
- [Rafraîchissement partiel](references/partial-refresh.md) : composants JavaScript après édition et usage exceptionnel de `ty-wy-refresh="page"`.

- Utilise seulement une cible documentée et selon sa sémantique exacte.
- Pour lier un attribut HTML, ARIA, data-* ou SVG qui n’a pas de cible directe, utilise `ty-bind:nom-attribut="expression"`.
- `ty-attr` est une compatibilité historique dépréciée. Propose sa migration vers un ou plusieurs `ty-bind:*` explicites.
- Dès qu’une forme dépréciée ou supprimée est rencontrée, avertis explicitement : « Attention, cette syntaxe Tilty est obsolète. » Donne la syntaxe observée, la forme moderne lorsqu’elle est certaine, la classification et le caractère automatique ou manuel de la correction.
- Ne réserve pas cet avertissement aux migrations : applique-le aussi pendant une refonte, une tiltyfication, un audit ou une simple modification de template.
- N’écris jamais `ty-wy-edit-aid`, les attributs `*-done`, `ty-aids` ou `ty-iid-*` : ils sont générés par Tilty.
- Une expression est relative au scope courant. `ty-scope`, `ty-list`, `ty-selection` et `ty-wy-edit` exigent une référence directe ; `ty-list-item` nomme un type d’item et `ty-selection-item` porte une condition ou le fallback vide.
- Après modification du HTML local, fais construire et synchroniser la source dans Tilty, puis vérifie `source.exists`, `source.sha1`, `tyAttributes` et `analysisAvailable`.
