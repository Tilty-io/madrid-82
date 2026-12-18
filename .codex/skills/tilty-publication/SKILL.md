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

Si aucune cible n’est configurée, suis `humanActions` et arrête le workflow MCP.

## Workflow obligatoire

1. Fais choisir explicitement la cible par l’utilisateur ; ne la sélectionne pas silencieusement.
2. Appelle `publish(action=request_confirmation)` avec un seul identifiant fiable : de préférence `publishServerUid`, sinon nom ou URL non ambigu.
3. Montre le nom et l’URL résolus ainsi que le code renvoyé.
4. Attends que l’utilisateur saisisse ce code ; ne l’invente et ne le recopie jamais à sa place.
5. Appelle `publish(action=confirm)` avec le même `challengeUid` et le code fourni.
6. Conserve l’`operationId` puis appelle `publish(action=status)` jusqu’à `done=true`, en rendant la progression utile.
7. Vérifie l’état final avec `publication_status`.

Si la confirmation est déjà acceptée, reprends le suivi avec l’`operationId` au lieu de demander un nouveau code. `publish(action=cancel)` demande l’annulation d’une opération identifiée ; ne la présente pas comme instantanée tant que le statut ne le confirme pas.

## Échec et reprise

Sur erreur, rapporte le message exact, conserve le requestId et utilise `mcp_diagnostics` si nécessaire. Ne relance pas une deuxième publication tant que l’état de la première opération est inconnu. Un timeout du client n’implique pas que le serveur a annulé l’opération.

