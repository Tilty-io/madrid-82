# Transitions de page (View Transitions)

Animations visuelles lors de la navigation entre les pages du site (changement d'URL).

---

## 🟢 Mise en service rapide

Les pages de Madrid 82 qui partagent le layout `common.html` affichent un rideau au clic sur un lien interne. La phrase défile par groupes de mots, puis le titre de la page d’arrivée s’affiche avant que le rideau s’ouvre. Le réglage de réduction des animations de l’appareil désactive le rideau.

### Choisir un preset pour les pages hors du layout commun

1. Ouvrir `src/styles/view-transitions.scss`
2. Décommenter **une seule** ligne `@use` correspondant au preset View Transitions voulu
3. Commenter les autres presets View Transitions
4. Ouvrir `main.js` et reporter le même nom dans `new PageTransitionManager('nom-du-preset')`
5. La transition est active immédiatement (hot-reload en dev)

```scss
// @use './view-transition-presets/fade';
 @use './view-transition-presets/star-wars-w2e';   ← ligne active
// @use './view-transition-presets/over-layer';
```

```js
new PageTransitionManager('star-wars-w2e').init();
```

Le nom doit être strictement identique dans les deux fichiers. Sinon, le manager demande une transition dont les animations CSS ne sont pas compilées, et la navigation paraît ne pas changer.

Pour désactiver ces presets, commenter leurs lignes `@use` et retirer l’initialisation de `PageTransitionManager` dans `main.js`.

### Prévisualiser les presets

La page `demos/demo-view-transitions.html` permet de voir tous les presets côte à côte sur des maquettes animées, sans navigation réelle.

### Checklist

- [ ] Un seul preset View Transitions actif dans `view-transitions.scss`
- [ ] Les autres lignes commentées
- [ ] Le même nom de preset est renseigné dans `main.js`
- [ ] Vérifier le rendu dans `demos/demo-view-transitions.html` avant de choisir

---

## 🔧 Détail technique

### Prérequis navigateur

La règle `@view-transition { navigation: auto; }` est déclarée dans `src/layout/raw-layout.html`. Elle est nécessaire pour que le navigateur capture les snapshots entre pages. Elle doit être dans le HTML statique — une injection dynamique par JS serait trop tardive.

| Navigateur | Support |
|---|---|
| Chrome 126+ | ✅ Complet |
| Firefox | ❌ Dégradation gracieuse (navigation normale) |
| Safari | ❌ Dégradation gracieuse (navigation normale) |

### Événement JS interne

`PageCurtain` utilise le même événement avec `detail.transition` égal à `page-curtain`. Le composant anime le départ avant de lancer la navigation native. La page d’arrivée affiche son titre et ouvre le rideau grâce à un marqueur de session limité à l’URL attendue.

Dans le texte du rideau, `|` marque une coupure entre deux groupes. Une phrase sans séparateur défile par groupes de cinq mots au maximum.

`PageTransitionManager` émet un `CustomEvent` `page-transition:start` sur `window` lorsqu'une navigation interne valide démarre. L'émission se fait après les autres handlers du clic, pour respecter un éventuel `preventDefault`. Cet événement sert aux composants d'interface qui doivent nettoyer leur état avant que le navigateur quitte la page, par exemple fermer les sous-menus ouverts.

```js
window.addEventListener('page-transition:start', (event) => {
  const { transition, href } = event.detail;
});
```

Payload :

| Champ | Type | Rôle |
|---|---|---|
| `transition` | `string` | Nom du preset résolu, depuis `data-transition` ou la transition par défaut |
| `href` | `string` | URL de destination du lien cliqué |

Avec les presets View Transitions, le navigateur commence la navigation au clic. Le gestionnaire ignore les ancres pures, les liens externes, les autres cibles d’onglet, les téléchargements, les protocoles `mailto:` et `tel:`, les clics avec modificateur et les clics dont un autre gestionnaire a annulé l’action.

### Architecture des fichiers

```
src/styles/
  view-transitions.scss                     ← sélectionne le CSS du preset
  view-transition-presets/
    _shared.scss                            ← keyframe vt-darken (partagé)
    _fade.scss
    _blur.scss
    _fade-brightness.scss
    _fade-darken.scss
    _push.scss
    _star-wars-pre-transition.scss          ← rideau de pré-transition partagé
    _star-wars.scss                         ← wipe W→E (défaut)
    _star-wars-w2e.scss  / -e2w / -n2s / -s2n
    _star-wars-nw2se.scss / -ne2sw / -sw2ne / -se2nw
    _over-layer-w2e.scss / -e2w / -n2s / -s2n
    _over-layer-complex.scss
```

### Variables CSS

| Variable | Défaut | Rôle |
|---|---|---|
| `--vt-duration` | `0.4s` | Durée de chaque phase |
| `--vt-easing` | `cubic-bezier(0.4,0,0.2,1)` | Courbe d'accélération |
| `--vt-pause-duration` | `0.5s` | Pause entre les deux phases (presets over-layer) |

Les presets `over-layer-complex` surchargent `--vt-duration` avec `!important` pour imposer leur propre rythme.

### Familles de presets

#### Fondu / filtre (`fade`, `blur`, `fade-brightness`, `fade-darken`)
Animent `opacity` et/ou `filter` sur les deux snapshots simultanément.
- `fade` — fondu enchaîné pur
- `blur` — flou croisé
- `fade-brightness` — flash blanc (surexposition + désaturation) en sortie et à l'entrée
- `fade-darken` — désaturation + assombrissement en sortie, fondu simple à l'entrée

#### Glissement (`push` et variantes)
L'ancienne page glisse vers l'extérieur, la nouvelle entre en la chassant (`transform: translate`).

| Variante | Direction | Technique |
|---|---|---|
| `push-w2e` | W→E | Ancienne vers droite (+25%), nouvelle depuis gauche (-100%) |
| `push-e2w` | E→W | Ancienne vers gauche (-25%), nouvelle depuis droite (+100%) |
| `push-n2s` | N→S | Ancienne vers le bas (+25%), nouvelle depuis le haut (-100%) |
| `push-s2n` | S→N | Ancienne vers le haut (-25%), nouvelle depuis le bas (+100%) |

#### Volet / wipe (`star-wars` et variantes)
La **nouvelle page se pose par-dessus** l'ancienne (z-index supérieur). L'ancienne est désaturée + assombrie via `vt-darken`. La nouvelle page est révélée par un `clip-path` animé.

Toute la famille `star-wars` utilise aussi un voile de pré-transition : dès qu'un lien interne résout une transition `star-wars` ou `star-wars-*`, `PageTransitionManager` pose `html[data-page-transition-pending]` avant la navigation native. Le voile est défini dans `_star-wars-pre-transition.scss`, avec une opacité de `0.3`. Il utilise les mêmes directions `clip-path` que la vraie View Transition ; si le navigateur capture l'ancienne page pendant que le voile est encore en mouvement, cet état intermédiaire est conservé naturellement dans le snapshot.

| Variante | Direction | Technique |
|---|---|---|
| `star-wars` | W→E | `inset` droite |
| `star-wars-w2e` | W→E | idem (nommage explicite) |
| `star-wars-e2w` | E→W | `inset` gauche |
| `star-wars-n2s` | N→S | `inset` haut |
| `star-wars-s2n` | S→N | `inset` bas |
| `star-wars-nw2se` | NW→SE | `polygon` 4 pts, ancre coin NW |
| `star-wars-ne2sw` | NE→SW | `polygon` 4 pts, ancre coin NE |
| `star-wars-sw2ne` | SW→NE | `polygon` 4 pts, ancre coin SW |
| `star-wars-se2nw` | SE→NW | `polygon` 4 pts, ancre coin SE |

Les diagonales s'animent en deux temps : `0→50%` balaie jusqu'à l'anti-diagonale, `50→100%` comble le coin restant.

#### Rideau coloré (`over-layer`, `over-layer-complex`)
Exploitent `::view-transition { background-color }` : le fond de la zone de transition est exposé quand les snapshots sont clippés. **La page ne se déplace pas** — seule sa zone visible est réduite/agrandie par `clip-path`.

| Variante | Technique |
|---|---|
| `over-layer-w2e` | Trait droit (`inset`), balaie de gauche à droite |
| `over-layer-e2w` | Trait droit, balaie de droite à gauche |
| `over-layer-n2s` | Trait droit, balaie de haut en bas |
| `over-layer-s2n` | Trait droit, balaie de bas en haut |
| `over-layer-complex` | Bord polygonal organique, points exclusifs animés séquentiellement |

#### Keyframe partagé : `vt-darken` (`_shared.scss`)
Anime `filter: brightness(1) saturate(1)` → `brightness(0.8) saturate(0)` sur la page sortante.
Utilisé par la famille star-wars et les presets over-layer. Non utilisé par fade/blur/push.

### Accessibilité

`@media (prefers-reduced-motion: reduce)` réduit les durées des snapshots View Transition à `0.01ms`, déclaré dans `view-transitions.scss`. Le rideau de pré-transition `star-wars` réduit aussi sa durée dans `_star-wars-pre-transition.scss`.

### Désactivation dans le CMS Tilty

Tilty ne navigue pas entre pages via des liens HTML classiques — les transitions MPA n'ont aucun effet dans le contexte CMS.

### Philosophie de conception

Les view transitions de ce projet sont conçues autour de principes stricts :
1. **Zéro dépendance JavaScript** : l'animation est gérée de bout en bout par l'API View Transitions et du CSS pur. Aucun script tiers comme GSAP, Framer Motion ou Barba.js n'est utilisé.
2. **Fonctionnement multi-pages (MPA)** : les transitions s'exécutent lors de navigations standards entre deux URL. Il n'y a pas de routeur hybride, pas de fetch AJAX ni de SPA (Single Page Application). L'architecture reste basique et extrêmement robuste.
3. **Même origine uniquement** : le `<style>` inline dans le `<head>` de base garantit le déclenchement pour toute navigation interne.

### Modifier ou créer un preset

N'hésitez pas à demander à un agent de :
- Ajuster les durées, courbes ou intensité d'un preset existant
- Créer un nouveau preset (wipe en cercle, rotation, flip 3D, spirale…)
- Combiner plusieurs effets (ex. blur + darken, push + brightness)
- Adapter la couleur du rideau (`background-color` dans les presets over-layer)

Chaque preset est un fichier SCSS autonome. Pour en créer un nouveau, il suffit de créer `_mon-preset.scss` et d'ajouter sa ligne `@use` dans `view-transitions.scss` (et dans `demo-view-transitions.scss` pour l'inclure dans la démo).
L’identifiant `mon-preset` doit ensuite être passé à `PageTransitionManager` dans `main.js` pour devenir la transition globale par défaut.
