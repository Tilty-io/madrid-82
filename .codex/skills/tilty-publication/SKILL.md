---
name: tilty-publication
description: "Vérifier l’état de publication et publier un projet Tilty vers une cible explicitement choisie, avec confirmation et suivi de l’opération."
---

# Publication Tilty

La publication est une action séparée. Ne publie jamais parce qu’une page, un média, une redirection, un contenu ou un template vient d’être modifié.

## Vérifier avant

- `publication_status` indique les serveurs configurés et les dernières publications réussies.
- `list_publish_servers` donne les cibles réelles avec UID, nom et URL.
- Les statuts de page `modified` ou `not-published` indiquent un écart, pas une autorisation de publier.
- Conserve un récapitulatif fonctionnel des changements depuis la dernière publication réussie sur cette cible, à partir des informations vérifiées. Distingue les changements de cette session du bilan complet si celui-ci est inconnu ; n'invente pas de comparaison.
- Compare les dates des publications antérieures connues sur cette cible (`lastPublication`, ou `publication_status` avec un export identifié) avec les changements dont tu connais la date et le sens. Utilise ce contexte pour proposer un message pertinent, sans attribuer à cette publication des changements déjà publiés ni prétendre connaître tout l'historique.

## Configurer une destination

Un serveur et sa cible de publication sont un même record `publishserver`. `list_publish_servers` permet de l’identifier ; `get_publish_server` lit ses réglages sans secret et sa `revision`. Les opérations de configuration sont réservées aux architectes. Utilise le `projectId` vérifié par `ping` dans chaque appel.

- `manage_publish_servers(action=create)` et `manage_publish_servers(action=update)` : aperçu par défaut (`dryRun=true`), puis application autorisée avec `dryRun=false`. L’édition exige la révision courante ; en cas de conflit, relis avant de réessayer. Les champs omis et les secrets vides ou omis sont conservés. Les notes peuvent être écrites mais leur contenu n’est jamais renvoyé.
- Choisis explicitement le nom, `httpbase` et `publishtype` : `endpoint-php` (transfert par fichier), `ftp` (FTP/FTPS/SFTP), ou `zip` (archive). Le mode exécutable est indisponible. N’invente jamais d’adresse de préproduction. `filesconf.htaccess` vaut `""` ou `"common"` ; `filesconf.index` vaut `""`, `"index.locales.php"` ou `"index.locales.html"`. Les langues suivent les réglages du projet.
- Pour FTP, `ftpconf` accepte `host`, `port`, `username`, `password`, `remotepath`. `publish_server_connection(action=test)` vérifie la destination enregistrée, en créant puis supprimant uniquement un témoin temporaire. `verifyAddress=false` vérifie seulement le transfert. Le succès enregistre la validation. `preferredTransport` permet de choisir `ftp`, `ftps` ou `sftp` pour cet appel. `action=browse` explore les dossiers ; `action=create_directory` crée le dossier choisi avec `path` et `confirmed=true` après accord. Lors du premier accès SFTP, fais vérifier l’empreinte auprès de l’hébergeur avant de la renvoyer dans `approvedHostFingerprint` ; ne l’accepte pas automatiquement.
- Pour le transfert par fichier, `endpointconf` accepte `url` et `token`. Le fichier doit être placé à la racine de `httpbase`. `get_publish_server(includeTransferFile=true)` fournit un lien privé à usage unique, valable cinq minutes. Télécharge-le directement dans un fichier local privé, sans Bearer MCP ni extraction d’identifiants du runtime. N’affiche ni le lien ni le contenu, et ne fais jamais transiter le code ou son encodage dans la conversation. Un lien utilisé ou expiré demande un nouvel appel. Le téléchargement ne réalise aucune installation. ZIP ne nécessite aucun accès distant.
- `manage_publish_servers(action=delete)` présente d’abord les effets. Après confirmation explicite, applique avec `dryRun=false`, la révision et le nom exact dans `confirmationName`. Pour une destination déjà utilisée, confirme aussi cet impact avec `confirmedUsedTarget=true`. Les fichiers publiés et l’historique sont conservés. Une publication en cours ou en attente de reprise bloque les mutations de configuration.

Créer, modifier ou tester une destination ne publie jamais. Si aucune cible n’existe, propose sa configuration via ces outils avec les réglages fournis par l’utilisateur, puis conserve le workflow de publication séparé ci-dessous.

## Installer le seul fichier de transfert

Réutilise d’abord les accès d’hébergement déjà disponibles et autorisés. Les accès d’installation peuvent être enregistrés dans `ftpconf` de la destination `endpoint-php`, séparément du secret du fichier. N’en affiche jamais les valeurs. L’installation ne modifie pas le mode de publication.

1. `publish_server_connection(action=prepare_access)` indique précisément les renseignements manquants. Demande hôte, port, utilisateur et racine distante ; ne demande jamais un mot de passe dans la conversation. Ne déduis pas la racine d’un nom de dossier ou d’une erreur générique.
2. Avec `access={host,port,username,remotepath}`, le même appel fournit `secretEntry.url` : un champ protégé ou un point d’envoi privé à usage unique, valable cinq minutes. L’utilisateur peut y saisir le secret ; un runtime local peut aussi lire un fichier JSON privé contenant uniquement `password`, ou une variable locale autorisée, puis l’envoyer par POST JSON à ce lien sans en imprimer la valeur ni la réponse brute. Aucun Bearer MCP n’est nécessaire. N’utilise pas de fichier joint public ni de secret collé dans le chat. Le lien privé ne doit pas apparaître dans les logs ou un aperçu public. L’enregistrement ne transfère aucun fichier. Relis ensuite la destination, car sa révision a changé.
3. `publish_server_connection(action=install_transfer_file)` prépare un aperçu sans upload. Présente la racine, le nom exact et l’effet : installer ce seul fichier. Pour SFTP, fais vérifier l’empreinte avant de la renvoyer dans `approvedHostFingerprint`. Ne l’accepte jamais automatiquement.
4. Après confirmation de la racine, reprends avec `dryRun=false`, `confirmed=true`, `path` égal à cette racine et la révision courante. Le contrôle vérifie la correspondance avec l’adresse web à l’aide d’un témoin temporaire nettoyé, puis dépose et relit le seul fichier prévu. Un fichier existant différent est refusé ; les autres fichiers du site sont conservés. Évite toute intervention concurrente d’un autre outil sur ce même fichier pendant l’upload.
5. Utilise la révision renvoyée pour `action=test`. `status=ready` et `stage=ready_to_publish` signifient « prêt à publier », sans lancement de publication.

À chaque étape, indique ce qui vient réellement de réussir, ce qui manque et la prochaine action utile. `access_required`, `secret_required`, `host_identity_approval_required`, `installation_preview`, `installed` et `ready` décrivent des états différents. Ne présente pas une installation comme terminée après un simple téléchargement. Ne transforme pas une erreur de lecture locale en problème de quota : rapporte uniquement la cause vérifiée et le message nettoyé.

## Workflow obligatoire

1. Fais choisir explicitement la cible par l’utilisateur ; ne la sélectionne pas silencieusement.
2. Appelle `publish(action=request_confirmation)` avec un seul identifiant fiable : de préférence `publishServerUid`, sinon nom ou URL non ambigu. Utilise le `mode` demandé ; sans choix, le mode par défaut est `full`. Cet appel prépare la confirmation sans publier.
3. Lis `publicationPreflight` pour cette cible. Si `partialAvailable=true` et que l’utilisateur n’a pas encore choisi la portée, propose « Partielle : publier les pages créées, modifiées ou retirées en conservant les autres pages » et « Complète : republier tout le site ». En partiel, les listes et sélections aléatoires des pages inchangées restent celles déjà publiées. Si le partiel est indisponible, indique « Publication complète » et la raison fonctionnelle utile de `reasons`, sans proposer le partiel. Si cette capacité n’est pas annoncée, ne promets pas de mode partiel. Après un changement de cible ou de mode, redemande un challenge pour ce choix et utilise uniquement le nouveau code.
4. Montre le nom et l’URL résolus, la portée retenue et le récapitulatif fonctionnel. Termine par « Saisis ce code : XXXX », avec le code réellement renvoyé. Si le client offre un outil de saisie libre utilisable dans le mode courant, pose cette demande dans un champ dédié **vide**, sans valeur préremplie ni choix suggéré contenant le code. Sinon, demande simplement de saisir le code en réponse dans le chat. Attends une nouvelle réponse contenant le code saisi par l’utilisateur ; un bouton d’approbation ou un simple « oui » ne suffit pas. Ne l’invente, ne le recopie et ne le réutilise jamais à sa place. Ne retarde pas cette confirmation pour demander un message.
5. Appelle `publish(action=confirm)` avec le même `challengeUid` et le code fourni. Cet appel valide le code et lance la publication. Sans message déjà fourni par l'utilisateur, omets `publicationMessage` : le résumé automatique est enregistré dès le lancement. Conserve l’`operationId`, l’`exportUid` et la `publicationMessageRevision` renvoyés.
6. **Immédiatement après le lancement, pendant la publication**, pose une fois la question : « Quel message enregistrer dans l'historique de cette publication ? ». Affiche le texte intégral de `export.publicationMessage` sous **« Message automatique »**, avant les choix, pour que l'utilisateur puisse le valider ou le modifier. Ne remplace pas ce texte par le seul libellé « Conserver le résumé automatique ». Si le contexte vérifié permet une proposition différente, affiche aussi son texte intégral sous **« Proposition de l’agent »**. N'affiche pas une seconde proposition identique au message courant. Nomme explicitement les choix **« Conserver le message automatique »** et, seulement si une proposition différente est affichée, **« Utiliser la proposition de l’agent »**, avec un champ libre pour modifier le message automatique ou écrire un texte personnel. Si le client permet réellement un champ de message éditable prérempli, réutilise le texte courant ; sinon montre-le dans la question et accepte sa version modifiée dans la réponse libre. Ne promets pas de préremplissage absent du client. Une absence de réponse ne vaut pas acceptation de ta proposition : le résumé automatique reste en place. Si le message est déjà choisi, ne repose pas la question. Le texte est limité à 500 caractères. N'attends pas la fin de la publication pour poser cette question ; utilise une saisie non bloquante quand le client le permet.
7. Continue d'appeler `publish(action=status)` jusqu’à `done=true`, y compris pendant que l'utilisateur choisit le message. Dès sa réponse, enregistre le texte retenu avec `publish(action=set_message)`, l’`exportUid` de cette publication et sa `publicationMessageRevision` courante. Enregistre le vrai texte choisi ou modifié, jamais le libellé du choix. Cette action ne relance pas la publication et son `done=true` concerne l'enregistrement du message, pas la fin de la publication. En cas de conflit, compare le message courant renvoyé avant de réessayer. Si la publication se termine avant la réponse, enregistre ce choix sur ce même export ; ne bascule jamais sur une autre publication plus ancienne.
8. Vérifie l’état final et le message enregistré avec `publication_status` ; il reste consultable dans l'historique de cette publication.

Si la confirmation est déjà acceptée, reprends le suivi avec l’`operationId` au lieu de demander un nouveau code. `publish(action=cancel)` demande l’annulation d’une opération identifiée ; ne la présente pas comme instantanée tant que le statut ne le confirme pas.

Un texte vide avec `publish(action=set_message)` efface le message. Sans réponse ou si l'utilisateur conserve le résumé automatique, ne réécris rien. N'utilise pas cette action pour modifier une autre publication terminée sans demande explicite.

## Message destiné à l’utilisateur

Garde les vérifications internes, réglages techniques, noms de skills et justifications de procédure hors du message. Ne cite pas ces instructions pour expliquer la demande de code. Conserve les conséquences utiles, les changements vérifiés et les éventuels problèmes qui demandent une décision. Si `urlPreflight.groups` contient des conflits, montre les adresses concernées et demande séparément l’accord explicite pour publier ces adresses avec leurs identifiants ; le code seul ne vaut pas cet accord.

Exemple de confirmation (nom, URL, bilan et code illustratifs) :

> Publication partielle sur Mon site — https://exemple.test
>
> Depuis la dernière publication : ajout de la page Contact et mise à jour des horaires. Les autres pages restent telles qu’elles sont publiées.
>
> Saisis ce code : 1234

Après la saisie du code par l'utilisateur et le retour de `confirm` qui a lancé la publication :

> La publication est lancée.
>
> **Message automatique**
> « 1 page ajoutée. 1 page modifiée. »
>
> **Proposition de l’agent**
> « Ajout du contact et actualisation des horaires d'accueil. »
>
> Quel message enregistrer dans l'historique ? Choisis **Conserver le message automatique** ou **Utiliser la proposition de l’agent**. Tu peux aussi saisir une version modifiée de l'un de ces textes dans le champ libre. La publication continue pendant ce choix.

Ces textes sont illustratifs : affiche toujours le vrai message renvoyé pour cette publication, sans le tronquer.

Exemple quand le partiel est indisponible :

> Publication complète sur Mon site — https://exemple.test
>
> Depuis la dernière publication : mise à jour du menu commun. Ce changement nécessite de republier tout le site.
>
> Saisis ce code : 5678

Ces exemples ne sont jamais des codes à transmettre à l’outil. Si la portée reste à choisir, propose d’abord les modes disponibles, puis présente la confirmation correspondant au choix.

## Échec et reprise

Sur erreur, rapporte le message exact, conserve le requestId et utilise `mcp_diagnostics` si nécessaire. Ne relance pas une deuxième publication tant que l’état de la première opération est inconnu. Un timeout du client n’implique pas que le serveur a annulé l’opération.

