# Valeurs par défaut utilisables

Un défaut définit le contenu initial d’une prochaine insertion. Les cartes présentes dans une page ne prouvent pas que ce défaut est configuré. Son enregistrement ne réécrit pas les contenus existants et ne publie rien.

## Préparer le contenu

1. Inspecte le template, le propriétaire réel de la structure, `language_status` et un exemple existant complet. Reprends les conventions du projet et distingue les champs utiles des champs facultatifs volontairement vides.
2. Prépare des titres, textes et libellés courts adaptés au composant. N’invente ni faits, ni témoignages, ni liens. Conserve les valeurs valides `0` et `false` ; un lien non défini doit rester inactif.
3. Pour les champs localisés, renseigne les langues réellement utilisées et vérifie la valeur effective de chacune. Un `dv` renseigné ne compense pas des valeurs `fr` ou `en` explicitement vides.
4. Si le bloc attend un média de contenu, identifie un média de démonstration compatible avec `list_media`/`get_media`. L’image `admin.imageuid` du sélecteur de blocs n’est pas l’image de contenu d’une carte. Sans média approprié, annonce ce manque et ne présente pas le défaut comme complet.

## Lire, prévisualiser, enregistrer

| Propriétaire | Lecture | Écriture et confirmations |
| --- | --- | --- |
| Template local | `get_template_architecture` | `update_template_architecture` : `confirmedByUser=true` |
| Structure partagée | `get_shared_structure` | `update_shared_structure` : `confirmedByUser=true`, `confirmedSharedImpact=true` |
| Contenu global | `update_global_structure` sans patch | `update_global_structure` : `confirmedGlobalImpact=true` |

La lecture fournit `fieldDefinitions[].defaultValue` : `isSet` distingue l’absence de réglage ; `storedValue` montre sa valeur enregistrée ; `value` est la forme éditoriale réutilisable dans le patch. Lis aussi le défaut des conteneurs ancêtres : leurs valeurs explicites priment sur un défaut enfant.

Utilise `set_default_value` avec `targetPath` ou `targetAid` issu de cette lecture et `defaultValue`. Pour une structure partagée, le chemin est relatif au propriétaire ; la chaîne vide cible sa racine. Le patch remplace **tout le défaut de cette cible** : conserve les autres enfants et traductions lus lorsque tu ne souhaites pas les changer.

Formes de valeur, récursivement :

- Pour un champ scalaire localisé, renseigne les valeurs par langue et conserve `dv` si le défaut lu contient déjà une valeur générique. Pour un champ non localisé, place la valeur sous `dv`.
- objet : propriétés nommées d’après ses champs ;
- liste : `[{"itemType":"type identifié","value":...}]` ;
- aucun DTO Atomic complet ni AID dans la valeur.

Par exemple, pour une liste `items` dont la possibilité identifiée est `card`, les titres localisés de deux cartes s’expriment ainsi :

```json
{
  "operation": "set_default_value",
  "targetPath": "features.items",
  "defaultValue": [
    {"itemType": "card", "value": {"title": {"fr": "Un contenu clair", "en": "Clear content"}}},
    {"itemType": "card", "value": {"title": {"fr": "Une édition simple", "en": "Simple editing"}}}
  ]
}
```

Ce fragment illustre les titres : ajoute les textes, libellés et médias réellement attendus par le composant avant de proposer un défaut complet. Retrouve les chemins et possibilités dans le projet ; ne reprends pas ces noms par hypothèse.

Exécute d’abord `dryRun=true` avec le `structureFingerprint` actuel. Examine l’avant/après et les consommateurs ; les changements portent sur les prochaines insertions. Après accord sur ce résultat, répète les mêmes patchs et fingerprints de lecture/plan (`planFingerprint`) avec `dryRun=false` et les confirmations du propriétaire. Pour les templates locaux et les globals, sépare ce lot de toute autre opération de structure. Un plan périmé doit être relu et reconstruit en préservant les modifications simultanées.

`reset_default_value` retire uniquement le réglage de la cible, sans `defaultValue` dans son patch. Les défauts enfants ou déduits du HTML peuvent alors s’appliquer de nouveau. L’absence, `null`, une collection vide `[]` et une valeur locale vide sont distincts à la lecture. L’insertion conserve les normalisations natives du type : n’affirme pas que `null` restera littéralement `null` dans le rendu.

## Vérifier une insertion réelle

Après enregistrement, relis les défauts complets. Sur une page de test autorisée, utilise `describe_page_content`, puis `update_page_content` avec un vrai `append_list_item`, le type identifié et le nouveau fingerprint. Un dry-run seul ne teste pas l’insertion. Relis ensuite le contenu inséré avec les valeurs incluses.

Vérifie le nombre d’items **et** les titres, textes, libellés effectifs dans chaque langue utilisée, les références médias résolues et le rendu de l’aperçu dans ces langues. Compare les contenus préexistants, leurs traductions, médias, ordre et identités ; deux insertions successives doivent recevoir des identités distinctes. La création par MCP n’exige pas de navigateur ; le contrôle de rendu reste une étape séparée.

Ne conclus jamais sur le seul nombre d’items ou une sauvegarde réussie. Si l’insertion réelle ou son rendu n’a pas été vérifié, annonce exactement ce contrôle manquant. Si un essai précédent a inséré un bloc vide, corrige uniquement ce bloc identifié dans le périmètre autorisé, sans écraser les modifications éditoriales ultérieures de l’utilisateur ni les blocs voisins.
