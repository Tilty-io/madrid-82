---
name: tilty-attributes
description: Choisir, placer et vérifier les attributs ty-* publics d’un template Tilty, leurs scopes, listes, sélections, propriétés de valeurs et contrôles du mode Édition.
---

# Attributs Tilty

N’invente jamais un attribut. Pars de la source HTML, de [la référence des attributs publics](references/attribute-reference.md), de l’architecture exposée et des diagnostics du parseur.

## Références obligatoires selon le besoin

- [Référence des attributs](references/attribute-reference.md) : toutes les cibles publiques, `ty-bind:*`, booléens, structure et attributs réservés.
- [Scopes, listes et sélections](references/scopes-lists-selections.md) : placement, références directes, types d’items, conditions de rendu et navigation.
- [Structures partagées et fragments ignorés](references/shared-structures-and-ignore.md) : `ty-structure`, `ty-ignore`, `ty-void`, `<title>` et `<meta>`.
- [Propriétés publiques des valeurs](references/public-value-fields.md) : liens, fichiers, médias, pages et sélections.
- [Mode Édition et WYSIWYG](references/wysiwyg-ux.md) : zones éditables, contrôles de liste et métadonnées d’administration.
- [Rafraîchissement partiel](references/partial-refresh.md) : composants JavaScript après édition et usage de `ty-wy-refresh="page"` en dernier recours, toujours pris en charge et non obsolète.

- Utilise seulement une cible documentée et selon sa sémantique exacte.
- N'ajoute jamais `ty-wy-refresh="page"` par précaution ou selon la bibliothèque utilisée. Le WYSIWYG a beaucoup progressé depuis son introduction : reproduis le problème sans cet attribut, vérifie la réinitialisation locale avec `ty-wy:refresh` et documente pourquoi le rechargement complet reste indispensable. Cet attribut n'est ni obsolète ni déprécié ; réévalue un usage existant sans le supprimer systématiquement.
- Aucun identifiant de donnée Tilty en dur dans un template, même vérifié : IDs numériques, UID et `aid` sont interdits dans les expressions, liens et exclusions. Utilise les champs de contenu, la configuration de sélection ou une propriété fonctionnelle documentée ; les attributs HTML `id` restent autorisés pour leurs usages HTML.
- N’ajoute aucun attribut `ty-*` sur `<meta>` ou `<title>` : les métadonnées SEO et sociales sont gérées par le CMS, les balises techniques ou personnalisées restent statiques.
- Pour lier un attribut HTML, ARIA, data-* ou SVG qui n’a pas de cible directe, utilise `ty-bind:nom-attribut="expression"`.
- `ty-attr` est une compatibilité historique dépréciée. Propose sa migration vers un ou plusieurs `ty-bind:*` explicites.
- Dès qu’une forme dépréciée ou supprimée est rencontrée, avertis explicitement : « Attention, cette syntaxe Tilty est obsolète. » Donne la syntaxe observée, la forme moderne lorsqu’elle est certaine, la classification et le caractère automatique ou manuel de la correction.
- Ne réserve pas cet avertissement aux migrations : applique-le aussi pendant une refonte, une tiltyfication, un audit ou une simple modification de template.
- N’écris jamais `ty-wy-edit-aid`, les attributs `*-done`, `ty-aids` ou `ty-iid-*` : ils sont générés par Tilty.
- Avant de régler un clic, lis `references/wysiwyg-ux.md` : `admin.wysiwygClick` règle toutes les occurrences, `ty-wy-clic` surcharge une occurrence, et `ty-wy-edit` désigne la donnée avant l’action. L’absence et `default` sont différents dans le HTML.
- Une expression est relative au scope courant. `ty-scope`, `ty-list`, `ty-selection` et `ty-wy-edit` exigent une référence directe ; `ty-list-item` nomme un type d’item et `ty-selection-item` porte une condition ou le fallback vide.
- Après modification du HTML local, fais construire et synchroniser la source dans Tilty, puis vérifie `source.exists`, `source.sha1`, `tyAttributes` et `analysisAvailable`.
