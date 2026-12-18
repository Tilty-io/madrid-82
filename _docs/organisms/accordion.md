# Atoms — Accordion

Documentation de la molecule accordion disponible dans `src/molecules/accordions/`.

---

## 🟢 Mise en service rapide

### Choisir la variante

| Besoin | Fichier à inclure |
|---|---|
| FAQ simple (questions/réponses) | `@mol/accordions/accordion-A.html` |
| Fiche projet enrichie (texte + média Swiper) | `@mol/accordions/accordion-D.html` |
| Variante enrichie avec badge et icône (hors showcase) | `@mol/accordions/_accordion-B.html` |
| Variante éditoriale avec image (hors showcase) | `@mol/accordions/_accordion-C.html` |

### Inclusion rapide

```html
<include file="@mol/accordions/accordion-A.html" />
<include file="@mol/accordions/accordion-D.html" />
```

Le catalogue `demos/demo-accordions.html` affiche les variantes centralisées dans `@mol/accordions/_all.html`.

### Checklist

- [ ] Choisir la variante adaptée au contexte de page
- [ ] Inclure le fichier avec l'alias `@mol/accordions/...`
- [ ] Remplacer les contenus de démonstration (textes, images, liens)
- [ ] Vérifier l'affichage responsive et l'accessibilité des intitulés

---

## 🔧 Détail technique

### État actuel du dossier

- `accordion-A.html` : variante FAQ légère.
- `accordion-D.html` : variante bicolonne avec zone éditoriale et média Swiper.
- `_accordion-B.html` et `_accordion-C.html` : variantes conservées comme snippets, non injectées par défaut dans `_all.html`.
- `_all.html` : agrégateur utilisé par la page de démo, actuellement centré sur `accordion-A` et `accordion-D`.

### Points clés de `accordion-D.html`

- Structure DaisyUI `collapse` pilotée par Alpine (`x-data`, `x-on:click`, `x-bind:class`).
- Intégration du composant `swiperVideo(...)` pour la colonne média.
- Compteur local de slides (`.swiper-pagination-current` / `.swiper-pagination-total`) mis à jour via les hooks `init` et `slideChange`.
- Tiltyfication active sur la première entrée (`ty-list`, `ty-list-item`, `ty-text`, `ty-src`, `ty-html`) puis entrées suivantes en `ty-ignore`.

### Convention de nommage

Le préfixe `_` dans `src/molecules/accordions/` sert à distinguer les variantes non exposées automatiquement dans la vitrine `_all.html`, tout en conservant des snippets réutilisables par inclusion directe.

