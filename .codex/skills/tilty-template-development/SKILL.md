---
name: tilty-template-development
description: Créer, générer, importer ou adapter les sources HTML d’un template Tilty en préservant les unités éditoriales, faire évoluer son architecture avec des patchs sûrs, puis construire, filtrer, synchroniser et vérifier le résultat, notamment lorsque la synchronisation est lente ou encombrée.
---

# Développement de templates

Avant de générer, importer, copier ou adapter du HTML destiné à Tilty, lis [la préparation du HTML éditable](references/editable-html.md) pour distinguer unités éditoriales, formatage et comportements avant de définir les champs.

Dans les modèles d’une même liste, privilégie un nom de variable polyvalent pour chaque rôle commun, comme `texte` pour un titre, un paragraphe ou une citation. Garde les noms de modèles et les libellés descriptifs. Renomme les champs existants uniquement à la demande de l’utilisateur.

Pour créer une page de connexion, gérer des pages privées, adapter un menu aux visiteurs connectés ou utiliser `Tilty.access`, lis [la référence accès privé](references/private-access.md) et appelle `workflow_help` avec `goal=private_access`.

Les fichiers locaux sont la source de vérité. Après le build, lis le `.tiltyignore` à la racine de sortie et applique ses exclusions avant de préparer le manifeste (voir [la référence](references/tiltyignore.md)). `sync_source_files` transmet les HTML/CSS/JS/assets aux sources de prévisualisation, avec confirmation humaine à quatre chiffres lors de l’activation puis après huit heures sans activité MCP réussie, avec un maximum de vingt-quatre heures après confirmation. La publication reste séparée.

Pour un champ monté par `ty-structure`, lis [les structures partagées](references/shared-structures.md). Inspecte le propriétaire avec `get_shared_structure` ; une copie locale de template ne modifie pas ce schéma partagé.

Les opérations de champs, métadonnées d’édition et contenus gardent les mêmes capacités en local, en structure montée et dans les globals : consulte [la matrice des capacités](references/architecture-patches.md#opérations-supportées). Le serveur résout les consommateurs ; ne demande pas un passage dans le navigateur à cause du stockage.

Avant de créer, modifier ou réinitialiser un défaut de champ ou de bloc, lis [les valeurs par défaut utilisables](references/default-values.md). Un défaut n’est validé qu’après relecture complète et insertion réelle avec vérification des langues, médias de contenu et rendu ; annonce explicitement tout contrôle manquant.

Pour simplifier l’architecture éditoriale ou améliorer ses icônes, libellés et valeurs dans l’arborescence, lis [l’optimisation éditoriale](references/editorial-optimization.md) et appelle `audit_editorial_structures`. Examine le lot avant toute préparation de migration.

Lis [le workflow source/build/synchronisation](references/source-sync-verification.md) avant toute modification de fichier : il définit l'accord initial pour les cycles automatiques, leur regroupement, la conservation du build et la mesure des phases. Lis [la référence `.tiltyignore`](references/tiltyignore.md) si la synchronisation est longue ou encombrée, si des fichiers de développement arrivent dans la sortie, ou si l’utilisateur demande de créer ou modifier ce fichier. Lis [la référence des patchs d’architecture](references/architecture-patches.md) avant `update_template_architecture` ou `update_template_metadata`.

1. Identifie le template réel avec `list_templates` et `get_template_architecture`.
2. Édite le fichier source connecté au projet, avec les conventions de build du dépôt cible.
3. Utilise la commande de build prévue par le projet et garde son dossier de sortie configuré. Si le build remplace ce dossier progressivement, suspends la synchronisation pendant le build complet.
4. Consulte `source_sync_status`, puis suis le transfert MCP décrit dans la référence source/build ; le dossier ou zip connecté dans Tilty reste disponible. Préserve les fichiers distants absents du manifeste. Une autre session du même compte peut être reprise par `request_takeover` puis `confirm_takeover`, après présentation du détenteur et saisie humaine d’un nouveau code ; l’activation générale ne suffit jamais.
5. Vérifie `source.exists`, `source.sha1`, `tyAttributes` et `analysisAvailable`; un indicateur « actif » ne prouve pas que la synchronisation est terminée.

Quand la synchronisation est anormalement longue, propose d’examiner `.tiltyignore` après avoir vérifié que le bon dossier est synchronisé. N’écris rien sans demande explicite ou accord, puis n’exclus que des chemins inventoriés dont l’inutilité est prouvée ; montre la justification de chaque règle et vérifie le site après synchronisation.

Avant d’installer ce skill dans un projet, suis `INSTALLATION.md` afin de détecter l’ancienne documentation Tilty embarquée sans supprimer les consignes propres au projet.

## Activer ou retirer une formule

Lis [le contrat des formules MCP](../tilty-structured-content/references/formulas.md) avant de remplacer une valeur par une formule, y compris sur le nom, la miniature, les textes SEO et les défauts de modèle ou de structure. Utilise une cellule explicite, conserve la valeur manuelle et vérifie les miroirs ; une chaîne reste littérale.
