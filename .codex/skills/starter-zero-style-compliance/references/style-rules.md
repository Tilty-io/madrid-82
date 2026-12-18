# Starter Zero typography and color rules

Use this reference after `SKILL.md` when auditing or changing UI styles.

## Color compliance

Choose a color by role, in this order:

1. Use `level-*` and `primary-1/2` for surfaces and content that must follow the light or dark mode.
2. Use fixed `primary-*` and `neutral-*` tokens when the exact palette nuance must not change between modes. Use `text-white` only when text must remain absolute `#FFFFFF`, independently of the palette and theme.
3. Use DaisyUI semantic colors only for existing DaisyUI components, always with their matching `*-content` token.

If none fits, request a design decision and update the central palette. Never create a local color or select a Tailwind native color as a fallback.

Allowed color sources:

- Tailwind utilities generated from the Figma tokens: `bg-primary-400`, `text-neutral-700`, `border-level-2`, `bg-primary-1`, `text-level-9`, `text-white`, and equivalent utilities.
- CSS variables from the Figma palettes and modes: `var(--color-primary-400)`, `var(--color-neutral-700)`, `var(--color-level-2)`, and equivalent `--color-*` variables.
- DaisyUI semantic classes: `bg-primary`, `text-primary-content`, `bg-base-100`, `text-base-content`, `border-base-300`, `bg-error`, `text-error-content`, and equivalent semantic tokens.
- CSS variables from the DaisyUI theme: `var(--color-primary)`, `var(--color-primary-content)`, `var(--color-base-100)`, and equivalent `--color-*` variables.
- Opacity derived from a project token with Tailwind opacity modifiers or `color-mix(in srgb, var(--color-*) <percentage>, transparent)` when authoring CSS.
- Raw theme values only inside `src/styles/figma-colors.css` and `src/styles/custom-daisy-ui-theme.css`.

Forbidden outside the color token files:

- Hex colors such as `#A5998B`, `#fff`, or `#000000`.
- CSS color functions such as `rgb(...)`, `rgba(...)`, `hsl(...)`, or `oklch(...)`.
- Raw colors inside arbitrary properties or HTML color attributes, such as `[--swiper-navigation-color:white]`, `[mask-image:linear-gradient(...,black,...)]`, or `$color="white"`.
- Tailwind palette classes such as `bg-red-500`, `text-blue-200`, `border-gray-100`, `from-purple-500`, `shadow-black/20`, or `bg-black`. `text-white` is the sole exception and maps to the project-owned absolute white token.
- Tailwind arbitrary color classes such as `bg-[#fff]`, `text-[rgb(...)]`, or `border-[oklch(...)]`.

The Tailwind native palettes are disabled in `src/styles/figma-colors.css`. Keep the audit because arbitrary values and stale or dynamically assembled class strings can still bypass compile-time availability.

Use `text-brand-ochre` for yellow text on light surfaces and `text-brand-yellow` on dark surfaces.

When a new Figma palette token is needed, edit `src/styles/figma-colors.css`. Keep `src/styles/custom-daisy-ui-theme.css` for the colors owned by existing DaisyUI components.

## Typography compliance

Preferred typography classes:

- Headings: `.headline`, `.h1`, `.h2`, `.h3`, `.h4`, `.h5`, `.h6`
- Paragraphs: `.p`, `.p-sm`, `.p-lg`, `.lead`, `.caption`, `.label`
- Editorial quotes: `.quote`
- CMS rich text: `.rich-text`

Avoid Tailwind text-size utilities in HTML and component markup when a project typography class covers the intent:

- Avoid: `text-sm`, `text-base`, `text-lg`, `text-xl`, `text-2xl`, `md:text-5xl`, `text-[...]`
- Prefer: `.p-sm`, `.p`, `.p-lg`, `.lead`, `.caption`, `.h*`, `.headline`

Tailwind text-size utilities are acceptable inside `src/styles/typography.css`, where the typography system itself is defined. They can also be acceptable for compact technical UI chrome when no semantic text class fits, but note the reason in the final response if the audit warns.

## Audit commands

Audit changed files:

```bash
node .codex/skills/starter-zero-style-compliance/scripts/audit-style-compliance.mjs --changed
```

Audit staged files:

```bash
node .codex/skills/starter-zero-style-compliance/scripts/audit-style-compliance.mjs --staged
```

Audit the whole working tree:

```bash
node .codex/skills/starter-zero-style-compliance/scripts/audit-style-compliance.mjs --all
```

Make typography warnings fail the command:

```bash
node .codex/skills/starter-zero-style-compliance/scripts/audit-style-compliance.mjs --changed --strict-typography
```

## Remediation patterns

- Replace `text-white` on `bg-primary` with `text-primary-content`.
- Replace `bg-red-500 text-white` with `bg-error text-error-content`.
- Replace `border-gray-200` with `border-base-300`.
- Replace `text-gray-700` with `text-base-content`.
- Replace heading utilities such as `text-4xl font-bold` with `.h1`, `.h2`, or `.headline` when the element is a real heading.
- Replace paragraph utilities such as `text-sm leading-snug` with `.p-sm` when it is content text.
