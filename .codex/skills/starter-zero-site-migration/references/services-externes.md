# Services externes : phase dédiée de fin

## Recenser tôt, raccorder après les pages

L'inventaire identifie les services observés : envoi de formulaires, pièces jointes, API, statistiques, Search Console et autres intégrations. Noter usage, interfaces concernées, comportement connu et dépendances.

Après validation des pages, contenus et médias, traiter les accès, fournisseurs, comptes et raccordements service par service. Ne pas faire dépendre le chantier des pages de la disponibilité de ces comptes. Les accès utilisés pour collecter le vieux site et administrer Tilty sont nécessaires dès le début.

Pendant l'intégration, reprendre champs, libellés, contrôles et interactions locales. Neutraliser les branchements hérités non validés, notamment destinataires et identifiants de suivi génériques. Ne pas envoyer vers le vieux site, simuler un faux succès ou brancher un service de remplacement.

Si une API fournit le contenu même d'une page, noter tôt cette dépendance. Utiliser les données réelles observées ou exportées qui sont disponibles ; signaler les états inaccessibles. Une donnée fictive ou une restriction d'accès inventée ne résout pas cette dépendance.

## Traiter chaque service

Pour chaque service, présenter les faits et demander seulement les décisions manquantes : conservation ou changement, compte/projet, destinataires, données et fichiers traités, contraintes et destination de test. Réutiliser les identifiants non interactifs existants avant de demander un accès.

Configurer avec les outils et workflows officiels disponibles, puis tester dans le périmètre approuvé. Documenter les échecs et les points non vérifiables. Exemples :

- Formulaires : validation, succès et erreurs réels, destinataires, pièces jointes, limites et formats confirmés.
- API : autorisation, données attendues, erreurs et indisponibilité selon le comportement convenu.
- Statistiques : bon compte/projet et déclenchement conforme au consentement validé, tests d'acceptation et de refus.
- Search Console : propriété exacte, vérification adaptée et preuve de l'état réellement atteint.

Un service différé reste dans le suivi avec décision et conséquence explicites. Il ne devient pas « terminé » par défaut.

## Ajouter chaque service au menu Tilty

Le raccordement comprend **l'entrée dans le menu Services externes de Tilty**, vers le bon compte, projet ou propriété.

Lire [tilty-project](../../tilty-project/SKILL.md). Lire les entrées existantes, réutiliser la bonne entrée, prévisualiser l'ajout ou la modification, appliquer et relire. Préserver les services non concernés, leur visibilité et leur position. Ne pas ajouter de jeton utilisateur à un service qui n'en a pas besoin.

Pour Search Console, suivre [tilty-seo-audit](../../tilty-seo-audit/SKILL.md) et le workflow courant. Contrôler séparément balise ou DNS, sources synchronisées, lien vers la propriété et vérification chez Google. Ne pas déclarer la propriété validée sans preuve. Activer un raccourci ou outil d'audit ne signifie pas qu'un audit a été exécuté.

## Publication et contrôles restants

Lire [tilty-publication](../../tilty-publication/SKILL.md). Obtenir la demande de publication et la cible explicite, puis respecter la confirmation de l'outil et suivre l'opération existante jusqu'à son état final.

Après publication, contrôler racine et langues, statut 404, redirections, URLs et médias, services activés et vérifications qui nécessitaient le domaine public. Réutiliser le [workflow d'intégration](integration-et-redirections.md). Un succès dans l'aperçu ne certifie pas le comportement du serveur publié.

Préparer les tests de services avec des données fictives et une destination de test validée ; ne pas solliciter de destinataires réels pendant l'audit. Garder les preuves de raccordement, entrée de menu et test séparées.
