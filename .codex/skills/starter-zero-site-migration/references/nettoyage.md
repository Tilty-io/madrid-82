# Nettoyage du dépôt du nouveau site

## Auditer au début, décider après stabilisation

Relever dès le cadrage l'outillage hérité de Starter Zero. Actualiser cet audit après migration des pages et traitement des services. Les ressources encore prévues pour un service différé ne sont pas automatiquement des déchets.

Le nettoyage concerne le dépôt du nouveau site ; le catalogue du kit Starter Zero reste disponible pour les futurs sites.

Inventorier : démos et tests, composants et variantes, icônes, animations, styles, polices, médias de démonstration, plugins de build, bibliothèques, imports, initialisations et configurations associés.

Classer chaque élément **conserver / retirer / incertain**, avec ses usages et une preuve. Partir des pages et modèles retenus, puis suivre includes HTML, composants Alpine, imports JavaScript, styles et globs automatiques, données CMS et usages dynamiques. Un import présent ne prouve pas l'utilité ; l'absence dans une recherche textuelle ne prouve pas l'inutilité.

Présenter le rapport courant et obtenir l'accord sur les suppressions précises. Préserver les changements préexistants et conserver les cas incertains. Si le périmètre a changé depuis le rapport, actualiser ce qui doit être approuvé.

## Conserver l'outillage utile

Conserver en priorité les démos techniques utiles à la maintenance, notamment couleurs, typographie et thème. Justifier les autres démos retenues. Garder les consignes et outils nécessaires à l'édition, la construction et la recette.

Respecter l'emplacement `demos/demo-*.html` et les conventions du dépôt. Vérifier les liens et catalogues restants. Exclure les démos de la livraison Tilty selon le workflow de `.tiltyignore`, avec des règles ciblées et prouvées.

Les scripts exclusivement utilisés par ces démos ne doivent pas être chargés par les pages du site. Tenir compte des entrées Vite et imports automatiques ; une suppression de page ne suffit pas toujours à alléger le code livré.

## Nettoyer dans l'ordre

1. Retirer les démos, pages et composants abandonnés selon le rapport approuvé.
2. Corriger liens, catalogues, imports, enregistrements Alpine et initialisations.
3. Retirer styles, ressources, plugins et dépendances devenus inutiles ; mettre à jour le verrou de dépendances avec l'outil du projet.
4. Exécuter [starter-zero-icon-cleanup](../../starter-zero-icon-cleanup/SKILL.md) sur les sources restantes. Présenter le rapport actuel et respecter l'accord exact et les garde-fous.
5. Exécuter [starter-zero-debug-title-cleanup](../../starter-zero-debug-title-cleanup/SKILL.md) pour les repères techniques, en préservant les titres fonctionnels.
6. Régénérer les sorties prévues, construire, relancer les audits utiles et vérifier le diff.

Ne pas modifier manuellement un catalogue généré pour contourner son générateur. Si le build échoue, suspendre les suppressions suivantes et diagnostiquer. Suivre les instructions des skills, y compris le redémarrage du serveur existant lorsqu'un cache HMR conserve une référence supprimée.

## Recetter après nettoyage

Contrôler les pages, l'édition Tilty, les services et les démos conservées. Répéter les comparaisons visuelles et interactives sur les parties impactées, puis effectuer la passe finale prévue. Le rapport de fin identifie ce qui a été retiré, ce qui reste justifié et les incertitudes conservées.
