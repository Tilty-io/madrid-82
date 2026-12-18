# Structures partagées, fragments ignorés et balises interdites

## `ty-structure` : réutiliser un schéma Atomic

`ty-structure="nom"` applique une structure Atomic partagée existante au champ référencé sur la même balise. Le contenu reste stocké dans ce champ local ; seule sa structure de lecture/édition est réutilisée. Ce mécanisme n’est pas `globals.*` et ne transforme pas la valeur en contenu partagé entre pages.

Exemple pour une liste locale structurée par un modèle partagé :

```html
<section ty-list="sections" ty-structure="sections">
  <article ty-list-item="textBlock">…</article>
</section>
```

Utilise-le lorsque plusieurs champs/templates doivent suivre exactement le même schéma éditorial nommé. Ne l’ajoute pas pour éviter de modéliser un objet local simple et n’invente pas le nom : confirme la structure partagée disponible dans l’architecture/analyse Tilty.

## Gardes de déclaration

Une déclaration source est valide seulement si :

- `ty-structure` a un nom non vide ;
- la même balise porte au moins une cible publique reconnue qui identifie le champ (`ty-list`, `ty-scope`, une liaison de valeur, `ty-bind:*`, `ty-wy-edit`, etc.) ;
- toutes les cibles présentes sur cette balise se ramènent à une seule référence de donnée ; plusieurs attributs peuvent viser le même champ, mais pas des champs différents ;
- ni `ty-structure` ni un attribut cible n’est déclaré deux fois dans la balise HTML.

Ainsi `ty-text="headline" ty-title="headline" ty-structure="sharedText"` garde une seule référence, tandis que `ty-text="headline" ty-title="subtitle" ty-structure="sharedText"` est ambigu et rejeté.

Le parseur associe la structure au `targetAid` du vrai champ. Si la structure nommée ou le champ n’existe pas, corrige la source/architecture puis resynchronise ; ne crée pas une liaison à partir d’un nom supposé.

## Ordre et listes

`ty-structure` est traité avec les opérations structurelles. Sur un `ty-list`, la structure partagée doit elle-même décrire une liste compatible ; sinon le parseur conserve la branche source et signale l’incompatibilité. Les `ty-list-item` doivent correspondre aux possibilités du schéma partagé ou être explicitement énumérés dans `ty-void` si leur absence de rendu est intentionnelle.

## `ty-ignore` : fragment absent du rendu Tilty

Un élément portant `ty-ignore` est retiré avec tous ses descendants avant les autres liaisons. Il convient à un fragment de démonstration présent dans la source mais volontairement absent du rendu géré.

Les anciennes sentinelles `ty-list-item="ignore"` et `ty-list-item="ty-ignore"` sont également retirées par le parseur ; ne les produis pas dans une nouvelle intégration. Préfère un vrai type d’item, `ty-void` sur le conteneur pour un type de liste volontairement non rendu, ou `ty-ignore` pour un fragment de maquette hors données.

Ne confonds pas :

- `ty-ignore` : retire le fragment du rendu Tilty ;
- `ty-wy-ignore` : conserve le rendu mais exclut tout ou partie des interactions du mode Édition ;
- `ty-void` : reconnaît un type de donnée de liste sans lui fournir de template rendu.

## Balises `<title>` et `<meta>`

Le CMS gère le titre du document et les balises meta SEO et sociales à partir des métadonnées de page et de la miniature. Modifie `seo.title`, `seo.description` ou `seo.noindex` avec `update_page`, après identification de la page et vérification des langues. Les miroirs SEO du template peuvent relier ces métadonnées aux champs éditoriaux sans liaison dans le `<head>`.

N’ajoute aucun attribut `ty-*` sur `<title>` ou `<meta>`, notamment `ty-text`, `ty-content`, `ty-bind:content`, une condition ou un scope. Cette règle vaut aussi pour une expression comme `locale`. Ne crée pas de champs Atomic pour ces balises. Conserve les balises techniques ou personnalisées statiques, sans liaison Tilty.

## Vérification

Après synchronisation, contrôle :

1. l’absence de déclaration `ty-structure` invalide dans l’analyse ;
2. le `targetAid` et le nom de structure effectivement liés ;
3. la compatibilité des types d’items et champs avec le schéma partagé ;
4. le fait que `ty-ignore` ne supprime pas un contenu attendu ;
5. les métadonnées SEO de page et l’absence d’attributs `ty-*` sur `<title>` et `<meta>`.

