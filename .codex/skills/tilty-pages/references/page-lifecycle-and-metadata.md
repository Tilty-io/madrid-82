# Cycle de vie et métadonnées d’une page

## Quand utiliser cette fiche

Utilise-la pour créer une page, la renommer, changer son type/template, son brouillon, sa date, sa miniature, ses tags, son URL ou ses métadonnées SEO, et pour la supprimer.

## Rechercher et lire

- `find_pages` : recherche textuelle dans `name`, `template`, `seo.slug`, `seo.title`, `seo.description` ou `data/content`. Le résultat compact déduplique par page.
- `list_pages` : inventaire, avec `includeDrafts` et filtre OR `tagUids`.
- `get_page` : inspection exacte par UID ou contexte. `includeData=true` n’est utile qu’en mode `standard/full` ; pour éditer les champs, préfère `describe_page_content`.

Les statuts de publication d’une page sont informatifs : `not-published`, `modified`, `published` ou `no-publish`. Une page modifiée n’est pas automatiquement publiée.

## Créer

`create_page` exige :

- `name` : nom lisible ;
- `template` : chemin exact renvoyé par `list_templates` ;
- `templateConfirmedByUser=true` seulement après choix explicite du type de page ;
- `draft` : état explicitement demandé ou confirmé.

`thumbnailMediaUid` et `seo` sont optionnels. La création n’accepte pas un template inventé et ne crée pas le fichier source du template. Après création, décris les champs avec `describe_page_content` avant de les remplir.

Si `editorialWarnings` indique des blocs manquants, la page est créée en brouillon. Présente les modèles proposés par le premier avertissement et attends le choix explicite de l’utilisateur avant tout ajout.

## Modifier les métadonnées

`update_page` accepte une cible `uid` ou un contexte et un ou plusieurs champs :

- `name` ;
- `template`, chemin existant ;
- `draft` ;
- `publishdate` au format civil `YYYY-MM-DDTHH:mm:ss`, sans fuseau ; `YYYY-MM-DDTHH:mm` est normalisé avec `:00` ;
- `thumbnailMediaUid`, UID `media@…` exact, ou `null` pour effacer ;
- `tagUids`, liste de remplacement complète ; ce n’est pas un ajout incrémental ;
- `seo`, patch décrit ci-dessous.

Changer de template peut rendre des contenus existants invisibles ou incompatibles : inspecte l’ancien et le nouveau template, expose l’impact, puis relis la page.

## SEO et URL

Le CMS gère le `<title>` et les balises meta SEO et sociales à partir des métadonnées de page et de sa miniature. Utilise les champs ci-dessous ; n’ajoute aucun attribut `ty-*` sur `<meta>` ou `<title>` dans les sources HTML, même `ty-content` ou `ty-bind:content`.

Les valeurs `seo.slug`, `seo.title` et `seo.description` sont des objets par locale, par exemple :

`{"slug":{"fr":"equipe","en":"team"},"title":{"fr":"Notre équipe","en":"Our team"}}`

Autres champs :

- `priority` : nombre de `0.0` à `1.0` pour le sitemap ;
- `changefreq` : `always`, `hourly`, `daily`, `weekly`, `monthly`, `yearly` ou `never` ;
- `hideid` : retire ou conserve le suffixe d’identifiant généré dans l’URL ;
- `noindex` : demande une directive robots `noindex`.

Ne confonds pas le nom interne de page, le titre SEO et le titre éditorial rendu. Confirme la locale et relis les URLs résolues après changement de slug/hideid.

## Miniature et tags

Choisis la miniature avec `list_media`/`get_media` et utilise son UID seulement dans l’appel. Utilise `list_tags(scope=pages)` avant de remplacer `tagUids`. Les tags système sont verrouillés et peuvent exiger les droits architecte.

## Supprimer

`delete_resource` supporte `htmlpage@…`, `media@…` et `redirection@…` :

1. identifie la ressource exacte et appelle `dryRun=true` ;
2. présente son nom, son type et l’impact en précisant que rien n’est supprimé ;
3. attends une confirmation explicite ;
4. rejoue exactement les valeurs de `confirmation.set` en interne ;
5. vérifie l’absence de la ressource.

Une page index ou 404 exige en plus une confirmation explicite de page spéciale et `allowSpecialPageDeletion=true`. Ne montre pas UID, fingerprint ou `confirmation.set` sauf demande de diagnostic.

