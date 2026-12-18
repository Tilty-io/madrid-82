# Intégration, pages système et redirections

## Créer et renseigner les pages

Lire [tilty-pages](../../tilty-pages/SKILL.md), [tilty-media](../../tilty-media/SKILL.md) et [tilty-structured-content](../../tilty-structured-content/SKILL.md) selon les opérations.

Après approbation des modèles et validation du pilote, réconcilier les pages prévues avec le CMS avant toute création. Enregistrer la correspondance entre page du vieux site, modèle, page du nouveau site et langues dans le [tableau des pages](../assets/dossier/pages.csv).

Préserver contenus, ordre, langues, dates, états, documents et métadonnées dans le périmètre convenu. Les anomalies et améliorations intentionnelles suivent les décisions enregistrées. Ne pas inventer de traduction, de remplacement de fichier ou d'enrichissement SEO.

Réutiliser les médias existants lorsqu'ils correspondent aux originaux. Vérifier les correspondances et, lorsque possible, l'intégrité des fichiers. Les références CMS restent dans les données ; aucun identifiant de donnée Tilty en dur dans les templates.

Suivre [l'exécution par lots](execution-et-progression.md#préparer-et-appliquer-des-lots-reproductibles) : préparation structurée, imports groupés disponibles, correspondances conservées et relecture des résultats. Réutiliser l'accord sur l'état brouillon lorsqu'il couvre ces pages. Une reprise ou un timeout demande de réconcilier les écritures incertaines, sans recréer les pages ni réimporter les médias déjà présents.

## Désigner index et 404

Inclure explicitement les deux pages dans l'inventaire, les modèles et les correspondances. Vérifier leur désignation effective dans Tilty ; un nom de fichier ou une page créée ne prouve pas le rôle.

Suivre le workflow et les actions humaines officiels si un réglage n'est pas exposé par les outils, puis relire son état. Ne pas inventer d'endpoint ni contourner une écriture refusée.

Contrôler dans chaque langue :

- La racine et les accueils localisés, avec les préférences de langue pertinentes.
- Les URLs inconnues, le contenu attendu et le véritable statut HTTP 404.
- L'indexabilité et les métadonnées selon la décision retenue.

Séparer les résultats d'aperçu et ceux qui dépendent de l'hébergement publié. Ne pas décider silencieusement qu'une erreur doit rediriger vers l'accueil.

## Générer les redirections au bon moment

Le jalon est déclenché dès que les pages du nouveau site existent avec leurs modèles approuvés, un design validé et des URLs stabilisées. Il précède les raccordements de services ; il n'attend pas leur réalisation.

Lire [tilty-redirections](../../tilty-redirections/SKILL.md) et suivre les capacités de la connexion choisie avant de préparer une migration en lot.

1. Lire les redirections existantes et rapprocher les URLs exactes inventoriées avec les pages du nouveau site.
2. Garder la même langue pour chaque correspondance. Préférer une cible de page Tilty ; utiliser 301 par défaut et justifier tout 302.
3. Isoler les correspondances probables ou ambiguës. Ne pas fabriquer un ancien slug ni rediriger par défaut toutes les anomalies vers l'accueil.
4. Prévisualiser les lots selon les outils, avec contrôle des doublons, conflits, mises à jour, auto-redirections, chaînes et boucles.
5. Montrer les URLs du vieux site, destinations du nouveau site, langues, codes, preuves et changements existants. Obtenir l'accord sur ce plan exact.
6. Appliquer le plan approuvé puis relire et comparer l'ensemble enregistré. Conserver son état pour éviter tout rejeu.

L'application n'est pas une publication. Une erreur arrête cette opération ; suivre le diagnostic prévu, sans substituer des créations unitaires ou une autre interface à une migration refusée.

## Vérifier chaque lot d'intégration

Pour les vraies sources, suivre [source, build et synchronisation](../../tilty-template-development/references/source-sync-verification.md) en gardant la synchronisation Tilty active, y compris pendant le build. Isoler les sorties de contrôle des dossiers synchronisés et des audits de sources. Si un build vide une sortie surveillée, laisser le build et la synchronisation se stabiliser avant d'analyser l'architecture ou de valider le résultat ; utiliser le mécanisme atomique prévu par le projet lorsqu'il existe, sans désactiver la synchronisation.

Vérifier les fichiers construits, puis l'existence et l'empreinte de la source Tilty stabilisée. Relire les données et comparer les rendus réels. Consigner séparément préparation, écriture, relecture, synchronisation et recette dans le [journal des opérations](../assets/dossier/operations.csv).

## Contrôler l'assistant Tilty

À la reprise, après chaque lot synchronisé et avant les validations du pilote et de la recette finale, consulter les messages de l'assistant dans l'interface Tilty ou avec les outils réellement exposés par la connexion. Un build réussi ou une analyse d'architecture MCP sans conflit ne prouve pas l'absence d'erreurs dans l'assistant.

L'objectif est **aucune erreur dans l'assistant après stabilisation** :

1. Relever le message exact et sa cible lorsqu'elle est indiquée : template, page, champ, langue ou fichier. Distinguer erreurs et avertissements.
2. Diagnostiquer la cause et corriger la vraie source, les données ou le réglage concerné dans le périmètre autorisé. Utiliser les modules Tilty adaptés ; ne pas masquer le diagnostic ni contourner les confirmations requises.
3. Reconstruire si nécessaire, laisser la synchronisation active terminer, puis relire l'assistant et vérifier le rendu ou l'édition affectés. Un message transitoire de build n'est clos qu'après disparition vérifiée.

Consigner le message, la correction et la preuve du nouveau contrôle dans le suivi. Si l'erreur persiste malgré le diagnostic, dépend d'un accès manquant ou nécessite une décision utilisateur, décrire précisément le blocage et poursuivre les travaux indépendants. Ne pas valider le périmètre affecté comme terminé avec une erreur encore présente. Si l'assistant est inaccessible, noter le contrôle comme non vérifié ; ne pas annoncer « aucune erreur ».
