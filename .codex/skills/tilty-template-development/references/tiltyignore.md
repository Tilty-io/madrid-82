# `.tiltyignore` : exclure sans casser le site

## Rôle et portée

`.tiltyignore` exclut des fichiers ou dossiers de l’inventaire synchronisé par Tilty. Sa syntaxe suit celle de `.gitignore`, mais ses règles sont évaluées uniquement par rapport à la racine du **dossier effectivement synchronisé**.

Le fichier doit s’appeler exactement `.tiltyignore` et se trouver à cette racine. Un fichier placé ailleurs n’étend pas sa portée aux sous-dossiers.

Exemple : si Tilty synchronise `dist/`, les règles sont lues depuis `dist/.tiltyignore` et `demo.html` désigne `dist/demo.html`, pas un fichier à la racine du dépôt.

## Préparation MCP

Avant `sync_source_files(action=prepare)`, lis ce fichier dans la sortie construite et filtre le manifeste. Fournis son contenu UTF-8 exact dans `tiltyignore`, ou `null` s’il est absent. Les règles distantes existantes restent applicables en cas d’absence locale. Le serveur réutilise le même matcher que le navigateur et refuse le lot entier s’il contient des exclusions : `excludedPaths`, `includedCount` et `excludedCount` indiquent le périmètre à corriger, sans créer d’uploads pour ce lot. Garde les mêmes règles et le même manifeste filtré pour les lots et `complete`.

Si les règles changent, prépare, envoie et applique `.tiltyignore` seul avant les autres fichiers. Il doit rester synchronisable ; si un motif l’exclut, ajoute une exception explicite. `upload` et `apply` exigent les références et chemins préparés sous le bail courant ; `complete` refuse de nouveau les chemins exclus et vérifie les règles réellement synchronisées. Les anciens fichiers distants exclus restent conservés. Une modification des règles en cours de bail exige sa libération puis un nouveau cycle.

## Quand le suggérer

Propose d’examiner un `.tiltyignore` lorsque :

- une synchronisation complète ou répétée est anormalement longue ;
- l’arborescence synchronisée contient beaucoup de fichiers manifestement étrangers au site livré ;
- chaque build recrée des démos, rapports, cartes de source ou fichiers de travail qui n’ont pas à parvenir dans Tilty ;
- la liste des ajouts/modifications est noyée dans des fichiers sans utilité éditoriale ou publique.

Ne présente pas `.tiltyignore` comme le remède automatique à toute lenteur. Vérifie d’abord que le bon dossier est synchronisé. Si le site produit une sortie stable comme `dist/` ou `build/`, sélectionner cette sortie est préférable à masquer la quasi-totalité du dépôt avec des règles d’exclusion.

Sans demande explicite, propose une courte liste de règles motivées et attends l’accord avant d’écrire. Une demande explicite de création ou de mise à jour autorise l’édition du fichier, mais pas des exclusions non justifiées.

## Principe de parcimonie

Chaque règle doit répondre à trois questions :

1. quel chemin exact exclut-elle depuis la racine synchronisée ?
2. quelle preuve montre que ce chemin n’est requis ni par le rendu, ni par le build livré, ni comme template Tilty ?
3. comment vérifier après synchronisation que le site et les templates attendus restent complets ?

Préfère un chemin exact ou un dossier bien identifié à un motif global. Par exemple :

```gitignore
# Pages de démonstration internes, absentes de la navigation et de Tilty
/demo-components.html
/style-guide/

# Rapports générés, non chargés par le site
/reports/
```

N’ajoute jamais par défaut des motifs larges comme :

```gitignore
*.html
*.js
*.css
assets/
images/
dist/
```

Ils peuvent supprimer des templates, scripts, styles ou médias nécessaires. `dist/` est notamment incohérent si `dist` est précisément le dossier synchronisé : la règle viserait alors un éventuel sous-dossier `dist/dist/`.

## Syntaxe prise en charge

Les chemins utilisent `/` et sont relatifs à la racine synchronisée. La correspondance est insensible à la casse dans l’implémentation actuelle.

```gitignore
# Ligne vide : sans effet
# Ligne commençant par # : commentaire

# Fichier exact à la racine
/demo.html

# Dossier exact à la racine et tout son contenu
/reports/

# Extension à tous les niveaux
*.map

# Nom de dossier à tous les niveaux
**/fixtures/

# Réinclure une exception
*.html
!/index.html
```

Repères importants :

- `cache/` ignore un dossier `cache` et son contenu ;
- `cache/*` ignore son contenu, mais le dossier peut rester visible ;
- `/demo.html` ne vise que la racine, tandis que `demo.html` peut correspondre à ce nom à plusieurs niveaux ;
- `!chemin` réinclut une exception seulement si ses dossiers parents ne sont pas eux-mêmes exclus ;
- `\#fichier` et `\!fichier` permettent de viser des noms commençant réellement par `#` ou `!`.

N’utilise une négation que si elle rend la règle plus claire qu’une courte liste de chemins explicites.

## Choisir des candidats sûrs

Inspecte les fichiers réellement présents dans la racine synchronisée, la configuration de build et les références du HTML/CSS/JS avant de proposer une règle. Une référence textuelle n'est toutefois pas une preuve suffisante que le fichier sera utilisé dans le rendu Tilty : détermine quelle valeur finale contrôle réellement l'attribut.

Candidats possibles, uniquement après vérification :

- pages de démonstration, de test ou de style guide jamais utilisées comme templates ou pages publiques ;
- rapports de couverture, journaux et fichiers temporaires produits dans la sortie ;
- sources graphiques de travail copiées par erreur dans la sortie finale ;
- cartes de source si le projet a explicitement choisi de ne pas les livrer ;
- variantes ou exports obsolètes dont aucune source, aucun manifeste et aucun template ne dépend.

### Référence statique masquée par Tilty

Un attribut `ty-*` peut remplacer l'attribut HTML statique qui référence un fichier local. Par exemple :

```html
<video src="/videos/demonstration.mp4" ty-src="media"></video>
```

Dans le rendu Tilty, `ty-src="media"` contrôle l'attribut `src` : une valeur média valide remplace `/videos/demonstration.mp4`. Si `media` est vide, Tilty produit un `src` vide ; le MP4 statique n'est pas utilisé comme valeur de repli.

`/videos/demonstration.mp4` peut donc être ajouté à `.tiltyignore` si, et seulement si :

- il sert uniquement d'exemple ou de fallback pour consulter le template HTML brut ;
- le champ `media` est bien déclaré et renseigné sur tous les contenus où la vidéo doit fonctionner ;
- aucune autre page, balise `<source>`, règle CSS, instruction JavaScript, précharge, manifeste ou donnée structurée ne référence ce fichier pour le runtime ;
- l'équipe accepte que le template brut ou la prévisualisation locale sans données Tilty ne lise plus cette vidéo.

Cette règle vaut aussi pour les autres attributs remplacés, par exemple `src` avec `ty-src`, `href` avec `ty-href`, `poster` avec `ty-bind:poster` ou un attribut `data-*` avec `ty-bind:data-*`. Vérifie le contrat de l'attribut Tilty concerné : une expression invalide peut conserver la valeur source, contrairement à une valeur métier absente qui produit la valeur vide prévue par l'attribut.

Ne conclus donc jamais « fichier utilisé » sur la seule présence de son chemin dans le HTML. Classe chaque occurrence comme dépendance effective, fallback statique masqué, ou usage ambigu à conserver jusqu'à vérification.

Ne propose pas d’exclure :

- les templates HTML connus de Tilty ou destinés à le devenir ;
- les fragments/includes requis par la chaîne de build ;
- les scripts, styles, polices, images ou fichiers dont le site dépend effectivement après application des attributs Tilty ;
- les fichiers de métadonnées nécessaires au déploiement ou au runtime ;
- un dossier seulement parce que son nom ressemble à `test`, `source`, `vendor` ou `archive` ;
- un fichier déjà présent côté Tilty sans avoir prévu sa suppression éventuelle.

Les protections intégrées de Tilty bloquent déjà certains chemins dangereux ou inutiles, dont `.git`, `.idea`, `node_modules` et plusieurs extensions exécutables. Ne remplis pas `.tiltyignore` de règles redondantes uniquement pour donner l’impression qu’il est complet.

## Projet avec build

Le `.tiltyignore` utile doit parvenir à la racine de la sortie synchronisée.

Avec Vite et une sortie `dist/`, un emplacement courant est :

```text
projet/
├── public/
│   └── .tiltyignore
├── src/
└── dist/
    └── .tiltyignore
```

Place le fichier dans `public/` seulement si la configuration du projet copie bien son contenu à la racine de `dist/`. Après chaque changement de configuration, vérifie le résultat construit au lieu de supposer ce comportement.

## Workflow agent

1. Identifie la racine choisie dans Tilty et le dossier de sortie réel.
2. Mesure ou inventorie ce qui rend la synchronisation bruyante : chemins, nombre de fichiers, taille ou dossiers volumineux.
3. Recherche les références aux candidats dans le HTML, le CSS, le JavaScript, les includes, le manifeste et la configuration du build. Pour chaque attribut HTML doublé d'un `ty-*`, détermine si la référence statique reste effective ou sera masquée dans Tilty.
4. Lis le `.tiltyignore` existant s’il existe ; préserve ses commentaires, son ordre et ses règles personnalisées.
5. Propose uniquement les nouvelles règles prouvées, chacune avec sa raison. Ne reformate pas tout le fichier.
6. Après accord ou demande explicite, crée ou modifie le fichier canonique. Pour un build, assure-toi qu’il est copié à la racine de la sortie synchronisée.
7. Reconstruis le projet si nécessaire, puis vérifie le contenu du dossier synchronisé.
8. Laisse Tilty refaire son inventaire. Une modification de `.tiltyignore` déclenche normalement une analyse complète ; si l’observation locale n’est pas active ou ne réagit pas, rafraîchis l’arborescence ou lance une resynchronisation complète.
9. Contrôle que les templates, assets et fichiers attendus existent toujours, puis vérifie `source.exists`, `source.sha1`, `tyAttributes` et `analysisAvailable` côté MCP.
10. Compare le nombre de fichiers ou la durée avec l’état précédent lorsque cette donnée est disponible. Ne promets pas un gain que tu n’as pas observé.

## Fichiers déjà synchronisés

Ignorer un chemin empêche les prochains inventaires locaux de le proposer à l’envoi. Cela ne prouve pas qu’une copie déjà présente côté Tilty a été supprimée. Examine le diff de synchronisation et utilise le workflow explicite de resynchronisation/suppression prévu par l’interface si l’objectif inclut le retrait distant.

## Compte rendu attendu

Indique :

- l’emplacement exact du `.tiltyignore` source et de sa copie construite éventuelle ;
- les règles ajoutées ou conservées ;
- la justification de chaque nouvelle exclusion ;
- les vérifications effectuées sur les templates et assets ;
- le gain observé, ou l’absence de mesure disponible.

Ne résume jamais cette opération par « optimisation de la synchro » sans montrer précisément ce qui a été exclu.
