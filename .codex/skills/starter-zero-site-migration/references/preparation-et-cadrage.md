# Préparation, cadrage et reprise

## Vérifier les prérequis

1. Résoudre le dépôt du nouveau site, lire ses consignes et relever branche, état Git et changements préexistants sans les absorber.
2. Identifier le projet Tilty choisi par l'utilisateur. Si nécessaire, guider sa création. Ne pas inventer un outil de création de projet.
3. Pour un premier démarrage, vérifier l'absence de pages et contenus d'un autre chantier. Les templates système ne constituent pas une migration commencée. Si le projet contient des données inattendues, demander la décision appropriée ; ne pas le vider.
4. Choisir une seule connexion MCP, vérifier son identité, une lecture réelle et les capacités de la prochaine opération avant une collecte coûteuse. Utiliser le [module projet](../../tilty-project/SKILL.md) et, si disponibles, les skills de connexion Tilty installées.
5. Actualiser automatiquement le kit officiel depuis ce MCP selon le [guide](../../tilty-guide/SKILL.md) : manifeste et guide d'installation courants, comparaison des versions et empreintes, récupération des seuls artifacts nécessaires, vérification après écriture. La copie locale n'est pas la source de cette mise à jour.

L'adoption de cette méthode inclut cette actualisation au démarrage et à la reprise : ne pas redemander une autorisation routinière pour les fichiers officiels. Protéger les fichiers personnalisés et demander une décision avant de les écraser. Ne pas écraser la présente skill avec un artifact du kit Tilty.

Si un prérequis manque, expliquer l'action précise nécessaire avant de lancer l'inventaire. Réutiliser en priorité les identifiants non interactifs déjà disponibles. Une configuration MCP enregistrée ne prouve ni l'authentification ni l'accès au bon projet.

## Faire valider le cadrage

Découvrir d'abord ce qui est accessible, puis préciser avec l'utilisateur :

- Les objectifs de reprise fidèle, le périmètre, les exclusions et les différences intentionnelles.
- Les langues du vieux site, celles du nouveau site, leur activation, la langue par défaut et les traductions éventuellement demandées.
- Le traitement des contenus absents ou non traduits ; aucune traduction ou règle de repli n'est présumée.
- Les URLs localisées, le changement de langue et le comportement attendu de la racine.
- Le caractère figé du vieux site, la date de référence et, s'il évolue, le besoin d'un rapprochement final des changements.
- L'état brouillon des nouvelles pages pour tout le périmètre prévu, à confirmer explicitement une fois ; leur création n'autorise aucune publication.
- Le résultat attendu de la poursuite autonome et les jalons dont la validation reste à l'utilisateur ou est explicitement déléguée à l'agent, selon [l'exécution par lots](execution-et-progression.md).
- L'option [commit-push-auto](suivi-git.md), sans l'activer par défaut.

Lire le [module langues](../../tilty-languages/SKILL.md). L'inventaire confirmera la couverture réelle et les écarts au cadrage.

## Conserver le suivi

Créer `_docs/migration/suivi.md` à partir du [gabarit](../assets/dossier/suivi.md), avec les tableaux fournis dans le même dossier. Les tableaux peuvent rester vides jusqu'à leur étape. Noter les réponses comme décisions datées avec périmètre et preuve de l'accord. Distinguer décision, hypothèse, opération préparée et résultat vérifié.

À la reprise, rapprocher dossier, état réel du dépôt, sources synchronisées et données CMS. Un projet déjà alimenté par la migration n'a pas à redevenir vide. Si des écritures ont pu réussir malgré un timeout, relire avant de réessayer. Un plan marqué exécuté n'est pas une nouvelle liste d'actions.

Actualiser le point de reprise après chaque lot : pages prévues, intégrées et vérifiées, accords acquis, blocages et prochaine action. Corriger les résumés dépassés sans effacer les preuves initiales datées ; ne relire à la reprise que les éléments nécessaires au prochain travail.

## Donner des accès concrets

Tout au long de la migration, afficher le bloc des quatre accès dans chaque point d'avancement présentant un résultat consultable, présentation de page et demande de validation du socle, du pilote ou des pages. Cette obligation s'applique aux commentaires et aux réponses finales, même si les liens ont déjà été fournis. Présenter le bloc avant la décision attendue ; une question posée par un outil doit aussi contenir les accès utiles et rester compréhensible sans retrouver un ancien message.

**Maquette HTML · CMS Tilty · Preview Tilty · Vieux site**

Conserver les quatre rubriques, chacune avec un lien Markdown vérifié ou « indisponible : raison ». Le dossier de suivi conserve les preuves ; le message destiné à l'utilisateur contient directement les accès. Une capture accompagne les liens lorsqu'elle est utile.

Réutiliser le serveur Vite du dépôt s'il est actif ; sinon le lancer selon les consignes du projet. Lire le port réellement choisi, vérifier sa route et son contenu. Ne pas supposer le port 5173. Récupérer les liens CMS et Preview dans les informations du projet et des pages ; rapprocher le lien du vieux site avec l'inventaire. Préciser la langue et l'état manquant si un accès n'existe pas encore. Ne pas inventer de routes ou d'identifiants et ne pas exposer de secrets dans les liens.

Pour un socle partagé présenté dans une démo locale, utiliser cette démo comme Maquette HTML et préciser la page représentative visée dans Tilty et sur le vieux site. Si aucune page Tilty n'existe encore, garder CMS Tilty et Preview Tilty explicitement indisponibles avec cette raison ; un lien vers le projet peut compléter l'accès sans être présenté comme un lien de page.

## Montrer l'avancement dans le navigateur intégré

Pendant l'exécution de la migration, ouvrir spontanément les pages utiles dans le navigateur intégré visible à côté du chat. L'utilisateur doit pouvoir voir le travail progresser sans rechercher une URL, y compris lorsque l'agent travaille surtout sur les fichiers ou avec le MCP.

- Montrer le premier résultat consultable, puis la page ou la section qui vient d'évoluer après un lot significatif et avant une validation. Lors d'une longue phase, viser un point visuel environ toutes les quinze minutes de travail actif, aux frontières naturelles des opérations ; ce repère reste souple, sans minuterie ni automation supplémentaire.
- Commencer par la maquette locale réellement disponible. Montrer la preview Tilty lorsque sa source et ses contenus sont stabilisés, le vieux site pour une comparaison utile et le CMS lorsque l'édition est le sujet. Pendant un import sans nouveau rendu, laisser visible le dernier résultat et expliquer le lot en cours.
- Utiliser un onglet de présentation réutilisé, distinct des onglets techniques de synchronisation, d'import ou de formulaire. Un zapping peut parcourir les dernières pages intégrées lors de points successifs ; laisser chaque vue lisible et conserver le résultat pertinent à l'écran. Respecter une pause demandée ou une navigation reprise par l'utilisateur, sans le ramener continuellement sur une autre page.
- Accompagner chaque présentation d'une phrase factuelle : page et langue montrées, résultat acquis et prochaine étape. Préciser « maquette en cours » ou le contrôle restant lorsqu'il est pertinent ; une page affichée n'est pas une page recettée. Garder les quatre liens dans le message.

Dans Codex, utiliser `open_in_codex` avec la cible navigateur et l'URL vérifiée, dans le panneau droit du chat de migration. Pour naviguer, réutiliser un onglet ou montrer une section, suivre les outils de navigateur disponibles et leur documentation. Identifier l'onglet existant avant d'en créer un nouveau ; ne pas ouvrir une série de doublons. Un onglet caché ou un navigateur externe de contrôle ne constitue pas cette présentation dans le navigateur intégré.

Réutiliser les contrôles de rendu déjà prévus : ce suivi visuel ne déclenche pas une recette complète supplémentaire. Après succès de l'ouverture et vérification du rendu, noter la dernière vue montrée et l'heure dans le point de reprise. Si l'affichage intégré est indisponible, le signaler et conserver les liens vérifiés sans prétendre avoir montré la page.

## Référencer les pages dans le menu local

Dès qu'une page HTML, une maquette de modèle ou une démo de migration est créée, ajouter son entrée dans le catalogue local des pages, accessible par le bouton livre : `src/layout/drawer-pages-catalog.html` dans Starter Zero. Utiliser un libellé clair et la route réellement exposée par Vite ; actualiser l'entrée lorsqu'une page change de nom ou de chemin. Rattraper les pages déjà créées mais absentes du catalogue lors d'une reprise.

Avant de présenter la page, ouvrir le menu dans le navigateur et vérifier que son entrée mène au bon rendu. Vérifier aussi que les layouts des nouvelles pages donnent accès au catalogue. Un lien fourni dans le chat complète cette navigation ; il ne dispense pas d'ajouter l'entrée au menu.

Cette règle concerne le catalogue de travail local. La navigation publique du nouveau site suit l'arborescence et les choix éditoriaux validés pour la migration.
