---
name: starter-zero-style-compliance
description: Enforce Starter Zero UI/UX typography and color-system rules. Use for every creation, edit, review, audit, or refactor of interfaces, pages, demos, HTML, CSS, SCSS, Tailwind classes, JavaScript class strings, components, atoms, molecules, organisms, layouts, or Tilty templates. Require project typography classes and the Figma color palette; preserve semantic DaisyUI colors only on existing DaisyUI components.
---

# Starter Zero Style Compliance

Use this skill to keep UI changes aligned with the Starter Zero typography and color system.

## Required context

Before editing UI files, read:

- `AGENTS.md`
- `.github/copilot-instructions.md`
- `src/styles/typography.css`
- `src/styles/figma-colors.css`
- `src/styles/custom-daisy-ui-theme.css`
- `_docs/couleurs.md`

For detailed reminders, read `references/style-rules.md`.

## Workflow

1. Identify the UI files that will be edited: HTML pages, organisms, components, CSS, SCSS, or JS files that contain class strings.
2. Determine the role of every color: themed surface or content, fixed brand or neutral nuance, absolute white text, or semantic DaisyUI component state.
3. Choose colors in this order: themed `level-*` and `primary-1/2`; fixed `primary-*` and `neutral-*`; fixed `text-white` only when text must remain absolute `#FFFFFF`; semantic DaisyUI colors only for existing DaisyUI components.
4. Prefer project typography classes before Tailwind text-size utilities.
5. If no token fits, stop and request a design decision. Never invent a local token, raw value, arbitrary utility, or Tailwind native palette color.
6. Keep raw color values only in `src/styles/figma-colors.css` and `src/styles/custom-daisy-ui-theme.css` after an explicit centralized palette decision.
7. Run the audit script before finishing:

```bash
node .codex/skills/starter-zero-style-compliance/scripts/audit-style-compliance.mjs --changed
```

Use stricter typography checks when editing components, organisms, pages, or reusable sections:

```bash
node .codex/skills/starter-zero-style-compliance/scripts/audit-style-compliance.mjs --changed --strict-typography
```

## Decision rules

- Fix every color error before reporting completion.
- Preserve the full semantic role of a color when replacing it; do not select a token solely because its current rendered value looks similar.
- Keep DaisyUI `color` / `color-content` pairs together on existing DaisyUI components.
- Treat typography warnings as work to resolve unless the utility is clearly for compact UI chrome, icons, or a one-off technical constraint.
- If a warning remains, explain why it is acceptable.
- Do not add new color or typography exceptions unless a project-level design decision updates the palette, documentation, instructions, audit, and tests together.
- If the audit reports pre-existing issues outside the files edited for the task, separate them from the current change and do not rewrite unrelated files without user approval.
