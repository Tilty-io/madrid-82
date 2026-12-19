---
name: tilty-media
description: "Gérer les images, vidéos, sons et documents de la médiathèque Tilty et créer des vignettes de blocs à partir du rendu du site."
---

# Médias Tilty

Utilise ce module pour la médiathèque et l’affectation d’un fichier à un champ. La transformation d’une image au rendu avec `resize()` est documentée dans `tilty-cel/references/format-and-resize.md`.

## Rechercher et montrer

`list_media` accepte pagination, `mediaType` (`image`, `video`, `audio`, `document`, `other`), `mediaScope` (`content`, `system`, `all`), mots-clés et filtres OR `tagUids`. Le scope `content` exclut les médias techniques.

Quand l’utilisateur demande si un fichier existe ou veut le voir, utilise `assistantDisplay.markdown` ou `media[].display.markdown`. Pour un média exact, appelle `get_media` :

- image : rends `display.markdownImage` ;
- PDF/document : rends `display.markdownLink` ;
- n’invente jamais d’URL et ne renvoie pas de balise HTML brute ;
- emploie `assistantLabel`/`displayName`/`name` en prose, pas `media@…`.

## Téléverser

- Image générée dans la conversation : `upload_generated_media` immédiatement, une fois par artifact, avec le paramètre fichier de premier niveau `file` fourni par le client.
- Fichier disposant d’une véritable liaison fournie par le client : `upload_media(file=…)`.
- Fichier autorisé sur le disque, sans pièce jointe liée par le client : appeler `create_media_upload_session`, envoyer le fichier depuis le shell à l’adresse privée retournée, puis appeler `finalize_media_upload`. Pour un petit fichier, `upload_local_media` reste disponible si le client sait composer le base64. Suivre [le parcours local](references/local-images.md).
- `sourceUrl` est réservé à un fichier déjà public HTTP(S) ou à un client de test ; ce n’est jamais un substitut à un fichier local ou généré.

Garde le lien signé privé et utilise-le depuis le shell. Si le client ne fournit ni liaison ni accès au fichier local exact, demande de joindre le fichier.

`mediaScope=content` convient aux médias éditoriaux. Pour les vignettes d’items de liste, utilise `mediaScope=system` et `origin="list item thumbnail"`.

## Créer une vignette de bloc

Pour le sélecteur « Ajouter », suis [la recette des vignettes de blocs](references/list-item-previews.md). Pars du rendu réel, cadre ce qui distingue chaque bloc et compare la série à sa taille d’affichage avant de l’affecter.

## Modifier et affecter

`update_media` modifie :

- `name` ;
- `description` ou son alias `caption`, chaîne pour une locale ou objet `{"fr":"…","en":"…"}` ;
- `tagUids`, liste de remplacement complète.

Avant d’affecter un média à un champ `file`, lis `describe_page_content` : le champ peut imposer `mediaType`, `mimeType`, `accept`, une locale et des suggestions de tags. La valeur du patch est l’UID du média retourné par l’upload ou la recherche. Une miniature de page se règle avec `update_page.thumbnailMediaUid`.

## Supprimer

Utilise `delete_resource` avec `dryRun=true`, présente le média humainement et l’impact d’usage, puis attends la confirmation explicite avant de rejouer `confirmation.set`. Ne supprime jamais un fichier simplement parce qu’il semble inutilisé ou parce qu’un nouvel upload le remplace.

## Vérifier

Relis le média avec `get_media` après upload ou modification. Après affectation, relis le champ de page. Un upload ou une modification de média ne publie pas le site.

