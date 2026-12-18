# Source, build, synchronisation et vérification

## Séparation des responsabilités

- Le dépôt du site contient les sources HTML/CSS/JS et sa chaîne de build.
- Tilty synchronise la sortie/source selon la configuration du projet.
- Le MCP lit l’état synchronisé et l’architecture ; il ne crée, ne téléverse et ne synchronise pas les fichiers source de template.

Une modification d’architecture MCP seule ne « tiltyfie » pas le fichier HTML. Une modification locale non construite/synchronisée n’est pas visible par l’analyse MCP.

## Trouver la vraie source

Lis les instructions du dépôt, la configuration du bundler et les includes. Distingue :

- fichier source éditable ;
- fragment/composant inclus ;
- sortie générée ;
- dossier/zip connecté à Tilty.

Édite le niveau canonique le plus proche du composant concerné. Ne patch pas simultanément source et sortie générée sauf workflow explicite du dépôt.

## Construire sans état intermédiaire

Exécute la commande documentée du projet. Si le build vide/remplace le dossier de sortie avant de le remplir, suspends la synchronisation Tilty pendant toute l’opération ou utilise le mécanisme atomique prévu par le projet. Sinon Tilty peut observer temporairement des templates absents/incomplets.

Ne déduis pas la réussite d’un build de son seul code de sortie : contrôle les fichiers attendus et les erreurs/warnings pertinents.

## Synchroniser

Si le dossier/zip n’est pas connecté, l’action humaine est de l’ouvrir dans Tilty et de choisir la source correcte. Si une connexion existe, laisse-la traiter le build complet. Un indicateur « actif » signifie que le mécanisme tourne, pas nécessairement que le dernier octet a été importé.

Le MCP peut fournir `humanActions` et un workflow `template_source_files`; suis-les plutôt que d’inventer un endpoint d’upload.

Si l’inventaire est long ou noyé dans des fichiers qui ne servent pas au site livré, vérifie d’abord que le bon dossier est synchronisé, puis lis [la référence `.tiltyignore`](tiltyignore.md). Propose seulement des exclusions précises et prouvées ; un motif large non vérifié peut retirer un template ou un asset nécessaire.

## Vérifier côté MCP

Après synchronisation, appelle `list_templates` puis `get_template_architecture` ou `analyze_template_architecture` et vérifie :

- `source.exists` : le fichier synchronisé existe réellement ;
- `source.sha1` : l’empreinte correspond au dernier build attendu et se stabilise ;
- `tyAttributes` : les attributs ajoutés/modifiés sont inventoriés ;
- `analysisAvailable` : l’analyse peut travailler sur la source courante.

Si `source.sha1` change encore, attends la fin de synchronisation avant d’établir un plan d’architecture. Si `source.exists=false`, corrige la source/connexion plutôt que d’ajouter des champs à l’aveugle.

## Boucle d’analyse

1. analyse la source synchronisée ;
2. traite conflits et champs manquants ;
3. corrige le HTML si la grammaire/le scope est faux ;
4. corrige l’architecture si le modèle enregistré est faux ;
5. rebâtis et resynchronise après chaque changement source ;
6. répète jusqu’à une analyse stable et expliquée.

Le Guesser est heuristique : une proposition `text` n’est pas une preuve qu’un champ devrait être textuel/localisé, et un nom de champ déduit n’autorise pas à inventer son sens.

## Recette fonctionnelle

Sur des pages représentatives, vérifie :

- chaque locale active et les valeurs absentes ;
- champs simples, HTML riche, liens, médias, dates/nombres formatés ;
- listes à zéro, un et plusieurs items, ajout/suppression/tri en mode Édition ;
- chaque condition/fallback `ty-selection-item` et les sélections de pages vides/remplies ;
- composants JavaScript après rafraîchissement partiel ;
- URLs et métadonnées reflétées par les miroirs ;
- absence de modification DOM/CSS/JS non demandée.

La vérification MCP ne remplace pas la recette navigateur. La publication reste séparée et n’est jamais implicite.
