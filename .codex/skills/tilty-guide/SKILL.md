---
name: tilty-guide
description: "Comprendre et utiliser un projet Tilty au quotidien : templates HTML, pages, contenus structurés, variables globales, médias, langues, synchronisation et publication. À lire lors de la première intervention, pour expliquer Tilty ou pour installer et mettre à jour son guide et ses skills depuis le MCP."
---

# Guide de prise en main Tilty

Tilty est un CMS HTML-first : le projet conserve la maîtrise de son HTML, de ses styles et de ses scripts, tandis que Tilty relie les templates aux contenus éditoriaux avec les attributs `ty-*` et un langage d’expressions strict.

## Deux couches complémentaires

- Le MCP reste simple, léger, strict et précis : il inspecte ou modifie les données du site avec des outils bornés et des réponses compactes.
- Le kit installable est la base documentaire de l’agent : ses skills courts routent vers des références modulaires exhaustives pour manipuler les données ou tiltyfier le vrai HTML sans rien inventer.

Ne charge pas toute la base à chaque appel. Lis ce guide une fois, puis seulement le skill et les références de la fonctionnalité utilisée.

## Le modèle en une minute

- Un **template** définit la structure HTML et le modèle de contenu attendu.
- Une **page** utilise un template et porte ses contenus, son URL et ses métadonnées.
- Une **variable globale** porte un contenu réellement partagé, par exemple la navigation ou le footer.
- La **médiathèque** centralise les images et fichiers utilisés par les contenus.
- Les **langues** déterminent les variantes éditoriales disponibles.
- La **publication** applique l’état validé au site public ; elle reste une action distincte et explicite.

## Sources de vérité

| Besoin | Source à modifier |
|---|---|
| Structure, mise en page, composants | Fichiers HTML/CSS/JS locaux |
| Champs attendus par un template | Attributs `ty-*` de la source et architecture Tilty associée |
| Texte, liens, médias et données propres à une page | Contenu structuré de la page |
| Navigation, footer et libellés communs | Variables globales |
| Titres SEO, description, URL, indexation | Métadonnées de la page |
| Fichiers et images | Médiathèque |

Ne corrige pas un problème de layout dans un champ HTML riche et ne remplace pas une modification de source par une écriture dans l’architecture enregistrée du template.

## Métadonnées du document

Le CMS gère le titre du document et les balises meta SEO et sociales à partir des métadonnées de la page, de sa miniature et de la langue courante. Pour modifier le titre, la description ou l’indexation, lis la page avec `get_page`, vérifie les langues avec `language_status`, puis utilise le patch `seo` de `update_page`.

N’ajoute aucun attribut `ty-*` sur une balise `<meta>` ou `<title>`, y compris `ty-content`, `ty-bind:content` ou une liaison à `locale`. Ne crée pas de champs Atomic pour alimenter ces balises. Les métadonnées personnalisées et les balises techniques comme `charset` et `viewport` peuvent rester statiques dans le template, sans liaison Tilty.

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Titre de maquette</title>
</head>
<body>
  <h1 ty-text="title">Titre éditorial</h1>
</body>
```

Le titre de maquette est remplacé par le titre SEO géré dans Tilty. Le `<h1>` reste un contenu éditorial distinct.

Pour ajouter Google Search Console, suis `workflow_help` avec `goal=google_search_console` et les modules `tilty-seo-audit`/`tilty-project`. La tâche comprend aussi le lien dans les services externes : ne t’arrête pas à la balise de vérification et à la synchronisation HTML. Les accès aux services se gèrent avec `list_external_services`/`upsert_external_service` et les activations des outils d’audit avec `list_audit_tools`/`update_audit_tools`.

## Cycle de travail courant

1. Identifie le projet avec `about` ou `project_status`, puis lis son contexte et ses langues.
2. Retrouve la page, le template, la variable ou le média exact avant toute modification.
3. Lis la structure et la valeur actuelles. Ne devine ni UID, ni champ, ni locale.
4. Modifie les sources HTML/CSS/JS dans le projet local lorsque le besoin concerne le template.
5. Exécute le build prévu par le projet, puis synchronise sa sortie complète via le MCP ou le dossier connecté dans Tilty.
6. Vérifie le template avec `list_templates`, `get_template_architecture` ou `analyze_template_architecture`, notamment `source.exists`, `source.sha1`, `tyAttributes` et `analysisAvailable`.
7. Pour les contenus, utilise d’abord les outils de description, puis applique le plus petit patch possible.
8. Relis le résultat après écriture. Ne publie que si l’utilisateur l’a demandée.

Le MCP peut synchroniser le build compilé avec `sync_source_files`, après activation par un code à quatre chiffres saisi par l’utilisateur. Le code est redemandé après huit heures sans activité MCP réussie ou vingt-quatre heures après confirmation. Les pings et les consultations ou renouvellements de synchronisation ne prolongent pas ce délai. `source_sync_status` indique qui synchronise, sur quel navigateur et quel système ; cela ne prouve pas la fin du build. Une reprise de session du même compte exige un nouveau code humain via `request_takeover` puis `confirm_takeover`, lié au détenteur présenté. Lis la référence de `tilty-template-development` pour le transfert et les vérifications. La publication reste une action distincte.

Si une synchronisation devient anormalement longue ou remonte beaucoup de fichiers inutiles, le module `tilty-template-development` doit proposer d’examiner `.tiltyignore`. Il vérifie d’abord la racine synchronisée, puis n’ajoute que des exclusions précises, justifiées et testées ; il ne masque jamais des familles entières de templates ou d’assets par défaut.

## Attributs `ty-*` essentiels

```html
<h1 ty-text="title">Titre de démonstration</h1>
<div ty-html="body"><p>Contenu riche</p></div>
<img ty-src="hero.image" ty-alt="hero.alt">
<a ty-href="cta.link" ty-text="cta.label">En savoir plus</a>
<section ty-if="published">Contenu publiable</section>
<section ty-scope="hero">
  <h2 ty-text="title">Titre du héros</h2>
</section>
<ul ty-list="features">
  <li ty-list-item="feature" ty-text="title">Fonctionnalité</li>
</ul>
<button ty-bind:aria-label="buttonLabel" ty-text="buttonLabel">Action</button>
```

- `ty-text` injecte du texte ; `ty-html` injecte un contenu HTML prévu comme tel.
- `ty-src`, `ty-href`, `ty-alt`, `ty-class`, `ty-style` et les autres cibles directes lient la valeur correspondante.
- `ty-if` conditionne un élément.
- `ty-scope` change le contexte courant.
- `ty-list` et `ty-list-item` décrivent une collection et son item.
- `ty-selection` résout des pages ; ses enfants directs `ty-selection-item` choisissent le premier fragment dont la condition est vraie, avec un fallback vide placé en dernier.
- `ty-bind:nom-attribut` lie explicitement un attribut HTML, ARIA, `data-*` ou SVG sans cible directe.

N’invente jamais un attribut `ty-*`. `ty-attr` est historique : produis des `ty-bind:*` explicites. N’écris jamais les attributs `*-done`, `ty-wy-edit-aid`, `ty-aids` ou `ty-iid-*`, qui sont générés par Tilty.

## Expressions de templates essentielles

Une expression est relative au scope courant. Une liaison directe reste le meilleur choix tant qu’aucune transformation n’est nécessaire.

```html
<h1 ty-text="title">Titre</h1>
<p ty-text="hero.subtitle">Sous-titre</p>
<small ty-text="globals.footer.copyright">Mention commune</small>
<span ty-if="locale == 'fr'" ty-text="label">Libellé français</span>
```

Les identifiants de contexte sont `this`, `parent`, `root`, `globals`, `locale` et `index`. Tilty utilise un profil CEL strict sous le capot, mais l’agent doit raisonner d’après l’intention du template. Les formes `var()`, `value`, `$champ`, `locale()`, `index()`, `.includes()`, `ty-attr` et `db(uid)` sont historiques ou supprimées : signale-les avant de proposer leur remplacement.

## Lire et modifier avec le MCP

- Vue d’ensemble et diagnostic : `about`, `project_status`, `language_status`, `publication_status`, puis `mcp_diagnostics` seulement en cas d’erreur ou lenteur.
- Pages et contenu : `find_pages` ou `list_pages`, puis `get_page`, `describe_page_content`, `update_page` ou `update_page_content`.
- Templates : `list_templates`, `get_template_architecture`, `analyze_template_architecture` et `workflow_help` avec `goal=template_source_files`.
- Contenus partagés : `describe_var`, puis `update_var`; montre l’impact global et effectue le dry-run demandé avant l’écriture.
- Libellés traduits partagés : lis [la référence de modélisation](../tilty-structured-content/references/shared-globals.md#regrouper-les-traductions-par-usage) avant de proposer les champs.
- Médias : `list_media`, `get_media`, puis l’outil d’upload ou de mise à jour approprié.
- Tags : `list_tags`, puis `manage_tags`; les affectations de pages/médias sont des listes de remplacement complètes.
- Redirections : `list_redirections`, appels unitaires ou `migrate_redirections` pour une migration prouvée.
- Publication : `publication_status`, choix explicite du serveur, challenge de confirmation et suivi de l’opération.

Respecte les `nextRecommendedTools` et les `humanActions` renvoyés. Lorsqu’un contexte compact `[tyctx ...]` est fourni, transmets-le sans le réécrire et conserve l’identifiant projet attendu.

## Modules spécialisés

Lis ensuite seulement les modules utiles au chantier.

Pour exploiter le MCP et les données du site :

- `tilty-project` : contexte, capacités et diagnostic ;
- `tilty-pages` : cycle de vie, brouillons, URLs, miniatures et SEO ;
- `tilty-structured-content` : types Atomic, patchs, listes, HTML riche et globals ;
- `tilty-media`, `tilty-tags`, `tilty-languages`, `tilty-redirections` et `tilty-publication` : contrats spécialisés correspondants.

Pour travailler comme architecte sur le code HTML :

- `tiltyfication` : méthode complète à partir de la vraie source, sans invention ;
- `tilty-attributes` : grammaire des attributs, scopes, listes, sélections, WYSIWYG et rafraîchissement partiel ;
- `tilty-cel` : langage d’expressions, fonctions, dates, nombres et images ;
- `tilty-template-development` : création/import de HTML, unités éditoriales et formatage, patchs d’architecture, build, synchronisation et recette ;
- `tilty-cel-migration` : modernisation des anciennes syntaxes ;
- `tilty-seo-audit` et `tilty-site-redesign` : audits et refontes transverses.

## Règles d’or

- Lis avant d’écrire et identifie toujours la cible exacte.
- N’invente aucune balise, aucun attribut, type, champ, chemin, locale, UID, composant ou propriété publique.
- Interdiction absolue : aucun identifiant de donnée Tilty en dur dans un template, ses expressions, styles ou scripts, même vérifié via le MCP. Cela couvre les IDs numériques, UID de pages/médias et `aid` ; les attributs HTML `id` restent autorisés pour les ancres, l’accessibilité et les hooks JavaScript.
- Les références et choix éditoriaux restent dans les données Tilty. Pour retirer une entrée de navigation, modifie sa liste ; n’ajoute aucune exclusion par ID, UID, URL ou libellé codé en dur dans le template. Lis le workflow de `tiltyfication` pour choisir la liaison adaptée.
- Garde les contenus propres à une page dans la page ; utilise `globals.*` seulement pour le partagé.
- Modifie la vraie source locale pour tout changement de template, puis construis, synchronise et vérifie.
- Préserve les types, locales, items de liste et identités Atomic existants.
- Utilise les dry-runs et confirmations annoncés par les outils avant une action à impact large ou destructif.
- Ne publie pas, ne supprime pas et ne remplace pas silencieusement.

## Mettre à jour ce guide et les skills

Une demande explicite d’installation, de mise à jour, de rafraîchissement ou de réinstallation vaut consentement pour cette opération. Ne repose pas la question de confirmation du kit.

La source de vérité est le MCP Tilty connecté, pas cette copie locale :

1. Appelle `resources/list` sur le MCP connecté.
2. Lis son manifeste courant et son guide d’installation avec `resources/read`.
3. Compare `kitVersion` et le `sha256` de chaque artifact aux fichiers installés.
4. Récupère depuis ce même MCP chaque artifact différent, ou son archive versionnée.
5. Mets à jour l’unique skill root déjà utilisé par le projet.
6. Demande de nouveau seulement avant d’écraser un artifact local personnalisé.
7. Rends compte de la version et des fichiers ajoutés, modifiés ou déjà à jour.

Relire les fichiers locaux ou se les remémorer ne constitue jamais une mise à jour.

## Fichiers statiques

Projet → Fichiers statiques définit des fichiers publics communs aux langues, copiés tels quels sans interpréter `ty-*`.

- Appelle `workflow_help` avec `goal=static_files`, puis `static_files` avec `action=list` avant de choisir un chemin.
- `manage_static_files` avec `action=create_file` accepte un vrai paramètre `file` ou le `content` UTF-8 exact fourni. N’invente jamais de jeton de vérification et n’ajoute ni formatage ni saut de ligne.
- Lis `static_files` avec `action=get` avant `manage_static_files` avec `action=update` et passe le `lastmodid` comme `revision`. Un déplacement de dossier porte sur ses descendants.
- Une suppression passe par `delete_resource`, son aperçu et sa confirmation. Une publication complète séparément demandée applique les changements.
- Pour Search Console, conserve le nom et le contenu fournis à la racine. Après publication, `static_files` avec `action=verify` compare le fichier public ; Google valide séparément la propriété.
