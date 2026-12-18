---
name: tilty-media
description: "Rechercher, afficher, téléverser, décrire, taguer, affecter et supprimer les images, vidéos, sons et documents de la médiathèque Tilty."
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
- Fichier fourni par l’utilisateur ou fichier local non généré : `upload_media(file=…)`.
- `sourceUrl` est réservé à un fichier déjà public HTTP(S) ou à un client de test ; ce n’est jamais un substitut à un fichier local ou généré.

Ne copie pas un identifiant interne ChatGPT, une miniature de conversation, un chemin local ou une URL Markdown dans `file`. Si le client ne lie pas l’artifact au paramètre fichier, demande de joindre le fichier ou de régénérer l’image pour un upload immédiat.

`mediaScope=content` convient aux médias éditoriaux. `system` convient aux ressources techniques comme les aperçus d’items de liste ; pour ceux-ci, utilise `origin="list item thumbnail"`, un visuel schématique cohérent avec les voisins, ratio 13:6, sans texte embarqué.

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

