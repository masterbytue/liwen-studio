# Vendored Glin UI

The Liquid Glass components this site is built with come from
[Glin UI](https://github.com/glincker/glinui) (MIT, copyright Glincker).

- Upstream commit: `306987c` (branch `main`), copied on 2026-12-26.
- The npm release (`@glinui/ui` 0.1.1) is much older than the repository, so the sources
  were taken from GitHub directly instead of from npm.

## What is copied, unmodified

| In this project | Upstream |
| --- | --- |
| `src/components/*.tsx`, `src/components/block-shell.ts` | `packages/ui/src/components/` (only the files this site uses) |
| `src/lib/` | `packages/ui/src/lib/` |
| `src/glin-motion/` | `packages/motion/src/` (CSS engine only; aliased as `@glinui/motion` in `vite.config.ts`) |
| `src/glin-tokens/` | `packages/tokens/` (`theme.css`, `utilities.css`, `preferences.css`, `bases.css`, the Tailwind preset) |
| `LICENSE`, `THIRD_PARTY_NOTICES.md`, `licenses/` | `LICENSE`, `packages/ui/THIRD_PARTY_NOTICES.md`, `packages/ui/licenses/` |

Files are byte-identical to upstream, and the folder layout mirrors the upstream `src/`, so the relative
imports inside them need no rewriting. Re-copy a file from upstream to update it.

## Adding a component

1. Copy `packages/ui/src/components/<name>.tsx` and any `components/*` / `lib/*` files it imports.
2. Re-export it from `src/glin.ts`.
3. Add the npm packages it imports to `package.json` if they are missing.
4. If it animates through a new `animate-*` utility, add the matching keyframes to `tailwind.config.ts`.
