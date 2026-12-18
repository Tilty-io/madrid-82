# Texte enrichi — classe `.rich-text`

La classe `.rich-text` applique une typographie cohérente à du HTML généré par un CMS, sans avoir à ajouter de classes sur chaque balise enfant.

---

## 🟢 Mise en service rapide

Enveloppez le conteneur qui reçoit du HTML riche dans la classe `.rich-text`.

**Via Tilty (`ty-html`)** :
```html
<div class="rich-text" ty-html="articleContent"></div>
```

**Via du HTML statique** :
```html
<div class="rich-text">
  <h1>Titre de l'article</h1>
  <p>Premier paragraphe…</p>
  <ul>
    <li>Élément de liste</li>
  </ul>
</div>
```

### Checklist

- [ ] Ajouter la classe `.rich-text` sur le conteneur parent
- [ ] Lier le contenu HTML via `ty-html="nomDeLaVariable"` (Tilty) ou écrire le HTML directement
- [ ] Vérifier le rendu dans `demos/demo-typography.html#rich-text`

---

## 🔧 Détail technique

### Quand utiliser `.rich-text` vs les classes manuelles

| Situation | Approche recommandée |
|---|---|
| Contenu généré par un CMS (`ty-html`) | `.rich-text` sur le conteneur |
| HTML structuré maîtrisé (templates) | Classes manuelles `.h1`, `.p`, `.lead`… |
| Zones mixtes (titre controllé + corps CMS) | Classes manuelles pour le titre, `.rich-text` pour le corps |

### Éléments couverts

| Élément HTML | Style appliqué |
|---|---|
| `h1`–`h6` | Police `--font-heading`, échelle correspondante (`.h1`–`.h6`), marges verticales |
| `p` | `text-base leading-relaxed`, marge inférieure |
| `ul` | `list-disc`, `pl-6`, espacement entre items |
| `ol` | `list-decimal`, `pl-6`, espacement entre items |
| `li` | `leading-relaxed`, supporte les listes imbriquées |
| `a` | `text-primary underline underline-offset-2` |
| `strong` | `font-semibold` |
| `em` | `italic` |
| `blockquote` | Bordure gauche `border-primary`, texte `italic` atténué |
| `code` (inline) | Police `--font-monospace`, fond `bg-base-200`, arrondi |
| `pre` + `code` | Bloc de code avec fond `bg-base-200`, scroll horizontal |
| `img` | `max-w-full rounded-lg`, marges verticales |
| `hr` | `border-t border-base-300`, marges verticales |
| `table` | Bords visibles, en-tête `bg-base-200`, lignes paires `bg-base-100` |

### Variables typographiques utilisées

Toutes les polices sont définies dans `:root` de `src/styles/typography.css` :

| Variable CSS | Rôle dans `.rich-text` |
|---|---|
| `--font-heading` | Titres `h1`–`h6` |
| `--font-normal` | Corps de texte |
| `--font-monospace` | `code` et `pre` |

### Personnalisation

Pour ajuster le style d'un élément spécifique dans un contexte donné, surcharger via une classe utilitaire :

```html
<!-- Supprimer les marges internes dans une sidebar compacte -->
<div class="rich-text [&_h2]:mt-4 [&_p]:mb-2">
  ...
</div>
```

Pour une modification globale, éditer directement le bloc `.rich-text` dans `src/styles/typography.css`.

### Fichiers impliqués

| Fichier | Rôle |
|---|---|
| `src/styles/typography.css` | Définition de la classe `.rich-text` |
| `demos/demo-typography.html` | Page de test et démonstration (`#rich-text`) |

