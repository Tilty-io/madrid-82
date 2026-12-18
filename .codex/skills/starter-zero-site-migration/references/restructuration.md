# Réorganiser une architecture déjà renseignée

Lire cette référence avant tout changement de parent, renommage consommé ailleurs ou suppression de champ rempli. Les confirmations de perte de données restent distinctes du typage technique automatique.

## Préparer la conservation

Lire l'architecture, les types, composants, localisations, valeurs, listes, identités et miroirs actuels. Sauvegarder les données nécessaires dans un emplacement protégé. Rechercher tous les consommateurs, y compris d'autres pages ou templates.

Établir une table : ancien chemin, nouveau chemin, propriétaire éditorial, consommateurs, type, composant, localisation, références médias, règle de conservation et contrôle attendu. Prévoir un arbre lisible avec les médias.

Vérifier les capacités courantes du MCP. La référence disponible de [move_field](../../tilty-template-development/references/architecture-patches.md) décrit un réordonnancement dans le parent actuel, sans déplacement inter-parent. Relire la version installée avant de choisir la stratégie.

## Migrer sans supprimer prématurément

1. Prévisualiser le plan et expliquer ses impacts, en réutilisant les accords acquis pour leur périmètre.
2. Créer les nouveaux groupes et champs sans retirer les anciens.
3. Relire les valeurs courantes juste avant leur copie ; ne pas réinjecter une sauvegarde devenue obsolète après des modifications éditoriales.
4. Copier chaque valeur dans sa locale et préserver les références médias. Pour les collections, conserver ordre et identités autant que le contrat le permet.
5. Relire et comparer chaque valeur, référence et collection. Documenter les identités réellement conservées et celles que l'API impose de recréer.
6. Modifier les vraies sources et tous leurs consommateurs : scopes, expressions relatives, aperçus inter-templates et miroirs concernés.
7. Construire, synchroniser et prouver la concordance des empreintes. Recetter les rendus localisés et l'édition réelle.
8. Retirer seulement ensuite les anciens champs, après le dry-run et les confirmations exigées. Relire, analyser et recetter à nouveau.

Un échec de copie, une différence de valeur ou une synchronisation inachevée bloque le retrait. Conserver l'état précis et reprendre depuis la dernière étape prouvée. Ne pas annoncer une conservation de toutes les identités si des champs ont été recréés.

## Contrôler les sources et la reprise

Lorsque la modification porte sur les liaisons éditoriales, comparer également le HTML avant/après en neutralisant uniquement les attributs Tilty concernés : balises, classes, textes, médias, hooks et réglages vidéo non concernés doivent être conservés.

Un build isolé ne doit pas être observé comme source incomplète par Tilty, ni être scanné comme source par l'audit de conformité. Vérifier la destination avant de lancer la génération.

Consigner des états distincts : groupes créés, valeurs copiées, valeurs relues, sources locales corrigées, build vérifié, synchronisation confirmée, rendu/édition recettés, anciens champs retirés. Aucune de ces étapes ne suffit à prouver les suivantes.
