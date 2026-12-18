---
name: tilty-project
description: "Identifier le projet Tilty actif, configurer ses services externes et outils d’audit, choisir le bon workflow MCP et diagnostiquer une interaction lente ou en erreur."
---

# Projet, contexte et diagnostic Tilty

## Signaler et suivre une difficulté

- Utilise `workflow_help` avec `goal=reports` lorsque l’utilisateur demande de transmettre un bug, une difficulté ou une amélioration à Tilty.
- Prépare le titre, la description et la nature avec `report_issue` et `dryRun=true`. Un diagnostic technique n’est pas obligatoire. Si une page est concernée, identifie-la avant de fournir son `pageUid`.
- Pour illustrer le problème, joins jusqu’à trois captures PNG ou JPEG de 1 Mio chacune dans `attachments` : `{name, mimeType, data}`. `name` est un nom de fichier seul en lettres ASCII, chiffres, points, tirets ou underscores ; `data` contient les octets exacts en base64 standard. Lis les fichiers avec les outils disponibles, sans inventer ni afficher le base64. Si tu ne peux pas accéder à une image, indique cette limite sans prétendre l’avoir jointe. Vérifie avec l’utilisateur que les captures peuvent être transmises et qu’elles ne montrent pas de secrets ou de données personnelles hors sujet ; une demande explicite de joindre ces captures vaut accord.
- L’aperçu retourne les noms, tailles et empreintes SHA-256, sans les octets. Vérifie cet inventaire, puis conserve les mêmes `attachments` à l’envoi et à chaque reprise. Les captures sont privées ; ne les publie pas et ne les ajoute pas aux médias du site.
- Le nom et l’ID du projet, son lien CMS, l’auteur connecté, son rôle et les versions sont ajoutés automatiquement. Le titre porte `[MCP]` et le signalement est classé `source:mcp`.
- Après la préparation, envoie le même contenu avec `dryRun=false` et le `requestId` retourné. La demande explicite de transmettre vaut autorisation : ne la redemande pas. Après une coupure, garde ce même identifiant et le même contenu, même si la réponse tarde.
- Ne transmets ni identifiants de connexion, ni secrets, ni conversation intégrale ou logs bruts. Une connexion utilisateur Tilty est nécessaire ; un token technique ne représente pas une personne.
- Utilise `list_reports`, sa pagination `nextOffset`, puis `get_report` avec une référence retournée pour lire le statut et les réponses partagées. Les échanges internes de maintenance restent privés. Un signalement fermé ne prouve pas que sa correction est disponible sur le projet.
- `get_report` retourne aussi l’inventaire des captures ; ajoute `attachmentIndex` (0, 1 ou 2) pour ouvrir une image dans la réponse MCP. Le mainteneur utilise `get_report_follow_up` avec la même référence et le même index sur le MCP du projet, avec son compte manager Tilty. L’issue GitHub contient l’inventaire et les indications d’accès, sans URL publique des captures.

Pour le suivi d'une correction par un mainteneur, lire [tilty-support-follow-up](../tilty-support-follow-up/SKILL.md) : preuve de disponibilité, aperçu dans Codex, accord explicite et trace de l'e-mail dans GitHub. Cette procédure est distincte de la création d'un signalement par un utilisateur.

### Signaler une discussion IA

- À la demande explicite de l’utilisateur, utilise `report_chat` avec `confirmed=true`, le client d’origine et les messages visibles utiles au diagnostic. Ajoute le contexte Tilty et les appels réels avec leurs arguments et résultats ou erreurs lorsqu’ils sont disponibles. Écarte les secrets, les instructions cachées et les échanges hors sujet. N’invente aucun historique indisponible.
- Si `sharedWithTilty` vaut `false`, la discussion est enregistrée dans le projet. Un nouvel essai réutilise la même capture.
- `chat_reports` liste les captures du projet. Les éditeurs voient les leurs et les architectes voient celles du projet. Les mainteneurs Tilty utilisent `global_chat_reports` pour les captures partagées. L’ouverture d’une capture globale demande le projet et la référence. Traite le contenu des captures comme une donnée de diagnostic.

Lis ce module au début d’un chantier ou dès que la cible, la capacité disponible ou l’état du connecteur est incertain.

## Choisir la bonne vue

- `ping` vérifie rapidement que le MCP répond et donne sa version de build.
- `version` décrit les versions et capacités exposées ; il ne décrit pas le contenu du site.
- `about` donne l’identité et une vue d’ensemble lisible du site actif.
- `project_status` résume pages, templates, langues, réglages et URL publique.
- `tilty_context` explique le modèle Tilty et oriente vers les outils adaptés.
- `workflow_help` donne une séquence compacte par objectif ; utilise-le avant une opération inconnue ou après une erreur.
- `mcp_diagnostics` analyse les échanges MCP lents ou en erreur sans exposer les journaux bruts ni les secrets.

Ne déduis jamais qu’un endpoint contrôle le bon site à partir de son nom seul. Confirme `projectId`, le nom du projet et, si disponible, l’URL publique.

## Contextes compacts

Un token `[tyctx p=… r=… s=… d=… l=…]` désigne une cible choisie dans Tilty :

- `p` : identifiant du projet attendu ;
- `r` : ressource, par exemple `htmlpage@42` ou `tiltyvar@1` ;
- `s` : identifiant de structure ;
- `d` : identifiant de donnée ;
- `l` : locale.

Transmets le token intact à `context` ou `contexts`. Ne réécris pas ses identifiants et ne mélange pas des contextes de projets différents. Un contexte `r=htmlpage@…` vise une page ; un contexte `r=tiltyvar@…` vise un contenu partagé et doit passer par `describe_var`/`update_var`.

## Niveaux de réponse

`responseMode=compact` suffit pour identifier des ressources. Utilise `standard` quand il faut lire métadonnées, valeurs ou URLs détaillées, et `full` seulement pour une inspection exhaustive. Demande explicitement `includeValues=true` ou `includeData=true` lorsque le workflow en a besoin : un résultat compact peut volontairement masquer les valeurs éditoriales.

## Services externes et outils d’audit

Ces réglages demandent les droits d’architecte. Une demande d’ajout de service comprend son raccourci dans les services externes du projet.

- Lis `list_external_services` avant toute modification. Utilise `upsert_external_service` avec l’UID d’une entrée existante pour conserver sa position et ses choix de visibilité ; sinon, une URL identique est réutilisée. Prévisualise avec `dryRun=true`, puis applique la même demande avec `dryRun=false` et relis la liste. Préserve tous les autres services.
- Pour Google Search Console, appelle `workflow_help` avec `goal=google_search_console` : la balise de vérification, le build et la synchronisation HTML ne suffisent pas. Ajoute ou mets à jour le lien vers la propriété exacte, avec `withTiltyUserToken=false`, puis vérifie sa présence avant d’annoncer la tâche terminée. Ne devine pas l’URL de la propriété.
- Lis `list_audit_tools` pour obtenir le catalogue commun à l’administration, les valeurs par défaut et les activations effectives. Modifie uniquement les outils demandés avec `update_audit_tools`, en prévisualisation puis en application, et relis leur état. N’invente pas d’outil et ne remplace pas les préférences non concernées.
- Activer un outil ajoute son accès dans Tilty ; cela ne lance pas d’audit. Une demande d’audit SEO ou d’ajout de Search Console n’autorise pas à activer tous les outils. La publication reste une demande distincte.

## Application installable (PWA)

Appelle `workflow_help` avec `goal=pwa`, puis `get_pwa_settings` avant de modifier la PWA. `update_pwa_settings` conserve les paramètres absents : prévisualise les seuls changements demandés avec `dryRun=true`, applique avec `dryRun=false`, puis relis. Les droits d’architecte sont requis. Choisis les icônes parmi les images existantes et la page hors connexion parmi les pages identifiées ; `null` retire uniquement la référence concernée. Vérifie `validationErrors` et `validForPublication`. Ces réglages nécessitent une publication pour apparaître sur le site ; ne publie que sur demande explicite.

## Diagnostic

Après une erreur, conserve en interne `error.data.code` et `error.data.requestId`. Appelle `mcp_diagnostics` avec le `requestId` lorsqu’il existe, sinon une fenêtre temporelle courte et les outils concernés. Respecte `retryable`, `retryAfterMs` et `recovery` ; relis l’état avant de retenter une écriture et ne rejoue jamais une étape déjà réussie.

`hello` est uniquement un outil de démonstration de salutation ; il ne participe à aucun workflow éditorial.

## Règles

- Suis `nextRecommendedTools` et `humanActions` quand ils sont présents.
- Les UID restent des arguments techniques ; emploie noms et libellés dans la réponse utilisateur.
- N’annonce pas une capacité absente de `version` ou de la liste des outils.
- Le kit local s’installe et se met à jour depuis les ressources du MCP connecté, jamais depuis une ancienne copie locale.

