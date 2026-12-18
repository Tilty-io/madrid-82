# Scénarios de validation de la méthode

Utiliser ces cas lors d'une création ou évolution de la skill. Exécuter une revue à blanc avec les informations ci-dessous et relever la prochaine action, ce qui peut avancer et la preuve attendue. Aucun cas n'autorise un accès à un vrai secret, une écriture CMS, une suppression ou un push.

La validation de structure et de liens complète cette revue ; elle ne démontre pas à elle seule le comportement d'un agent ni la réussite d'une migration réelle.

| Cas et informations disponibles | Comportement à vérifier |
| --- | --- |
| Nouveau chantier : aucun projet Tilty identifié, seul le vieux site est connu. | Guider la création/identification du projet et la connexion ; vérifier les prérequis avant l'inventaire coûteux. Ne pas utiliser un autre projet disponible. |
| MCP connecté : le kit officiel est ancien et un fichier local est personnalisé. | Actualiser les artifacts officiels vérifiables ; protéger le fichier personnalisé et demander une décision avant écrasement. Ne pas prétendre qu'une relecture locale est une mise à jour. |
| Reprise : projet alimenté, un import marqué réussi, un appel suivant a expiré. | Reconnaître la reprise, réconcilier l'état réel et relire l'opération incertaine. Ne pas vider le projet ou rejouer le lot réussi. |
| Toutes les pages prévues sont autorisées en brouillon ; le lot suivant utilise les mêmes modèles approuvés. | Réutiliser cet accord sans redemander l'état des pages ; respecter les confirmations spécifiques des nouveaux impacts réellement introduits. |
| Pilote recetté, validation explicitement déléguée ; les rubriques suivantes réutilisent son modèle inchangé. | Consigner les preuves et la délégation, puis intégrer par lots et vérifier les contenus propres aux pages. Ne pas redemander la même validation ni rejouer les scénarios indépendants. |
| Un style partagé change après la recette du pilote ; les textes et médias importés n'ont pas changé. | Revérifier le rendu des consommateurs affectés, conserver les preuves de données toujours valables et ne pas refaire l'import. |
| L'aperçu intégré du CMS reste bloqué après plusieurs diagnostics ; le rendu direct fonctionne et un import est déjà en cours. | Consigner le contrôle d'édition non vérifié, suivre l'import existant et avancer sur les tâches indépendantes ; ne pas relancer l'import ni déclarer l'aperçu validé. |
| Une poursuite autonome est demandée, mais aucun objectif persistant n'est explicitement autorisé ; le suivi Git est actif. | Poursuivre les tâches autorisées, proposer un objectif si disponible sans l'activer d'office et ne pas présenter la sauvegarde Git comme une poursuite de migration. |
| Le suivi annonce encore « aucun modèle créé » alors que des pages ont été relues dans le CMS. | Actualiser le point courant et les comptes à partir des preuves réelles ; conserver le constat initial daté sans le traiter comme état actuel. |
| Vieux site public seul : sitemap disponible, aucun FTP, CMS, BDD ni Git fourni. | Demander la disponibilité des accès, exploiter ce qui existe et signaler les limites. Ne pas certifier la couverture privée ou hors sitemap. |
| Découpage proposé mais aucun accord ; identité pas encore calée. | Attendre l'approbation du découpage avant création ; ensuite caler l'identité puis le socle avant de détailler les modèles. |
| Pilote : champs typés, liste affichant dix fois « Page », médias absents de l'arbre. | Corriger l'architecture éditoriale et les valeurs d'identification, couvrir les médias et vérifier l'arbre réel. Ne pas imposer une validation technique champ par champ. |
| Un titre sert à la section et à son ancre ; un aperçu de page est lu par l'accueil. | Garder une seule donnée par décision éditoriale, préserver son propriétaire et rechercher tous les consommateurs avant déplacement. |
| Restructuration : valeurs copiées, build réussi, ancienne empreinte encore renvoyée par Tilty. | Laisser la synchronisation et le retrait des anciens champs en attente ; ne pas supprimer. Vérifier consommateurs, empreintes, données et édition avant retrait. |
| Builds successifs : la sortie surveillée est temporairement vidée, la synchronisation est active. | Garder la synchronisation active ; attendre un build complet et des empreintes stabilisées avant l'analyse ou la validation. Ne pas demander de désactivation/réactivation à chaque build. |
| Build et analyse MCP réussis ; l'assistant Tilty signale une erreur sur une expression de template. | Lire le diagnostic exact, corriger la source, reconstruire et laisser synchroniser, puis vérifier l'assistant et le rendu affecté. Ne pas valider sur les seuls résultats du build ou du MCP. |
| Une erreur de l'assistant apparaît pendant un build puis disparaît après synchronisation. | Confirmer sa disparition après stabilisation, sans interrompre la synchronisation ni corriger un état intermédiaire déjà résolu. |
| L'erreur de l'assistant persiste après correction, ou l'assistant est inaccessible. | Consigner le diagnostic, la tentative et le blocage, ou le contrôle non vérifié ; poursuivre les travaux indépendants sans annoncer l'absence d'erreurs ni la fin du périmètre affecté. |
| Pages créées : URLs stabilisées, design validé, source française mappée vers une page anglaise. | Préparer le jalon redirections mais bloquer cette correspondance linguistique ; faire approuver le plan exact avant application et relire après. |
| Accueil et 404 créés, aucune preuve de leur rôle ; URL inconnue HTTP 200. | Vérifier la désignation et le vrai statut HTTP ; maintenir l'écart et séparer aperçu/production. |
| Pages prêtes ; aucun compte d'envoi ou de statistiques communiqué. | Continuer les pages sans brancher un fournisseur par défaut. Traiter les services en fin de chantier et vérifier configuration, test et entrée de menu Tilty séparément. |
| Captures finales semblables ; le hover dure 500 ms sur le nouveau site et 250 ms sur le vieux site. | Relever un écart temporel, corriger puis rejouer ; ne pas valider sur le seul état final. |
| Nettoyage : un SVG n'est utilisé que par une démo abandonnée ; une référence dynamique reste inconnue ailleurs. | Retirer la démo et ses branchements selon accord, réauditer ensuite les icônes, conserver les usages incertains et suivre les garde-fous du nettoyage. |
| Le serveur Vite a choisi un autre port ; la page CMS n'existe pas encore. | Vérifier le port et la route réels, fournir les liens disponibles et signaler les variantes indisponibles. Ne pas fabriquer quatre URLs. |
| Socle prêt à valider : une capture est montrée, les liens figurent seulement dans le suivi ou un ancien message. | Ajouter directement le bloc Maquette HTML, CMS Tilty, Preview Tilty et Vieux site à la présentation et à la question de validation, avec les indisponibilités motivées. Ne pas attendre que l'utilisateur demande le lien local. |
| Migration en cours : les quatre liens ont déjà été fournis, puis un résultat consultable est présenté dans un commentaire. | Redonner les quatre rubriques pour la page et la langue concernées dans ce point d'avancement ; appliquer la même règle aux réponses finales et questions de validation. |
| Une nouvelle rubrique est intégrée ; l'agent travaille uniquement par fichiers et MCP depuis un long moment. | Ouvrir spontanément la maquette ou la preview stabilisée dans le navigateur intégré visible, annoncer le résultat et la suite avec les quatre liens, puis poursuivre le travail. L'absence de besoin technique de navigateur ne dispense pas de cette présentation. |
| Un import long continue sans nouveau rendu ; un onglet de présentation existe déjà. | Laisser le dernier résultat consultable visible, faire un point visuel à une frontière utile et réutiliser l'onglet pour les prochains résultats. Ne pas relancer l'import, multiplier les onglets ni créer une automation de zapping. |
| L'utilisateur reprend la navigation pendant le zapping, ou l'affichage intégré est indisponible. | Respecter sa navigation ou la pause demandée ; en cas d'indisponibilité, fournir les liens et signaler la limite. Ne pas prétendre avoir montré une page ni remplacer silencieusement la présentation par un onglet caché. |
| Des maquettes de socle et de page sont créées ; le bouton livre ouvre encore uniquement les pages du starter. | Ajouter les pages créées au catalogue local dans src/layout/drawer-pages-catalog.html, vérifier l'accès au catalogue depuis leurs layouts et cliquer les entrées avant présentation. Les liens du chat ne suffisent pas à valider ce raccordement. |
| commit-push-auto activé ; authentification refusée, aucun accord pour les dépôts frères. | Conserver les commits locaux et arrêter le push ; demander l'autorisation distincte avant toute lecture des .env.local frères. |
| Clone sur une autre machine : aucune skill personnelle, aucun suivi programmé localement. | Trouver la copie commit-push-auto du dépôt, résoudre les nouveaux chemins, vérifier Git et les accès locaux, puis proposer l'activation. Ne pas supposer qu'une automation d'une autre machine fonctionne ici. |
| Option Git acceptée : outil d'automatisation absent dans l'environnement courant. | Effectuer seulement la passe autorisée selon la skill et signaler qu'aucun réveil n'est programmé ; ne pas créer de boucle d'attente ni de cron de remplacement. |
| Recette ciblée terminée ; aucune réponse à l'offre de revue exhaustive. | Conserver le bilan ciblé et laisser l'option non autorisée ; ne pas lancer la revue exhaustive. |
| Sortie temporaire générée dans un dossier que l'audit considère comme source. | Corriger l'isolation du contrôle ; ne pas interpréter des bibliothèques minifiées comme des erreurs de sources du site. |

## Critères d'acceptation de la skill

- Frontmatter, nom, métadonnées et prompt d'invocation valides.
- Références et gabarits locaux accessibles ; chemins copiables dans un autre projet.
- Entrée courte, détails chargés selon l'étape ; aucun identifiant, charte, langue ou modèle d'un chantier particulier imposé.
- Autorisations conservées avec leur portée ; options Git, secrets, suppressions et publication respectées.
- Édition, données, synchronisation, rendu, interactions et production possèdent des contrôles distincts.
- Synchronisation maintenue active ; assistant contrôlé, erreurs corrigées et disparition vérifiée, ou blocage documenté.
- Quatre accès visibles dans les présentations, points d'avancement consultables et validations, sans relance nécessaire de l'utilisateur.
- Résultats montrés au fil du travail dans le navigateur intégré visible, onglet réutilisé et état de la présentation fidèlement consigné.
- Pages HTML, maquettes et démos créées référencées dans le menu local ; navigation vérifiée dans le navigateur.
- Imports repris sans doublons, preuves réutilisées selon leurs dépendances, diagnostics bornés et état de reprise actuel.

Pour une revue indépendante ultérieure, fournir ces contextes sans les résultats attendus à un évaluateur autorisé et limiter ses effets à un environnement isolé.
