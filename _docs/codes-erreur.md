# Référentiel des codes d'erreur

Ce document liste tous les codes d'erreur affichés dans l'interface du projet.
Ces codes sont intentionnellement opaques pour l'utilisateur final. Seul l'auteur du projet peut les interpréter via ce référentiel.

> [!IMPORTANT]
> **Périmètre de ce référentiel : erreurs de configuration uniquement.**
> Les codes `ERR-x...` ne concernent que des problèmes d'environnement, de configuration ou d'infrastructure.
> Les erreurs de saisie utilisateur sont des messages de validation affichés directement dans l'interface.

## Sommaire des codes

| Code | Module | Description |
|------|--------|-------------|
| [`ERR-xWF01`](#err-xwf01--clé-daccès-absente) | Web3Forms | Clé d’accès non configurée |
| [`ERR-xWF02`](#err-xwf02--échec-de-la-soumission) | Web3Forms | Échec de la requête `fetch` vers l'API |
| [`ERR-xWF03`](#err-xwf03--noms-techniques-manquants) | Web3Forms | Champs sans nom technique après synchronisation |
| [`ERR-xMAP01`](#err-xmap01--initialisation-de-la-carte-impossible) | Carte | Initialisation MapLibre impossible |
| [`ERR-xMAP02`](#err-xmap02--chargement-dune-couche-impossible) | Carte | Chargement d'une couche GeoJSON impossible |
| [`ERR-xMAP04`](#err-xmap04--export-geojson-impossible) | Carte | Export GeoJSON impossible |
| [`ERR-xMAP05`](#err-xmap05--export-png-impossible) | Carte | Export PNG impossible |

---

## Format des codes

```text
ERR-x[MODULE][NUMÉRO]
```

| Partie | Signification |
|--------|---------------|
| `ERR` | Préfixe commun à toutes les erreurs |
| `x` | Marqueur visuel de code technique |
| `[MODULE]` | Identifiant à deux lettres du module concerné |
| `[NUMÉRO]` | Numéro séquentiel à deux chiffres |

### Modules définis

| Préfixe | Module |
|---------|--------|
| `WF` | Web3Forms — formulaires de contact |
| `MAP` | Carte — affichage MapLibre, couches GeoJSON et exports |

---

## Codes Web3Forms (`WF`)

### `ERR-xWF01` — Clé d'accès absente

| Propriété | Valeur |
|-----------|--------|
| **Code** | `ERR-xWF01` |
| **Module** | Web3Forms |
| **Fichier source** | `src/components/web3-form/Web3Form.js` |
| **Constante** | `WEB3FORM_ERRORS.MISSING_KEY` |

**Cause**. Le formulaire ne trouve de clé Web3Forms ni dans Tilty ni dans `VITE_WEB3FORMS_ACCESS_KEY`.

**Symptôme** : Une alerte rouge apparaît en haut du formulaire. La soumission est bloquée.

Dans Tilty, ouvrez Contact → Formulaire et collez l’Access Key de Web3Forms dans « Clé d’accès Web3Forms ».

Pour un aperçu local ou statique, configurez l’environnement de build.
1. Créer ou ouvrir le fichier `.env.development.local` à la racine du projet.
2. Renseigner la valeur :
   ```dotenv
   VITE_WEB3FORMS_ACCESS_KEY=votre-clé-web3forms
   ```
3. Obtenir une clé sur [https://web3forms.com](https://web3forms.com) si nécessaire.
4. Redémarrer le serveur de développement (`npm run dev`).

---

### `ERR-xWF02` — Échec de la soumission

| Propriété | Valeur |
|-----------|--------|
| **Code** | `ERR-xWF02` |
| **Module** | Web3Forms |
| **Fichier source** | `src/components/web3-form/Web3Form.js` |
| **Constante** | `WEB3FORM_ERRORS.SUBMIT_ERROR` |

**Cause** : La requête `fetch` vers `https://api.web3forms.com/submit` a échoué, soit à cause d'une erreur réseau, soit parce que l'API a retourné une réponse non valide.

**Symptôme** : Une alerte rouge apparaît sous le formulaire après la tentative d'envoi. Le formulaire n'est pas réinitialisé.

**Résolution** :
1. Vérifier la connexion réseau du navigateur.
2. Ouvrir les outils de développement, onglet **Réseau**, et inspecter la requête vers `api.web3forms.com`.
3. Vérifier que la clé `VITE_WEB3FORMS_ACCESS_KEY` est valide et active dans l'interface Web3Forms.
4. Consulter le statut du service sur [https://web3forms.com](https://web3forms.com) en cas d'incident.

---

### `ERR-xWF03` — Noms techniques manquants

| Propriété | Valeur |
|-----------|--------|
| **Code** | `ERR-xWF03` |
| **Module** | Web3Forms |
| **Fichier source** | `src/components/web3-form/Web3Form.js` |
| **Constante** | `WEB3FORM_ERRORS.MISSING_FIELD_NAMES` |

**Cause** : Un ou plusieurs champs du formulaire n'ont pas de nom technique après la synchronisation Alpine. Les champs visibles peuvent recevoir un nom généré depuis leur libellé, mais les champs sans libellé ou les champs cachés sans `name` ne peuvent pas être complétés automatiquement.

**Symptôme** : Une alerte rouge apparaît dans le formulaire avec la liste des champs concernés. La soumission est bloquée.

**Résolution** :
1. Dans Tilty, ouvrir le bloc formulaire concerné.
2. Renseigner un libellé clair pour chaque champ visible sans nom technique.
3. Renseigner explicitement le nom technique de chaque champ caché.
4. Recharger la page et vérifier que l'alerte n'apparaît plus.

---

## Codes Carte (`MAP`)

### `ERR-xMAP01` — Initialisation de la carte impossible

| Propriété | Valeur |
|-----------|--------|
| **Code** | `ERR-xMAP01` |
| **Module** | Carte |
| **Fichier source** | `src/components/map/InteractiveMap.js` |
| **Constante** | `MAP_ERRORS.MAP_INIT` |

**Cause** : MapLibre n'a pas pu créer la carte à partir du conteneur HTML ou du style initial.

**Symptôme** : La carte ne s'affiche pas et un code d'erreur peut apparaître dans le menu d'export.

**Résolution** :
1. Vérifier que l'include `@comp/map/map.html` est présent dans la page.
2. Vérifier que `main.js` est chargé par le layout.
3. Contrôler la console navigateur pour obtenir l'erreur MapLibre détaillée.
4. Relancer `npm run build` pour confirmer que la dépendance `maplibre-gl` est disponible.

---

### `ERR-xMAP02` — Chargement d'une couche impossible

| Propriété | Valeur |
|-----------|--------|
| **Code** | `ERR-xMAP02` |
| **Module** | Carte |
| **Fichier source** | `src/components/map/InteractiveMap.js` |
| **Constante** | `MAP_ERRORS.LAYER_LOAD` |

**Cause** : Une couche déclarée avec `data-map-layer` pointe vers une URL absente, inaccessible ou non lisible en JSON.

**Symptôme** : La couche concernée reste désactivée et le code apparaît dans le panneau des couches.

**Résolution** :
1. Vérifier le média GeoJSON configuré sur la couche dans le CMS Tilty.
2. Confirmer que le fichier existe dans `public/data/` ou à l'URL distante indiquée.
3. Ouvrir le fichier dans le navigateur pour vérifier qu'il retourne du JSON valide.
4. Lire la console navigateur pour obtenir le statut HTTP ou l'erreur de parsing.

---

### `ERR-xMAP04` — Export GeoJSON impossible

| Propriété | Valeur |
|-----------|--------|
| **Code** | `ERR-xMAP04` |
| **Module** | Carte |
| **Fichier source** | `src/components/map/InteractiveMap.js` |
| **Constante** | `MAP_ERRORS.GEOJSON_EXPORT` |

**Cause** : Aucune couche visible ne contient de donnée GeoJSON exportable ou la préparation du fichier a échoué.

**Symptôme** : Le téléchargement `.geojson` ne démarre pas et le code apparaît dans le menu d'export.

**Résolution** :
1. Activer au moins une couche dans le panneau des couches.
2. Attendre la fin du chargement de la couche.
3. Relancer l'export GeoJSON.
4. Lire la console navigateur si le code persiste.

---

### `ERR-xMAP05` — Export PNG impossible

| Propriété | Valeur |
|-----------|--------|
| **Code** | `ERR-xMAP05` |
| **Module** | Carte |
| **Fichier source** | `src/components/map/InteractiveMap.js` |
| **Constante** | `MAP_ERRORS.PNG_EXPORT` |

**Cause** : La carte temporaire utilisée pour produire le PNG n'a pas pu terminer son rendu ou le fond de carte actif bloque la lecture du canvas.

**Symptôme** : Le téléchargement `.png` ne démarre pas et le code apparaît dans le menu d'export.

**Résolution** :
1. Réessayer avec le fond de carte `Default`.
2. Vérifier la connexion réseau aux tuiles du fond actif.
3. Attendre la fin du chargement visuel de la carte avant d'exporter.
4. Lire la console navigateur pour obtenir l'erreur MapLibre ou canvas détaillée.

---

## Ajouter un nouveau code

1. Choisir ou créer un préfixe de module dans le tableau ci-dessus.
2. Incrémenter le numéro séquentiel pour ce module.
3. Déclarer la constante dans le fichier source concerné :
   ```js
   const MON_MODULE_ERRORS = {
       MA_NOUVELLE_ERREUR: 'ERR-xXX02',
   };
   ```
4. Documenter le nouveau code dans ce fichier en suivant le format existant.
