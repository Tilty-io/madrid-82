---
name: starter-zero-debug-title-cleanup
description: Auditer et retirer les attributs `title` techniques utilisés comme repères de debug dans les sources HTML des projets Starter Zero. Utiliser cette skill lors de la finalisation d’un projet ou lorsqu’un utilisateur demande de rechercher ou nettoyer ces marqueurs ; ne pas l’utiliser pour supprimer des titres fonctionnels ou accessibles.
---

# Nettoyage des `title` de debug Starter Zero

Retirer des sources les infobulles techniques ajoutées sur les conteneurs de composants, sans altérer les titres utiles à l’accessibilité ou à l’interface.

## Contexte obligatoire

Avant l’audit, lire `AGENTS.md` et `.github/copilot-instructions.md`.

Le script ne considère comme candidates automatiques que les valeurs statiques ayant la forme d’un identifiant technique sur un conteneur structurel HTML. Les autres titres statiques sont signalés comme ambigus et restent intacts.

## Auditer

Exécuter :

```bash
npm run audit:debug-titles
```

L’audit est non destructif. Il part de `index.html` et des fichiers racine `page-*.html`, puis suit récursivement leurs `<include file="…">` statiques. Les entrées `test-*.html`, les pages `demos/demo-*.html` et les catalogues non atteints sont exclus. Un composant partagé avec une démo reste inclus dès lors qu’une page de production l’utilise.

Présenter à l’utilisateur :

- les pages de production et le nombre de fichiers source atteints ;
- la liste exacte des candidates, avec fichier, ligne, balise et valeur ;
- les cas ambigus à examiner manuellement ;
- les includes dynamiques ou introuvables qui bloqueraient le nettoyage ;
- la signature du rapport.

Le script préserve notamment les `title` des éléments interactifs ou embarqués, les textes descriptifs, `x-bind:title`, `:title`, `ty-title`, `data-title` et les props `$title`.

## Nettoyer

Ne jamais déduire l’autorisation de suppression du simple lancement d’un audit. Après avoir présenté le rapport courant, obtenir l’accord explicite de l’utilisateur sur la liste exacte.

Utiliser ensuite la signature affichée :

```bash
npm run clean:debug-titles -- <signature-approuvée>
```

Le script recalcule l’audit avant toute écriture et refuse une signature absente ou obsolète. Il retire uniquement les attributs candidats, sans reformater le reste des fichiers. Les cas ambigus ne sont jamais supprimés automatiquement.

Après le nettoyage :

```bash
npm run audit:debug-titles
npm run build
```

Vérifier le diff Git et confirmer que seuls les attributs approuvés ont disparu. Ne pas committer ni pousser sans demande explicite de l’utilisateur.

## Arrêts obligatoires

- Si un `title` peut être fonctionnel ou accessible, le conserver.
- Si un include HTML d’une page de production est dynamique ou introuvable, ne pas nettoyer avant de l’avoir résolu.
- Si la signature a changé, présenter le nouveau rapport et demander un nouvel accord.
- Si le build échoue, arrêter et diagnostiquer avant toute autre suppression.
