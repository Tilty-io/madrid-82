# Patchs de contenu d’une page

## Toujours décrire avant d’écrire

1. Résous la page exacte avec `find_pages`/`list_pages` puis `get_page` si nécessaire.
2. Appelle `describe_page_content`, avec `includeValues=true` si la valeur actuelle doit être préservée ou comparée.
3. Choisis les chemins, locales, types d’items, index et `itemAid` exactement dans cette réponse.
4. Réutilise le `structureFingerprint` inchangé dans `update_page_content`, sauf si un contexte compact permet explicitement au MCP de le résoudre.

Si le fingerprint a changé, arrête et redécris : l’architecture n’est plus celle sur laquelle le patch a été préparé.

## Définir un champ

```json
{
  "operation": "set_field",
  "path": "hero.title",
  "locale": "fr",
  "value": "Nouveau titre"
}
```

`operation` vaut `set_field` par défaut, mais rends-la explicite dans un plan complexe. La valeur doit suivre le `valueContract` du champ. Pour un champ non localisé, omets `locale`; pour un champ localisé, utilise une locale réelle, jamais `dv`.

Un chemin dans une liste utilise l’index concret retourné, par exemple `blocks[0].title`. Ne devine pas l’index depuis l’ordre visuel si la description expose l’identité de l’item.

## Ajouter un item de liste

```json
{
  "operation": "append_list_item",
  "path": "blocks",
  "itemType": "feature",
  "fields": [
    {"path": "title", "locale": "fr", "value": "Titre"},
    {"path": "description", "locale": "fr", "value": "Description"}
  ]
}
```

- `path` vise le champ liste, pas un index d’item ;
- `itemType` provient de `lists[].possibilities` ;
- chaque entrée `fields` suit le type et la localisation de la possibilité ;
- n’ajoute pas un item vide ou un type supposé.

## Supprimer un item de liste

```json
{
  "operation": "remove_list_item",
  "path": "blocks",
  "index": 0,
  "itemAid": "aid-retourne-par-la-description"
}
```

Le chemin peut aussi se terminer par l’index selon le contrat renvoyé. Utilise `itemAid` quand il est disponible : l’outil vérifie que l’item à cet index est encore le même. Une divergence indique une modification concurrente ; redécris au lieu de supprimer un autre item.

## HTML riche, liens, fichiers, pages et sélections

- HTML riche : la valeur est la chaîne HTML complète compatible avec son composant. Lis `rich-text-and-links.md`.
- Fichier : passe un UID `media@…` résolu et compatible.
- Page : passe un UID `htmlpage@…` résolu.
- Lien : passe l’objet `linkType/value/suffix/target`.
- Sélection : passe toute la configuration canonique ; ne modifie pas un sous-champ arbitraire en oubliant les autres règles.

## Dry-run, écriture et vérification

Pour un patch complexe, une liste ou une valeur riche, appelle d’abord `update_page_content` avec `dryRun=true`. Vérifie les `appliedPatches`, le chemin, la locale et les valeurs résolues. Rejoue le même plan avec `dryRun=false` seulement s’il correspond à la demande.

Après écriture, rappelle `describe_page_content` sur les chemins/locales touchés. La mise à jour de contenu ne publie pas la page.

## Contextes compacts

Un `[tyctx ...]` peut déjà cibler page, champ, liste ou item. Transmets-le intact. Ne combine pas un contexte d’un projet avec un UID d’un autre, et ne transforme pas un contexte `tiltyvar` en page. Si le contexte résout une liste ou un item, laisse le MCP appliquer ses contraintes au patch au lieu de reconstruire un chemin différent.

