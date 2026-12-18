# AGENTS.md

Ce projet contient des instructions spécifiques pour les agents IA.

Avant toute modification, lire en priorité :

- `.github/copilot-instructions.md` — règles de contribution, conventions HTML/CSS/JS, icônes, Alpine, DaisyUI, Tilty.
- `.github/git-commit-instructions.md` — règles de messages de commit et interdiction de commit/push sans validation utilisateur.
- `.codex/skills/tilty-guide/SKILL.md` — guide Tilty et accès aux modules spécialisés, à lire avant toute tiltyfication.
- `.github/explain-media-gone-wild-to-agents.md` — API de médias de démonstration.

Les instructions de `.github/copilot-instructions.md` sont la source principale pour travailler dans ce dépôt.

## Migration d'un vieux site

Pour démarrer ou reprendre la migration d'un vieux site vers Starter Zero + Tilty, utiliser la skill `.codex/skills/starter-zero-site-migration/SKILL.md`. Elle pilote le cadrage, les validations et le dossier de suivi, puis appelle les modules techniques utiles.

Dans les échanges, employer « vieux site » et « nouveau site ». Faire valider le découpage des modèles avant création, puis l'identité graphique, le socle commun et le pilote avant généralisation. Le typage des champs est automatique ; l'ergonomie éditoriale est vérifiée par l'agent. Traiter les raccordements des services externes après les pages, contenus et médias.

La skill optionnelle `commit-push-auto` est embarquée sous `.codex/skills/commit-push-auto/SKILL.md` pour accompagner les clones du dépôt. La lecture ou la création de cette méthode ne l'active pas : cette option exige un choix explicite dans chaque chantier.

## Traductions de texte — Tilty obligatoire

Toutes les traductions de texte doivent utiliser les attributs Tilty (`ty-text`, `ty-html`, `ty-bind:nomAttribut` ou l'attribut `ty-*` dédié) et les contenus localisés du CMS. Les libellés partagés passent par les traductions globales Tilty (`globals.translations`). Ne jamais gérer les traductions avec Alpine.js (`x-text`, `x-html`, `x-bind`, expressions selon la langue) ni avec un dictionnaire JavaScript. Alpine.js reste réservé aux interactions et à l'état de l'interface. Voir les règles détaillées dans `.github/copilot-instructions.md`.

## Conformité UI/UX obligatoire

Pour toute création, modification, revue ou refactorisation d’interface, de page, de composant, de démonstration, de styles ou de chaînes de classes HTML/JavaScript, utiliser obligatoirement la skill `.codex/skills/starter-zero-style-compliance/` avant de modifier les fichiers.

Cette skill impose notamment les systèmes typographique et colorimétrique du projet. Ne jamais inventer une couleur locale ni utiliser une palette Tailwind native pour répondre à un besoin UI/UX.

## Nettoyage des icônes

Pour auditer ou supprimer les SVG inutilisés sous `src/atoms/icons/`, utiliser la skill `.codex/skills/starter-zero-icon-cleanup/`. Son audit est non destructif et toute suppression doit être précédée d’un rapport courant puis d’un accord explicite de l’utilisateur.

## Nettoyage des `title` de debug

Pour auditer ou supprimer les attributs `title` techniques utilisés comme repères de debug dans les sources HTML, utiliser la skill `.codex/skills/starter-zero-debug-title-cleanup/`. Son audit est non destructif et tout nettoyage doit être précédé d’un rapport courant puis d’un accord explicite de l’utilisateur.

## Authentification Git locale

Pour toute commande Git qui contacte le dépôt distant (`fetch`, `pull`, `push`, `ls-remote`, etc.) :

- Utiliser exclusivement le remote HTTPS existant et le helper d’identifiants local configuré dans `.git/config`.
- Exécuter Git sans interaction avec `GIT_TERMINAL_PROMPT=0` et `GCM_INTERACTIVE=Never` afin de ne jamais ouvrir la fenêtre de connexion GitHub.
- Ne jamais remplacer le remote par une URL contenant le token.
- Ne jamais afficher, journaliser, recopier ou commiter le token. Les secrets restent uniquement dans les fichiers locaux ignorés `.env.local` et `.git/github-credentials`.
- Si l’authentification locale échoue, arrêter l’opération et le signaler sans revenir au gestionnaire d’identifiants graphique.
