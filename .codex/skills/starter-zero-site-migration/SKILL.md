---
name: starter-zero-site-migration
description: "Piloter la reprise fidèle d'un vieux site vers Starter Zero + Tilty, avec cadrage, validations et recette. Utiliser pour démarrer ou reprendre une migration de site ; une retouche isolée ne déclenche pas ce parcours."
---

# Migration d'un vieux site vers Starter Zero + Tilty

## Démarrer ou reprendre

Lire les consignes du dépôt et le [guide Tilty](../tilty-guide/SKILL.md). Appliquer ce parcours dans le dépôt du **nouveau site**. Le dépôt Starter Zero conserve son rôle de kit réutilisable.

Lire [préparation et cadrage](references/preparation-et-cadrage.md), puis créer ou reprendre le [dossier de suivi](assets/dossier/suivi.md). Au premier démarrage, copier le dossier fourni et ses tableaux dans `_docs/migration/` ; les remplir à l'étape utile et conserver les preuves sensibles hors du dépôt. Retrouver les décisions et opérations réussies avant toute écriture.

Prompt de lancement :

> Utilisez $starter-zero-site-migration pour reprendre fidèlement le vieux site vers le nouveau site Starter Zero + Tilty. Commencez par vérifier les prérequis, puis guidez-moi dans le cadrage et les validations.

## Chemin de fer

Les validations acquises restent valables pour leur périmètre. Lire uniquement les références de l'étape en cours.

| Étape | Résultat attendu et passage à la suite |
| --- | --- |
| 0. Préparer | Projet Tilty dédié et vide au premier démarrage, identité et MCP vérifiés, documentation officielle actualisée. |
| 1. Cadrer | Périmètre, langues, comportement des URLs et état du vieux site convenus ; suivi Git proposé en option. |
| 2. Inventorier | Accès demandés, pages, médias, interactions et limites prouvés ; anomalies à décider. [Inventaire](references/inventaire.md). |
| 3. Valider les modèles | Découpage et correspondance des pages **approuvés avant création**, accueil et 404 compris. |
| 4. Caler l'identité | Typographies, couleurs, logo, favicon et variables DaisyUI centralisés et **validés**. [Identité et socle](references/identite-et-socle.md). |
| 5. Caler le socle | Layout, navigation, footer, responsive et variables globales **validés avant le détail des modèles**. |
| 6. Réaliser le pilote | Une vraie page complète, son édition et sa fidélité **recettées avant généralisation**, avec validation utilisateur ou délégation explicite de cette validation. [Architecture éditoriale](references/architecture-editoriale.md). |
| 7. Créer les pages | Modèles approuvés, langues, URLs, métadonnées et rôles index/404 vérifiés. [Intégration](references/integration-et-redirections.md). |
| 8. Enregistrer les redirections | Pages présentes, design validé, URLs stabilisées : plan approuvé, appliqué dans Tilty et relu. |
| 9. Généraliser | Familles intégrées ; données, médias, édition et interactions contrôlés. |
| 10. Raccorder les services | Pages, contenus et médias validés ; services configurés, testés et inscrits au menu Tilty. [Services](references/services-externes.md). |
| 11. Nettoyer | Suppressions précises approuvées, dépendances nettoyées, site reconstruit et vérifié. [Nettoyage](references/nettoyage.md). |
| 12. Recetter | Passes ciblées finales et écarts présentés ; revue exhaustive proposée en option. [Pixel perfect](references/recette-pixel-perfect.md). |
| 13. Publier | Demande explicite, cible confirmée, publication suivie et contrôles de production effectués. [Services et publication](references/services-externes.md). |

## Exécution et progression

Lire [l'exécution par lots](references/execution-et-progression.md) au cadrage et avant la généralisation. Définir le résultat attendu, regrouper les décisions prévisibles et conserver les accords acquis. Après chaque jalon, enchaîner les travaux autorisés jusqu'à ce résultat ; un point d'avancement ne termine pas le chantier.

Préparer des imports reproductibles, réutiliser les preuves encore valables et isoler les blocages. Garder un état de reprise court et actuel : pages intégrées, vérifiées, restantes et prochaine action. Un objectif persistant peut soutenir une poursuite autonome explicitement demandée ; son activation exige une demande ou un accord explicite de l'utilisateur. Le suivi Git ne poursuit pas la migration.

## Synchronisation et assistant Tilty

Conserver la synchronisation Tilty active pendant tout le chantier, y compris les builds et les corrections. Appliquer les modules techniques avec cette règle de migration, sans enchaîner les désactivations et réactivations.

Viser un assistant Tilty sans erreurs : le consulter à la reprise, après chaque lot synchronisé et avant les validations du pilote et de la recette finale. Diagnostiquer et corriger les erreurs observées, puis vérifier leur disparition après stabilisation. Suivre le [contrôle d'intégration](references/integration-et-redirections.md#contrôler-lassistant-tilty) ; une erreur persistante ou un contrôle inaccessible reste explicitement ouvert.

## Pilotage des échanges

- Employer **vieux site** et **nouveau site**, et vouvoyer l'utilisateur.
- Explorer avant de questionner. Présenter les faits, le choix qui change la suite et une recommandation ; poser les questions au moment où elles deviennent utiles.
- Tout au long de la migration, inclure systématiquement le bloc **Maquette HTML · CMS Tilty · Preview Tilty · Vieux site** dans chaque point d'avancement présentant un résultat consultable, présentation de page ou demande de validation du socle, du pilote ou des pages, en commentaire comme en réponse finale. Répéter les liens utiles même s'ils ont déjà été donnés ; l'utilisateur ne doit pas avoir à les réclamer ou à les retrouver dans le dossier de suivi.
- Garder les quatre rubriques visibles : lien Markdown vérifié, ou mention « indisponible » avec sa raison. Vérifier le serveur Vite, son port réel et la route ; viser la même page et langue. Suivre les [règles d'accès concrets](references/preparation-et-cadrage.md#donner-des-accès-concrets), y compris pour les questions de validation.
- Montrer aussi l'avancement dans le [navigateur intégré à côté du chat](references/preparation-et-cadrage.md#montrer-lavancement-dans-le-navigateur-intégré) : ouvrir la page travaillée dès qu'un résultat est consultable, puis proposer un zapping aux étapes utiles et lors des longues phases. Cet affichage accompagne les liens même lorsque l'agent n'a pas besoin du navigateur pour son propre travail.
- Dès la création d'une page HTML, d'une maquette de modèle ou d'une démo de migration, la [référencer dans le menu local des pages](references/preparation-et-cadrage.md#référencer-les-pages-dans-le-menu-local) et vérifier son accès depuis ce menu avant de la présenter à l'utilisateur.
- Poursuivre les travaux indépendants d'un blocage. Les services externes sont recensés tôt et raccordés à la fin.
- Faire approuver toute évolution du découpage des modèles. Le typage et les réglages éditoriaux restent à la charge de l'agent ; respecter les confirmations réellement requises par les outils, notamment pour pertes de données, globals et suppressions.
- Ne pas traduire, compléter un contenu, inventer une relation métier ou choisir un service de remplacement sans décision applicable. Les traductions utilisent Tilty.

## Références conditionnelles

- Modèle déjà renseigné à réorganiser : [restructuration](references/restructuration.md), avant de déplacer ou supprimer.
- Option de sauvegarde et incident d'authentification : [suivi Git](references/suivi-git.md). La création ou la lecture de cette skill n'active aucun suivi.
- Maintenance de la méthode : [scénarios de validation](references/scenarios-validation.md).

La source HTML locale, la sortie construite, la synchronisation Tilty, les données relues, la recette réelle et la publication possèdent chacune leur preuve. Ne pas déduire leur réussite les unes des autres.
