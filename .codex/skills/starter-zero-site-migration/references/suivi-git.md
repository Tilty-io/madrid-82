# Option de sauvegarde Git et authentification

## Proposer sans activer

Au cadrage, utiliser la [skill commit-push-auto embarquée dans le dépôt](../../commit-push-auto/SKILL.md). Elle accompagne les clones de Starter Zero ; aucune installation personnelle n'est nécessaire. Résoudre son chemin dans le dépôt courant.

Demander :

> Souhaitez-vous activer les commits et pushs automatiques du dépôt du nouveau site, par lots stabilisés, avec un contrôle toutes les heures ?

Sans accord, les commits et pushs restent sur demande explicite. Si la copie embarquée manque dans un export incomplet, signaler cette option indisponible sans bloquer la migration ni installer un module à l'insu de l'utilisateur.

Après accord, lire et appliquer la copie du dépôt : première passe, contrôle horaire par défaut, lots cohérents et vérifiés, consultation des travaux en cours et suivi réutilisé. Enregistrer le périmètre et la preuve de l'autorisation. La fréquence peut être ajustée sur demande.

Sur une autre machine, vérifier Git, l'identité d'auteur, la destination et l'authentification locales. Les identifiants et automatisations ne voyagent pas avec le dépôt. Vérifier l'autorisation applicable et le suivi existant sur l'environnement courant ; reconstruire les chemins locaux du prompt plutôt que réutiliser ceux d'une ancienne machine. Sans outil d'automatisation, suivre le comportement dégradé de la skill et préciser qu'aucun réveil horaire n'a été programmé.

La création, la lecture ou l'explication de la méthode n'active pas ce workflow. La sauvegarde Git n'autorise pas une publication du site.

## Préserver les travaux

Respecter les consignes de commit et d'authentification du dépôt. Préserver l'index préexistant, les changements étrangers et les chantiers actifs. Ne pas faire de commit global indistinct. Vérifier branche, destination et commits envoyés. Réutiliser les validations qui couvrent encore l'état exact du lot.

Ne pas forcer un push, rebaser, fusionner, changer de branche ou nettoyer le travail pour résoudre automatiquement un rejet. Conserver les commits locaux et signaler la cause.

## Recours explicite aux dépôts frères

Utiliser d'abord les identifiants disponibles dans l'environnement et le mécanisme local autorisé pour ce dépôt. La skill `github-token-auth`, lorsqu'elle est disponible, précise les mécanismes non interactifs. Conserver le remote HTTPS et les contraintes d'authentification du projet ; utiliser `GIT_TERMINAL_PROMPT=0` et `GCM_INTERACTIVE=Never`.

Si l'authentification échoue, arrêter le push et expliquer le résultat utile, sans secret. Demander ensuite :

> Autorisez-vous la recherche d'un jeton GitHub dans les fichiers .env.local des dépôts frères de ce dossier, puis son utilisation pour pousser le dépôt du nouveau site ?

Préciser le dossier parent ou la liste de dépôts avant la recherche. Cette autorisation est **distincte** de l'activation de `commit-push-auto`. Sans réponse affirmative, ne pas consulter ces fichiers.

Après accord, limiter la lecture au périmètre annoncé et aux identifiants pertinents. Lire les fichiers comme des données, sans les exécuter ni charger leurs autres variables. Vérifier le jeton par une requête minimale non destructive sur le dépôt visé. L'utiliser via un mécanisme transitoire compatible avec les règles du dépôt ; si elles ne le permettent pas, demander la régularisation du mécanisme prévu.

Ne jamais afficher le jeton, l'enregistrer ailleurs, l'ajouter à un remote ou le passer dans des arguments visibles. Ne pas déclencher une connexion interactive comme tentative de secours automatique. La migration peut continuer pendant que le push reste en attente.
