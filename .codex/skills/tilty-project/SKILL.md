---
name: tilty-project
description: "Identifier le projet Tilty actif, comprendre son état, choisir le bon workflow MCP et diagnostiquer une interaction lente ou en erreur."
---

# Projet, contexte et diagnostic Tilty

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

## Diagnostic

Après une erreur, conserve en interne `error.data.code` et `error.data.requestId`. Appelle `mcp_diagnostics` avec le `requestId` lorsqu’il existe, sinon une fenêtre temporelle courte et les outils concernés. Respecte `retryable`, `retryAfterMs` et `recovery` ; relis l’état avant de retenter une écriture et ne rejoue jamais une étape déjà réussie.

`hello` est uniquement un outil de démonstration de salutation ; il ne participe à aucun workflow éditorial.

## Règles

- Suis `nextRecommendedTools` et `humanActions` quand ils sont présents.
- Les UID restent des arguments techniques ; emploie noms et libellés dans la réponse utilisateur.
- N’annonce pas une capacité absente de `version` ou de la liste des outils.
- Le kit local s’installe et se met à jour depuis les ressources du MCP connecté, jamais depuis une ancienne copie locale.

