---
name: tilty-support-follow-up
description: Préparer, faire confirmer dans Codex et suivre la réponse par e-mail à un signalement du support Tilty après correction vérifiée sur le projet du déclarant. Utiliser pendant le traitement d'une issue de support ou son relevé ; pas pour signaler un nouveau bug ni pour envoyer un e-mail ordinaire.
---

# Réponse aux signalements du support Tilty

La procédure reste utilisable dans tout chat de maintenance. GitHub porte l'état de l'issue et les labels de réponse ; le Dashboard conserve les données privées et le journal d'envoi qui permet de reprendre sans doublon. Le MCP du projet relaie les opérations de maintenance. Le déclarant reçoit uniquement un e-mail, sans lien GitHub ; le mainteneur est prévenu dans le chat Codex du correctif et dans le relevé du support.

## Identifier le suivi

- Retrouver l'issue, le sujet, le projet et son environnement exact depuis la demande, GitHub ou le registre. Lire les instructions du dépôt concerné. Ne pas dépendre d'un identifiant de chat mémorisé dans ce skill.
- Vérifier la cible avec `ping`, puis utiliser `list_report_follow_ups` avec sa pagination et `get_report_follow_up` avec la référence voulue. Le suivi reste limité au projet connecté. Une connexion utilisateur manager Tilty est requise ; un jeton technique ne représente pas le déclarant ou le mainteneur.
- Un accès refusé ou des outils absents avant déploiement constituent un blocage à signaler, pas la preuve qu'aucun envoi n'attend. Ne pas demander de recopier un secret et ne pas contourner les droits avec une autre connexion projet.

## Préparer et faire confirmer

1. Conserver le suivi en attente tant que l'issue n'est pas fermée comme `completed`, que le changement n'est pas effectivement déployé ou qu'il n'est pas testé dans l'environnement du déclarant. Une clôture, une version locale, un build ou une publication réussie ne prouvent pas à eux seuls cette disponibilité. Si seule la clôture manque, l'annoncer sans fermer l'issue au seul motif de préparer un e-mail.
2. Après recette réussie de moins de 24 heures, appeler `get_report_follow_up` avec `reference` et `evidence`. La preuve comprend `cmsUrl`, `environment`, `release`, `deployedAt`, `verifiedAt`, `check`, `result=passed` et `message`. Utiliser les dates réellement observées avec leur fuseau ; décrire le contrôle et son résultat sur la cible exacte, y compris la destination publique si elle est concernée.
3. Pour joindre une capture autorisée, ajouter à `evidence.attachments` jusqu'à trois objets `{name, mimeType, data}` : nom de fichier seul, type `image/png` ou `image/jpeg`, et octets exacts en base64 standard (1 Mio maximum par image). Ne pas afficher le base64. L'aperçu ne met rien en file. Présenter dans le chat du correctif « Correction vérifiée sur [projet / environnement] — confirmation de l'e-mail attendue », avec le destinataire, l'objet, le texte retournés et les captures visibles. Vérifier les noms et empreintes retournés. Demander au mainteneur de confirmer cet e-mail et conserver la référence, la preuve retournée et le `previewFingerprint` pour une reprise.
4. Après accord explicite sur cet aperçu, appeler `confirm_report_follow_up` avec la même référence, la preuve retournée, son `previewFingerprint` et `confirmed=true`. Les octets des captures ne sont pas retournés : ajouter à nouveau les `attachments` d'origine à la preuve et vérifier leur empreinte avant confirmation. Une demande générale de traiter le support, une clôture ou des tests réussis ne valent pas cet accord. Si le texte, une capture, le destinataire, la cible ou le contexte a changé, ou si la recette a expiré, refaire vérification, aperçu et accord.
5. Annoncer « Confirmation enregistrée, e-mail en attente d'envoi ». Seul le worker central envoie le message. Ne pas envoyer par Gmail ou un autre outil, activer la messagerie, publier ou déployer au titre de cette confirmation. Relire le suivi avant de dire que le déclarant a été prévenu.

## Lire la trace et reprendre

- GitHub : `reply:pending` signifie qu'aucune réponse par ce circuit n'est encore confirmée ; `reply:uncertain` demande un rapprochement avec les journaux ; `reply:emailed` indique une acceptation SMTP confirmée. L'absence de label dans un ancien signalement ne prouve pas qu'aucune réponse n'a jamais été faite hors de ce circuit.
- Le statut privé `sent` conserve l'acceptation SMTP et sa date ; il ne garantit pas la lecture par le destinataire. Si la synchronisation du label GitHub échoue, le worker reprend seulement la trace et ne renvoie pas l'e-mail.
- `uncertain` interdit toute remise en file aveugle : un timeout seul ne prouve pas un refus. La maintenance doit établir l'acceptation ou le refus certain dans les journaux avant de rapprocher la tentative. Ne pas contourner ce blocage en créant un autre signalement.
- Si GitHub indique déjà `reply:emailed` et que le registre privé n'a pas de preuve correspondante, demander une vérification de maintenance ; ne pas envoyer un nouvel e-mail.

## Relevé du support dans Codex

Suivre aussi les issues fermées dont l'e-mail n'est pas terminé. Lire les derniers échanges du chat du correctif pour distinguer attente de déploiement, de recette, d'accord, échec d'envoi et réponse confirmée. Signaler une nouvelle action attendue avec le sujet, le projet et un lien vers ce chat, puis seulement les changements utiles. Ne pas répéter une attente inchangée. Conserver la fréquence de la planification existante ; ne pas créer une autre surveillance sans demande.

Le relevé ne confirme, ne renvoie et ne remet jamais en file un e-mail. Il ne relance pas les chats de traitement. Si une clôture intervient après la fin d'un chat, signaler le suivi à reprendre dans le relevé avec le lien du chat concerné.
