# Exécution par lots et progression

## Définir la fin du travail autorisé

Au cadrage, préciser le périmètre à livrer : pages et modèles, langues, contenus, médias, navigation, URLs et recette attendue. Faire confirmer ensemble les choix prévisibles, notamment l'état brouillon des nouvelles pages et le niveau d'autonomie. Un accord couvrant toutes les pages prévues reste applicable aux créations suivantes de ce périmètre. Les confirmations spécifiques des outils restent nécessaires pour leurs opérations exactes ; ne pas assimiler un accord général à l'approbation d'un impact global inconnu, d'une suppression ou d'une publication.

Si l'utilisateur demande une poursuite autonome, avancer jusqu'au résultat convenu, à une décision indispensable ou à un véritable blocage. Lorsque l'environnement propose des objectifs persistants, en proposer un avec des critères vérifiables ; l'activer seulement sur demande ou accord explicite, réutiliser l'objectif existant et ne fixer un budget que s'il est demandé. Ne pas annoncer sa création sans résultat d'outil. Une automation de sauvegarde Git conserve son périmètre de sauvegarde.

## Préparer et appliquer des lots reproductibles

Exploiter les sources vérifiées déjà récupérées : export, base, originaux et rendus. Préparer une extraction structurée et une correspondance des pages, langues et médias. Réutiliser ces artefacts tant que la version source ne change pas ; rapprocher les nouvelles sources fiables des données préparées, sans recommencer automatiquement toute la collecte.

Pour chaque lot, enregistrer les cibles exactes, versions ou fingerprints utiles, état de préparation, écritures réussies et relectures. Réconcilier avec le CMS avant création ; dédupliquer les médias et conserver leurs correspondances. Après timeout ou reprise, relire les opérations incertaines puis ne traiter que les éléments manquants ou échoués. Suivre un import déjà lancé plutôt que le relancer.

Regrouper les patchs compatibles et utiliser les imports groupés réellement disponibles, en respectant leurs limites et confirmations. Les lectures et transferts indépendants peuvent avancer en parallèle avec une concurrence bornée ; garder séquentielles les opérations dépendantes ou visant la même structure Atomic. Ne pas inventer d'API de lot ni contourner le MCP par une écriture directe dans la base Tilty.

## Réutiliser les contrôles acquis

Recetter complètement le modèle représentatif, ses variantes et son édition. Associer chaque preuve à la version, la page, la langue, le format et le scénario concernés. Une validation acquise reste valable tant que ses dépendances ne changent pas.

Pour chaque page suivante, relire les contenus localisés, l'ordre et les médias, vérifier les URLs et références de navigation, puis contrôler les cas particuliers qu'elle introduit. La recette visuelle finale couvre chaque modèle et variante selon [la couverture normale](recette-pixel-perfect.md#définir-la-couverture). Après une correction, rejouer les contrôles affectés ; une modification partagée demande de revérifier ses consommateurs, sans recommencer les contrôles indépendants. La revue exhaustive de toutes les combinaisons reste une extension à faire approuver.

Les contrôles du menu local, de l'assistant Tilty et des sources synchronisées restent obligatoires. Un modèle éprouvé ne prouve pas que les contenus des autres pages ont été importés.

## Borner les diagnostics et poursuivre le reste

Une nouvelle tentative doit apporter un indice ou tester une hypothèse différente. Définir un effort de diagnostic proportionné à l'impact ; lorsque plusieurs tentatives n'apportent plus de progrès, consigner le symptôme, les essais, les preuves et ce qui débloquerait la suite. Poursuivre les tâches indépendantes au lieu de rouvrir la même attente navigateur.

Un aperçu intégré défaillant, par exemple, peut laisser avancer l'import des contenus ou la vérification du rendu direct. Il ne permet pas de déclarer l'édition intégrée validée. Une erreur affectant réellement le modèle, ses données ou la conservation des contenus bloque les opérations qui en dépendent. Ne pas clore le chantier ni l'objectif tant qu'un critère requis reste non vérifié.

## Tenir un état de reprise actuel

Après chaque lot significatif, actualiser le [suivi](../assets/dossier/suivi.md) et les tableaux existants : résultat attendu, compte des pages prévues/intégrées/vérifiées, lot en cours, blocages localisés et prochaine action. Distinguer préparé, écrit, relu et recetté. Corriger les résumés et cases devenus obsolètes ; conserver les constats initiaux comme preuves historiques datées.

À la reprise, lire ce point courant, les décisions applicables et les opérations incertaines, puis effectuer les lectures ciblées nécessaires pour confirmer l'état réel. Ne pas reparcourir tout l'historique ni refaire les contrôles acquis sans changement pertinent. Présenter l'avancement avec des résultats mesurables et les [quatre accès](preparation-et-cadrage.md#donner-des-accès-concrets).

Accompagner les résultats consultables d'une [présentation dans le navigateur intégré](preparation-et-cadrage.md#montrer-lavancement-dans-le-navigateur-intégré), même pendant un travail principalement effectué par fichiers ou MCP. Mettre à jour la dernière vue réellement montrée sans ajouter de boucle d'attente ni retarder l'intégration des lots.
