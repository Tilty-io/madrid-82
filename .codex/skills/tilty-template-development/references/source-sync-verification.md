# Source, build, synchronisation et vérification

## Séparation des responsabilités

- Le dépôt du site contient les sources HTML/CSS/JS et sa chaîne de build.
- Tilty synchronise la sortie/source selon la configuration du projet.
- Le MCP lit l’état synchronisé et l’architecture ; `sync_source_files` transmet le build complet aux sources de prévisualisation après confirmation humaine.

Une modification d’architecture MCP seule ne « tiltyfie » pas le fichier HTML. Une modification locale non construite/synchronisée n’est pas visible par l’analyse MCP.

## Trouver la vraie source

Lis les instructions du dépôt, la configuration du bundler et les includes. Distingue :

- fichier source éditable ;
- fragment/composant inclus ;
- sortie générée ;
- dossier/zip connecté à Tilty.

Les templates de page Tilty sont les fichiers HTML à la racine des sources synchronisées. Les HTML en sous-dossier peuvent servir de fragments ou de définitions partagées et ne créent pas de template de page.

Édite le niveau canonique le plus proche du composant concerné. Ne patch pas simultanément source et sortie générée sauf workflow explicite du dépôt.

## Accord et cadence des cycles

Au début d'un travail de templates HTML/CSS/JS, propose : « Voulez-vous activer le build automatique et la synchronisation automatique vers Tilty à la fin de chaque lot cohérent de modifications, sans redemander de validation pour ces étapes ? » Réutilise un accord explicite déjà donné et sa portée ; l'utilisateur peut le désactiver à tout moment. Sans accord, poursuis les modifications autorisées et demande avant le cycle de build/synchronisation.

Après accord, réalise toutes les modifications d'un lot cohérent, puis un seul build et une seule synchronisation, suivis de leur vérification. Ne déclenche pas un cycle à chaque sauvegarde. Un seul cycle peut être en cours : si de nouvelles demandes arrivent, regroupe-les pour le prochain état cohérent utile, sans empiler des états intermédiaires périmés. Si les sources changent pendant un cycle, termine le transfert de son build conservé ; ne mélange jamais deux versions.

Cet accord évite les validations répétées dans le périmètre accepté. Il ne remplace ni l'activation Tilty à quatre chiffres lorsqu'elle est requise, ni le respect du bail d'une autre session, et n'autorise aucune publication du site public.

## Construire sans état intermédiaire

Repère la commande de build que le projet prévoit pour le site dans `package.json`, un `Makefile`, sa documentation ou son workflow de build. Exécute cette commande depuis le dossier prévu et synchronise le dossier de sortie qu’elle configure, par exemple `dist/` si c’est la sortie du projet. Garde cette sortie unique. N’appelle pas directement le compilateur à la place du script du projet et ne redirige pas la sortie avec `--outDir` ou vers un dossier temporaire.

Si le site est statique et ne prévoit aucun build, synchronise son dossier source prévu. Si la commande ou la sortie reste incertaine, ou si le build échoue, clarifie ou résous le problème avant toute synchronisation.

Si le build vide ou remplace le dossier de sortie avant de le remplir, suspends la synchronisation Tilty pendant toute l’opération ou utilise le mécanisme atomique prévu par le projet. Sinon Tilty peut observer temporairement des templates absents ou incomplets.

Ne déduis pas la réussite d’un build de son seul code de sortie : contrôle les fichiers attendus et les erreurs/warnings pertinents.

Note la commande, le chemin de sortie et l’état des sources construit. Conserve cette sortie jusqu’à la fin du transfert, des vérifications et des reprises éventuelles. Après une interruption, réutilise-la si elle est complète et correspond encore au lot attendu. Attends la fin du transfert avant de relancer le build.

## Synchroniser

Si le dossier/zip n’est pas connecté, l’action humaine est de l’ouvrir dans Tilty et de choisir la source correcte. Si une connexion existe, laisse-la traiter le build complet. Un indicateur « actif » signifie que le mécanisme tourne, pas nécessairement que le dernier octet a été importé.

Le MCP propose aussi ce parcours sans navigateur, via `workflow_help(goal=template_source_files)` :

1. Construis le projet, puis lis le `.tiltyignore` à la vraie racine de sortie et applique ses règles avant tout inventaire ou upload (voir [la syntaxe](tiltyignore.md)). Inventorie tous les fichiers nécessaires retenus depuis cette racine : HTML, CSS, JavaScript, images, polices et autres assets. Pour chacun, conserve `path` relatif avec `/`, `size` en octets et `fingerprint` du contenu complet (`xxh128:` suivi de 32 caractères hexadécimaux). Calcule cette empreinte avec un outil XXH128 disponible, par exemple `hash_file('xxh128', $path)` dans un environnement compatible ; ne la remplace pas par une empreinte d’un autre format.
2. Consulte `source_sync_status`. Son `activityMessage` peut indiquer « Juliette synchronise les fichiers sur Chrome, sous Windows ». Si une autre session détient le bail, affiche cette information. Pour reprendre une session inaccessible du même compte, suis la confirmation de reprise ci-dessous. Une session d’un autre compte doit être arrêtée par son détenteur. N’en déduis jamais que le build attendu est prêt.
3. Choisis un `sessionId` aléatoire de 8 à 128 caractères parmi lettres, chiffres, `.`, `_`, `:`, `-`, puis conserve-le pour tous les appels `sync_source_files`. Appelle `action=request_confirmation`. Si `confirmationRequired=true`, montre le message et le code à quatre chiffres puis attends que l’utilisateur le saisisse. Appelle alors `action=confirm` avec `challengeUid` et `confirmationCode` issus de sa réponse. Ne recopie jamais toi-même le code affiché pour confirmer. Aucune source n’est modifiée à ce stade.
4. L’autorisation expire après huit heures sans activité MCP réussie, ou vingt-quatre heures après la confirmation humaine. Les appels d’outils réussis de la même identité sur le même projet prolongent une autorisation encore valide ; les pings, les consultations de statut de synchronisation et les renouvellements du bail ne la prolongent pas. Le travail local sans appel MCP bénéficie du délai de huit heures, mais ne produit aucune activité observable. Une autorisation expirée exige un nouveau code et ne peut pas être réactivée par un appel ordinaire. Si `confirmationRequired=false`, ne redemande aucun code. Après `sync_confirmation_required`, reprends l’étape précédente.
5. Appelle `action=acquire`, puis garde `authority.leaseToken` privé et la dernière `authority.revision`. `acquire` respecte toujours un bail existant. Après `sync_lock_held`, une reprise du même compte exige `action=request_takeover` avec le même `sessionId`. Montre le détenteur retourné (nom, navigateur, système), la conséquence et le nouveau code ; attends que l’utilisateur le saisisse. Appelle alors `action=confirm_takeover` avec `challengeUid` et `confirmationCode` issus de sa réponse. Cette action acquiert directement le bail confirmé : utilise le `leaseToken` et la `revision` renvoyés sans refaire `acquire`. Ne te confirme jamais toi-même ; l’accord général de transfert ne vaut pas accord de reprise. Le code dure dix minutes et permet cinq tentatives. Si le détenteur, le bail, le dossier ou la session MCP change, demande une nouvelle confirmation ; si le bail est devenu libre, utilise `acquire`. L’ancien détenteur ne peut plus renouveler ni écrire, et son navigateur s’arrête au prochain constat de perte du bail. Le bail expire après 180 secondes : les actions de transfert le renouvellent ; utilise `action=renew` avec `leaseToken` pendant un travail long.
6. Pour un lot d’au plus 100 fichiers, appelle `action=prepare` avec `leaseToken`, `revision`, `files=[{path,size,fingerprint}]` et `tiltyignore` contenant le texte UTF-8 exact du fichier à la racine du build, ou `null` s’il est absent. En cas d’absence locale, les règles déjà présentes sur le serveur restent applicables. Les règles restent identiques pour tous les lots du bail. `sync_files_excluded` refuse tout le lot avant création d’uploads et renvoie `excludedPaths`, `includedCount` et `excludedCount` : retire ces chemins du manifeste et réessaie sans modifier les règles. Si les règles diffèrent des sources distantes, `sync_ignore_update_required` demande de préparer, envoyer et appliquer `.tiltyignore` seul avant de reprendre les autres fichiers avec la nouvelle révision. Ne contourne jamais un refus en vidant les règles. La réponse `operations` correspond à l’ordre des fichiers et fournit `id`, `uploadToken`, `size`, `chunkSize` et `nextOffset`. Si le contenu complet et la taille sont déjà identiques au même chemin, Tilty le réutilise : `deduplicated=true` et `nextOffset=size`. N’envoie aucun morceau pour cette opération, mais conserve sa référence pour `apply`. Ne supprime aucun fichier du manifeste complet pour éviter un transfert. Conserve ces capacités privées. La limite est de 100 Mio par fichier, avec les quotas de transfert habituels du projet.
7. Pour chaque fichier non déjà reçu, appelle `action=upload` avec `leaseToken`, `revision`, `id`, `uploadToken`, `offset=nextOffset` et `contentBase64` contenant exactement `min(chunkSize,size-offset)` octets encodés en base64. Les binaires sont acceptés ; le dernier morceau peut être plus court. Les fichiers vides ne nécessitent aucun morceau. Garde les gros contenus hors du texte de conversation et transmets-les par les capacités d’exécution disponibles.
8. Appelle `action=apply` avec `leaseToken`, `revision`, `operations=[{id,uploadToken,path}]`. Tous les contenus du lot sont vérifiés avant le premier remplacement. Mets à jour `revision` et `treeHash` depuis `authority`. Termine un lot avant de préparer le suivant : les références sont liées à la révision de préparation. Les fichiers absents du lot restent en place ; aucun dossier n’est supprimé pour forcer un changement de type.
9. Appelle `action=complete` avec `leaseToken`, la dernière `revision`, le dernier `treeHash` et `files` contenant **tout le manifeste attendu après exclusions**, pas seulement le dernier lot (au plus 10 000 fichiers). Les exclusions sont contrôlées de nouveau ; le `.tiltyignore` synchronisé doit correspondre aux règles préparées. Chaque contenu attendu et l’arbre réel sont contrôlés avant de rendre les templates disponibles. Exige `success=true`, `completed=true` et `sourcesPending=false`. La synchronisation ne lance aucune publication.
10. Vérifie les templates et les previews ci-dessous, puis appelle `action=release` avec `leaseToken`.

Exemple de préparation d’un fichier après acquisition du bail :

```json
{"action":"prepare","sessionId":"<session conservée>","leaseToken":"<capacité privée>","revision":0,"tiltyignore":null,"files":[{"path":"index.html","size":1234,"fingerprint":"xxh128:<empreinte du contenu compilé>"}]}
```

En cas d’interruption, `source_sync_status(sessionId=..., operations=[{id,uploadToken}])` fournit les positions confirmées. Ne renvoie que les morceaux en attente. Après une réponse perdue d’`apply` ou de `complete`, vérifie d’abord les fichiers réellement présents avec `source_sync_status(files=<manifeste>)` : un succès n’est pas à rejouer aveuglément. Une référence consommée, annulée, expirée ou liée à une ancienne révision doit être préparée de nouveau. `action=cancel` avec les références abandonne les transferts non consommés et reste disponible après expiration du consentement ; il ne supprime aucune source déjà appliquée. `release` libère le bail sans annuler les fichiers déjà reçus. Un échec d’application peut laisser une partie du lot appliquée : relis les sources avant de reprendre.

Il n’y a ni extraction d’archive ni suppression implicite. Un renommage ajoute le nouveau chemin et conserve l’ancien. Pour retirer des sources existantes, utilise une demande et un parcours de suppression distincts. Les previews et les fichiers sources peuvent évoluer dès l’application ; la publication publique reste séparée.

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
5. regroupe les corrections du lot, puis rebâtis et resynchronise une seule fois ;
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

## Mesurer un cycle utile

En cas de lenteur, horodate séparément : modifications terminées, début/fin du build, inventaire/empreintes, préparation, encodage/envoi (octets et nombre d'appels), application, finalisation, vérification des templates/previews et libération du bail. Garde les contenus et capacités privés. Un délai entre deux réponses inclut l'orchestration et ne mesure pas à lui seul le réseau.

Prépare le manifeste complet une seule fois depuis la sortie conservée, puis réutilise-le pour la préparation, la reprise et `complete`. Calcule les empreintes dans une même exécution ; lis et encode uniquement les morceaux encore demandés par `nextOffset`. Enchaîne les appels dépendants dans une même exécution quand l'environnement le permet, en vérifiant chaque réponse, la révision et les positions confirmées avant de poursuivre. Évite de relire les mêmes guides, d'afficher les binaires ou de consulter le statut après chaque succès ; garde ces lectures pour l'entrée dans le workflow, un changement de contexte ou une reprise incertaine.

Compare le même build complet puis une petite modification sur le même environnement, avec les mêmes vérifications. Présente les durées par phase, les octets réellement transmis et le nombre d'appels ; distingue mesures locales, orchestration de l'agent et parcours distant. Une mesure locale ne prédit pas la durée d'un transfert distant. N'affaiblis aucun contrôle de contenu, de droits ou de concurrence pour accélérer le cycle.
