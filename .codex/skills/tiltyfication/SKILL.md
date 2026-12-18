---
name: tiltyfication
description: Tiltyfier un HTML source existant sans inventer son code, en choisissant les attributs, expressions de template, structures Atomic et contrôles d’édition exacts.
---

# Tiltyfication HTML-first

Ce module orchestre le travail d’un agent architecte qui a accès au code du site. Il ne remplace pas les références techniques : charge-les avant de modifier la source.

## Références obligatoires

Lis dans cet ordre :

1. [le workflow d’architecture](references/architecture-workflow.md) pour partir de la vraie source et vérifier le résultat ;
2. [la préparation du HTML éditable](../tilty-template-development/references/editable-html.md) pour distinguer contenu, formatage et comportement avant de découper les champs ;
3. [la correspondance HTML vers Atomic](references/html-to-atomic.md) pour choisir le modèle ;
4. [l’exemple complet](references/worked-template.md) pour contrôler la méthode ;
5. les références de `tilty-attributes`, `tilty-cel`, `tilty-structured-content` et `tilty-template-development` correspondant aux fonctionnalités utilisées.

## Invariants

- Ne travaille jamais à partir de suppositions si le HTML, l’architecture, les types, les valeurs ou les diagnostics sont accessibles.
- Préserve le DOM, les classes, l’accessibilité, les hooks JavaScript et les valeurs par défaut non concernés.
- Choisis le plus petit jeu de liaisons et la structure Atomic réellement justifiée.
- Entre les modèles d’une même liste, privilégie un nom de variable polyvalent pour les champs équivalents, comme `texte`, et des noms de modèles descriptifs. Applique la règle aux champs proposés et renomme les champs existants uniquement sur demande.
- Aucun identifiant de donnée Tilty en dur dans le template, ses expressions, styles ou scripts, même vérifié via le MCP. Les références et décisions éditoriales restent dans les données ; applique l’interdiction détaillée dans le workflow d’architecture.
- Une liaison directe est la norme ; une expression de template sert seulement à une transformation prouvée.
- `globals.*` est réservé au contenu dont le partage entre pages/templates est intentionnel.
- Les suggestions de `analyze_template_architecture` sont heuristiques. Corrige-les avec le HTML comme preuve, en préservant `targetAid` et le fingerprint.
- Les choix ambigus de type, composant HTML, localisation, structure ou responsabilité globale doivent être montrés à l’architecte.
- Modifie la source locale, construis, synchronise, analyse et fais une recette représentative. Le transfert MCP utilise `sync_source_files` après confirmation humaine ; la publication reste séparée.
