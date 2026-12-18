# Valeurs et formules par MCP

Le mode Formule est disponible par MCP lorsque `ping.mcp.capabilities.formulaValueWrites` vaut `true`. Vérifie aussi les schémas chargés du client. Une chaîne telle que `data.title` reste toujours une valeur littérale. Pour activer le calcul, utilise la cellule explicite :

```json
{"$formula":"data.title","value":"Texte manuel conservé"}
```

`value` est la valeur manuelle de repli, pas le dernier résultat calculé. Lis la valeur actuelle avant l’activation et conserve-la. Pour une image, utilise un UID de média existant ou `""` ; la lecture MCP restitue les références de média sous forme d’UID. Ne transforme jamais le contenu en une expression entre guillemets pour simuler sa conservation.

## Surfaces compatibles

| Cible | Lecture | Écriture et retrait |
|---|---|---|
| Texte ou image d’une page, y compris dans une liste | `describe_page_content` : `supportsFormula`, valeurs et langues | `update_page_content`, `set_field`, cellule dans `value`. `value:null` retire une formule existante et rétablit sa valeur manuelle. Une chaîne la remplace explicitement. |
| Texte ou image d’une variable partagée, listes comprises | `describe_var` | Même cellule dans `update_var`, avec les empreintes et l’accord d’impact global habituels. |
| Défaut de champ, objet ou liste local, global ou partagé | Outil de lecture du propriétaire, `defaultValue` complet | `set_default_value` avec cellules dans les valeurs logiques ; préserver les autres enfants/langues. Pour retirer une formule, écrire sa valeur manuelle. Ici `null` reste un défaut explicitement nul. `reset_default_value` enlève le défaut complet. |
| Nom d’une page | `get_page.nameFormula` ; `name` reste le nom effectif | `update_page.nameFormula` reçoit la cellule. `null` retire la formule et rétablit son nom manuel ; `name` explicite permet de choisir un autre texte. |
| Miniature d’une page | `get_page.thumbnailFormula` | `update_page.thumbnailFormula` reçoit une cellule image. `false` désactive le calcul et rétablit l’image manuelle ; `null` rétablit l’héritage du modèle. |
| Titre, description, slug ou chemin SEO d’une page | `get_page`, mode standard : résultats SEO et `seo.textFormulas` | Cellule dans `update_page.seo.<champ>.<langue>`. `null` retire cette seule formule et rétablit son texte manuel. Une chaîne la remplace. Les autres champs et langues restent conservés. |
| Réglages des pages d’un modèle | `list_templates` ou `get_template_architecture` : `template.pageSettings` | `update_template_architecture`, opération `update_page_settings`, objet `pageSettings` décrit ci-dessous. Aperçu, empreinte et confirmation d’architecte habituels. |

Les champs texte de choix, tags et mot de passe, les fichiers autres que des images et les autres types ne proposent pas le mode Formule. Les métadonnées des médias n’offrent pas ce mode dans le cœur. Respecte les champs en lecture seule et les contrôles des valeurs manuelles, notamment le HTML riche et les images compatibles.

Les défauts des structures gardent leur format logique : carte langue/`dv` pour les feuilles, noms des champs pour les objets, `{itemType,value}` pour les items de liste. N’envoie pas de DTO Atomic brut ni d’AID dans ces valeurs. Un défaut de structure est copié aux futures insertions ; sa modification ne remplace pas les contenus existants.

## Réglages de modèle

```json
{
  "operation":"update_page_settings",
  "pageSettings":{
    "nameFormula":{"$formula":"data.title","value":""},
    "thumbnailFormula":{"$formula":"data.image","value":""},
    "pageSeoDefaults":{"description":{"en":{"$formula":"data.summary","value":"Manual description"}}}
  }
}
```

- `nameFormula` est une règle active pour les pages du modèle, prioritaire sur une formule locale. Sa valeur manuelle est l’ancien **chemin de miroir**, éventuellement vide, et non le nom d’une page. `null` retire la règle et restaure ce chemin. Le nom calculé reste soumis aux contrôles de nom du cœur ; un résultat invalide, vide ou déjà utilisé conserve le dernier nom valide.
- `thumbnailFormula` est une formule image ou un UID de média manuel. `null` retire le réglage. Une surcharge locale de page garde la priorité sur ce réglage hérité.
- `pageSeoDefaults` est un patch par champ/langue, acceptant `dv` pour le défaut générique. Il est copié à la création ou lors d’un rétablissement explicite. `null` restaure la valeur manuelle d’une cellule existante, ou retire un défaut littéral. Les pages existantes restent intactes.
- Les réglages de nom et miniature ne sont pas un remplacement rétroactif des valeurs de contenu. Ne promets pas une réécriture immédiate de toutes les pages : les règles suivent le cycle natif de calcul/sauvegarde.

## Miroirs et vérification

Une formule de nom évite le miroir direct du nom vers le contenu. Les miroirs SEO restent prioritaires sur leurs formules locales ; une tentative d’activation locale sur un champ SEO miroir est refusée. Retire explicitement le miroir concerné avec `update_mirrors` si c’est l’intention validée. Les réglages non ciblés sont conservés.

Le nom, le titre éditorial, le titre SEO et le slug sont indépendants lorsqu’aucun miroir ne les relie. Calculer le nom avec `data.title` n’active ni la formule ni les contraintes du nom sur le champ `title` ; cela ne change pas le slug. La racine de l’accueil reste gérée par son rôle.

Après écriture, relis la cellule complète en mode standard, sa valeur manuelle et le résultat effectif. Vérifie les autres langues et voisins, puis le retrait et la restauration lorsque tu fais une recette. Les expressions invalides restent enregistrables et réparables comme dans l’éditeur ; une sauvegarde réussie ne prouve pas le calcul. Ne publie pas sans demande explicite.
