---
name: tilty-template-development
description: Développer les vraies sources HTML d’un template Tilty, faire évoluer son architecture avec des patchs sûrs, puis construire, filtrer, synchroniser et vérifier le résultat, notamment lorsque la synchronisation est lente ou encombrée.
---

# Développement de templates

Les fichiers HTML locaux sont la source de vérité. Le MCP inspecte Tilty et son architecture, mais ne téléverse, ne crée et ne synchronise pas ces sources.

Lis [le workflow source/build/synchronisation](references/source-sync-verification.md) avant toute modification de fichier. Lis [la référence `.tiltyignore`](references/tiltyignore.md) si la synchronisation est longue ou encombrée, si des fichiers de développement arrivent dans la sortie, ou si l’utilisateur demande de créer ou modifier ce fichier. Lis [la référence des patchs d’architecture](references/architecture-patches.md) avant `update_template_architecture` ou `update_template_metadata`.

1. Identifie le template réel avec `list_templates` et `get_template_architecture`.
2. Édite le fichier source connecté au projet, avec les conventions de build du dépôt cible.
3. Si le build remplace son dossier de sortie de façon non atomique, suspends la synchronisation pendant le build complet.
4. Ouvre Tilty, connecte le dossier ou le zip de sources si nécessaire, puis laisse la synchronisation appliquer le résultat.
5. Vérifie `source.exists`, `source.sha1`, `tyAttributes` et `analysisAvailable`; un indicateur « actif » ne prouve pas que la synchronisation est terminée.

Quand la synchronisation est anormalement longue, propose d’examiner `.tiltyignore` après avoir vérifié que le bon dossier est synchronisé. N’écris rien sans demande explicite ou accord, puis n’exclus que des chemins inventoriés dont l’inutilité est prouvée ; montre la justification de chaque règle et vérifie le site après synchronisation.

Avant d’installer ce skill dans un projet, suis `INSTALLATION.md` afin de détecter l’ancienne documentation Tilty embarquée sans supprimer les consignes propres au projet.
