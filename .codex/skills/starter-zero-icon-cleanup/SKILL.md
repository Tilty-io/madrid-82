---
name: starter-zero-icon-cleanup
description: Auditer et nettoyer les fichiers SVG inutilisés dans les projets Starter Zero qui stockent leurs icônes sous `src/atoms/icons`. Utiliser cette skill pour rechercher, inventorier ou supprimer des icônes locales devenues inutiles ; ne pas l’utiliser pour choisir ou ajouter une nouvelle icône.
---

# Nettoyage des icônes Starter Zero

Maintenir `src/atoms/icons` comme un catalogue local limité aux SVG réellement utilisés par les sources et les démos du projet.

## Contexte obligatoire

Avant l’audit, lire `AGENTS.md` et la section Icônes de `.github/copilot-instructions.md`.

Le catalogue `src/atoms/icons/_all.html` est généré. Ne jamais le considérer comme une preuve d’usage et ne jamais le modifier manuellement.

## Auditer

Exécuter :

```bash
npm run audit:icons
```

L’audit est non destructif. Il couvre toutes les familles SVG sous `src/atoms/icons` et compte les références présentes dans les sources exécutables, les composants, les démos et les pages de test. Il ignore la documentation, les commentaires, les dépendances, les sorties générées, la skill elle-même et la galerie `_all.html`.

Présenter à l’utilisateur le nombre d’icônes inventoriées, utilisées et candidates, puis la liste des candidates par famille. Signaler séparément toute référence dynamique que le script ne peut pas résoudre.

## Nettoyer

Ne jamais déduire l’autorisation de suppression du simple lancement d’un audit. Après avoir montré le rapport courant, obtenir l’accord explicite de l’utilisateur sur ce nettoyage précis.

Une fois l’accord reçu :

```bash
npm run clean:icons
npm run build
npm run audit:icons
```

Le script refuse le nettoyage si une référence dynamique reste indéterminée ou si une icône candidate est modifiée, indexée ou non suivie par Git. Il valide toutes les candidates avant de supprimer le moindre fichier.

Le build régénère `src/atoms/icons/_all.html`. Vérifier ensuite le diff Git : seules les icônes approuvées et les sorties générées attendues doivent changer. Ne pas modifier, committer ou supprimer d’autres changements présents dans le dépôt.

Si un serveur `npm run dev` était déjà actif pendant la suppression, le redémarrer avant la vérification visuelle, puis actualiser la page. Le graphe HMR de Vite peut conserver temporairement une référence vers un SVG supprimé et afficher une erreur `[plugin:vite:css-analysis] ENOENT` alors que la galerie régénérée est correcte. Ne pas lancer un second serveur concurrent : identifier et redémarrer uniquement le processus Vite du projet courant.

Si l’erreur persiste après ce redémarrage, rechercher le nom exact du SVG dans les sources et dans `src/atoms/icons/_all.html`. Ne pas restaurer automatiquement l’icône lorsque le build et l’audit passent et qu’aucune référence ne subsiste ; dans ce cas, le problème vient du cache du client et la page doit être rechargée.

## Arrêts obligatoires

- Si l’audit ne peut pas prouver qu’une icône est inutilisée, la conserver.
- Si le nettoyage est bloqué, expliquer les chemins concernés et ne pas contourner le garde-fou.
- Si le build échoue après un nettoyage, arrêter et diagnostiquer avant toute autre suppression.
