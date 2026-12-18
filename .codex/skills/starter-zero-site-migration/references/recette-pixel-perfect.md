# Recette pixel perfect visuelle, interactive et temporelle

## Définir la couverture

La couverture normale comprend au moins une page par modèle et variante de composition, l'accueil, la 404 et les cas difficiles : texte long, contenu absent, nombreux documents, menus ou composants particuliers. Comparer ces pages dans les langues retenues. Décrire les cas non vérifiés.

Effectuer une passe sur le socle, une sur le pilote, des passes pendant l'intégration des familles, puis une passe finale après raccordements et nettoyage.

Réutiliser les preuves encore valables selon [les contrôles acquis](execution-et-progression.md#réutiliser-les-contrôles-acquis). Rejouer les scénarios affectés par une modification ; vérifier les contenus, médias et URLs propres à chaque page sans répéter toute la recette du modèle sur chaque page. La passe finale couvre les modèles, variantes et écarts restants ; elle ne déclenche pas la revue exhaustive optionnelle.

Avant de valider le pilote ou la recette finale, appliquer le [contrôle de l'assistant Tilty](integration-et-redirections.md#contrôler-lassistant-tilty) après stabilisation de la synchronisation maintenue active. Corriger les erreurs puis vérifier leur disparition ; conserver toute erreur persistante ou tout contrôle inaccessible comme point ouvert dans le bilan.

Largeurs par défaut : **1440 px desktop, 768 px tablette, 390 px mobile**. Fixer et enregistrer aussi hauteur, ratio de pixels, zoom, navigateur et mode d'entrée. Compléter aux breakpoints observés et aux dimensions où une composition change. Une largeur mobile simulée à la souris ne prouve pas à elle seule un comportement tactile.

## Comparer dans les mêmes conditions

Utiliser la même langue, les mêmes contenus et états, des ressources entièrement chargées, une position de scroll identique et des préférences comparables. Documenter consentement, stockage, thème et mouvement réduit lorsque ces états influencent le résultat.

Comparer le vieux site avec la source construite et effectivement synchronisée du nouveau site. Vérifier les liens et les empreintes avant d'attribuer un écart au code courant.

Stabiliser les captures statiques à un état identifié. Pour les tests d'animation, observer son déroulement réel ; ne pas neutraliser l'effet que l'on cherche à comparer. Ne pas transformer, recadrer ou masquer une zone défectueuse pour améliorer artificiellement la comparaison.

## Vérifier rendu et interactions

Comparer pages entières et détails : positions, dimensions, marges, espaces, polices, graisses, interlignes, interlettrages, retours à la ligne, couleurs, images, recadrages, bordures et superpositions.

Rejouer les mêmes scénarios sur les deux sites :

- Entrée et sortie du hover, transformations, couleur, déplacement et retour à l'état initial.
- Scroll dans les deux sens, seuils, apparitions, parallaxe, éléments fixes et ancres.
- Ouverture et fermeture des menus, accordéons et modales ; navigation au clavier et actions tactiles pertinentes.
- Transitions entre états et pages, animations, carrousels, commandes, rythme et boucles.

Comparer **déclenchement, états intermédiaires et état final**, ainsi que durée, délai, amplitude, trajectoire et courbe. Une interaction approximative reste un écart. Les améliorations d'accessibilité ou différences intentionnelles suivent une décision explicite lorsqu'elles changent le comportement de référence.

## Prouver, corriger, vérifier

Conserver les captures côte à côte, superpositions, images de différence, relevés géométriques et typographiques, mesures temporelles ou vidéos utiles. Utiliser le [tableau de comparaison](../assets/dossier/comparaisons.csv) pour relier chaque observation à sa page, langue, état et version.

Lire réellement les captures et contextualiser les mesures. Un pourcentage global de différence ne doit pas masquer un défaut visible. Un fond identique ne prouve pas la typographie, et une géométrie identique ne prouve pas l'animation.

Corriger la vraie source en respectant [la conformité de styles](../../starter-zero-style-compliance/SKILL.md), construire, synchroniser et répéter la comparaison. Après une correction partagée, revérifier les variantes consommatrices concernées.

Présenter les écarts résiduels avec leur localisation, impact et preuve. Ils restent ouverts jusqu'à correction ou acceptation explicite. Ne pas annoncer une identité absolue des pixels ou du temps sans preuve correspondante. Un test non réalisable reste non vérifié.

## Proposer la revue exhaustive

En fin de chantier, après les passes ciblées, demander :

> Souhaitez-vous une revue pixel perfect exhaustive de toutes les pages du nouveau site, dans toutes les langues, sur desktop, tablette et mobile, interactions comprises ? Cette vérification peut être longue compte tenu du nombre de combinaisons.

Annoncer le volume réel de pages, langues, formats et scénarios ; donner une estimation de durée seulement si elle est fondée. Ne pas lancer cette extension sans accord. Si elle est acceptée, reprendre la boucle comparaison, correction et vérification pour tout ce périmètre. Sinon, conserver le bilan précis de la couverture normale.
