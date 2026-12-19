# Vignettes de blocs dans « Ajouter »

La vignette doit permettre à l’éditeur de reconnaître la composition du bloc d’un coup d’œil. Tilty affiche déjà le libellé sous l’image.

## Du rendu du site à la planche

1. Avec `get_template_architecture`, relève les types d’items, leurs libellés et les `previewImage` voisines. Trouve une page qui affiche chaque bloc avec un contenu représentatif, puis ouvre son aperçu. Au besoin, rends le HTML et le CSS du site avec des données d’exemple autorisées qui révèlent la composition (plusieurs images pour une galerie, plusieurs cartes pour une liste de liens).
2. Affiche le bloc dans le navigateur et attends que les polices et les images soient visibles. Fais défiler jusqu’au bloc pour déclencher le chargement différé et la fin des animations. Capture le bloc seul, sans barre de navigation, interface d’administration ou élément masquant le rendu.
3. Recadre autour de ce qui distingue le bloc. Garde sa typographie, ses couleurs, ses proportions et ses vrais médias d’exemple. Les titres, légendes et boutons du bloc peuvent rester visibles. Laisse au sélecteur le libellé de l’option. Si la réduction gomme la composition, resserre les espaces ou assemble deux portions du même bloc en gardant leur ordre et leurs alignements.
4. Compare les vignettes côte à côte à la taille réelle du sélecteur, en tenant compte du recadrage quand l’image remplit la carte. À défaut de mesure, prends environ 260 × 120 px pour la planche et exporte les fichiers à deux fois cette taille. Masque un instant les libellés pour vérifier que des blocs différents se distinguent au premier regard. Harmonise la densité et les marges tout en préservant la composition propre à chaque bloc.

**Exemple Madrid82.** Pour Couverture, garde le vrai titre et le haut de la grande photo. Pour Galerie, cadre le passage d’une photo pleine largeur à deux portraits côte à côte. Pour Projets associés, garde les trois cartes et la ligne de titre sous chaque photo. La même illustration générique ne permettrait pas de choisir entre ces trois mises en page.

Si tu ne peux obtenir ni capture ni rendu local fidèle, indique ce qui manque et propose l’icône du bloc. Si la demande porte sur un essai, présente les vignettes et la planche de comparaison.

## Affecter les images

Quand l’affectation est demandée, téléverse chaque image avec `mediaScope=system` et `origin="list item thumbnail"`. Pour une capture disponible sur disque, suis [le parcours d’envoi local](local-images.md). Vérifie les médias avec `get_media`.

Affecte chaque UID de média au bon type d’item via `admin.imageuid`. Identifie le propriétaire de la structure. Pour un modèle de template local, soumets le patch avec `update_template_architecture`, le `structureFingerprint` et `dryRun=true`, puis sauvegarde après confirmation. Relis l’affectation et ouvre « Ajouter » pour vérifier les images, le cadrage et la distinction entre voisins. Signale tout contrôle que tu n’as pas pu effectuer.
