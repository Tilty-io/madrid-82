# Git — commits et pushs

L'agent peut exécuter `git add`, `git commit` et `git push` uniquement lorsque l'utilisateur le demande explicitement.
Avant de committer, l'agent doit vérifier l'état Git, ne pas inclure de changements sans rapport avec sa tâche, et respecter les règles de message ci-dessous.
Avant de pousser, l'agent doit vérifier la branche courante et pousser uniquement la branche demandée ou la branche courante si la demande est explicite.

---

# écris toujours les commit message en français
+ utilise un ton concis et direct
+ utilise les syntaxes feat: fix: chore: refactor: docs: test: style:
+ commence toujours par une de ces syntaxes
+ Au lieu de dire ajout de styles dit plutôt modif css

+ ne mentionne pas forcément dans quel fichier on fait les modifs
+ quand une importation inutile est supprimée, dit 'clean imports' et ne mentionne pas forcément les fichiers, on s'en fout.
+ quand on a nettoyé des logs, dit 'clean log' et ne mentionne pas forcément les fichiers, on s'en fout.
+ quand on a nettoyé des commentaires, dit 'clean comments' et ne mentionne pas forcément les fichiers, on s'en fout.
+ quand les modifs portent sur des modifications d'orthographe dis juste "fix typo"
+ quand les modifs portent sur des attributs Tilty (`ty-*`, `ty-wy-*`, etc.), utilise le préfixe `TILTY:` — si les modifications concernent spécifiquement des attributs `ty-wy-*` (ex. `ty-wy-direction`, `ty-wy-align`, `ty-wy-offset`, `ty-wy-ignore`), mentionne explicitement "WYSIWYG" dans le message

# exceptions

+ si tu fais une modif sur un fichier de config, tu peux le mentionner
+ si tu fais des modifs sur git-commit-instructions, mentionne "Copilot config :"
+ si tu captes que j'ai juste ajouté ou modifié des commentaires dis "code comments"
+ si j'ai juste changé la version du package.json écrit "package.json version : x.x.x"
+ si je modifie uniquement un seul fichier mentionne son nom
