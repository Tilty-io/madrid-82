# Patchs de contenu d’une page

## Toujours décrire avant d’écrire

1. Résous la page exacte avec `find_pages`/`list_pages` puis `get_page` si nécessaire.
2. Appelle `describe_page_content`, avec `includeValues=true` si la valeur actuelle doit être préservée ou comparée.
3. Choisis les chemins, locales, types d’items, index et `itemAid` exactement dans cette réponse.
4. Réutilise le `structureFingerprint` inchangé dans `update_page_content`, sauf si un contexte compact permet explicitement au MCP de le résoudre.

Si le fingerprint a changé, arrête et redécris : l’architecture n’est plus celle sur laquelle le patch a été préparé.

Les listes peuvent définir `minItems` et `maxItems`. Chaque occurrence hors limites figure dans `editorialWarnings`. Pour les blocs manquants, présente les modèles de la première liste concernée et attends le choix de l’utilisateur. Une liste existante en écart peut être corrigée par étapes. L’avertissement reste informatif pour la publication.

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
  "index": 1,
  "itemType": "feature",
  "fields": [
    {"path": "title", "locale": "fr", "value": "Titre"},
    {"path": "description", "locale": "fr", "value": "Description"}
  ]
}
```

- `path` désigne le champ liste.
- `index` est facultatif. Il va de zéro à la longueur de la liste. Omettre cet argument ajoute le bloc en fin de liste.
- `itemType` provient de `lists[].possibilities`.
- Chaque entrée `fields` suit le type et la localisation de la possibilité.
- n’ajoute pas un item vide ou un type supposé.

## Déplacer ou intervertir des blocs

```json
{"operation":"move_list_item","path":"blocks","index":0,"itemAid":"aid-du-titre","toIndex":1}
```

`index` et `itemAid` identifient ensemble le bloc source. `toIndex` désigne sa position finale, de zéro au dernier index de la liste.

```json
{"operation":"swap_list_items","path":"blocks","itemAid":"aid-du-titre","otherItemAid":"aid-de-la-citation"}
```

Pour un échange, identifie chaque bloc par son index (`index`, `otherIndex`) ou par son AID (`itemAid`, `otherItemAid`). Si tu fournis les deux pour un bloc, ils doivent désigner le même élément. Les deux opérations conservent les identifiants, les valeurs et le modèle de chaque bloc.

Les chemins désignent la liste. Pour une liste à la racine des données, passe `.`. Dans un appel contenant plusieurs patchs, chaque index s’applique à l’ordre obtenu après les patchs précédents.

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

### Modifier le critère d’une sélection

1. Décris la page avec `responseMode="standard"` et `includeValues=true` pour obtenir le contrat et la configuration actuelle du champ `selection`.
2. Résous la page ou le média recherché, si le champ comparé est une référence ; inspecte les architectures des types de pages sélectionnés pour connaître le champ commun, son type et sa localisation.
3. Préserve types, tags, exclusion, tri et limite, puis ajoute ou remplace uniquement `filter` dans cette configuration. Lis `atomic-field-types.md` pour les opérateurs et langues.
4. Passe la configuration complète à `set_field`, sur le chemin du champ sélection retourné par la description, avec le même fingerprint. La sélection n’est pas localisée : omets `locale`.
5. Valide en dry-run, enregistre le même patch si la modification est autorisée, puis relis la sélection pour confirmer la persistance du filtre.

Exemple de partie `filter`, après avoir résolu la page France et un champ commun `countryPage` de type `page` :

```json
{"path":"data.countryPage","operator":"eq","values":{"dv":"htmlpage@631"}}
```

L’UID ci-dessus illustre une page identifiée ; utilise toujours celui retourné par les outils du projet courant. Cette partie seule ne constitue pas une configuration de sélection complète. Pour retirer le critère, envoie la configuration conservée sans `filter`.

## Dry-run, écriture et vérification

Pour un patch complexe, une liste ou une valeur riche, appelle d’abord `update_page_content` avec `dryRun=true`. Vérifie les `appliedPatches`, le chemin, la locale et les valeurs résolues. Rejoue le même plan avec `dryRun=false` seulement s’il correspond à la demande.

Après écriture, rappelle `describe_page_content` sur les chemins/locales touchés. La mise à jour de contenu ne publie pas la page.

## Contextes compacts

Un `[tyctx ...]` peut déjà cibler page, champ, liste ou item. Transmets-le intact. Ne combine pas un contexte d’un projet avec un UID d’un autre, et ne transforme pas un contexte `tiltyvar` en page. Si le contexte résout une liste ou un item, laisse le MCP appliquer ses contraintes au patch au lieu de reconstruire un chemin différent.

