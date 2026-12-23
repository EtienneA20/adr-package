# @etiennea20/adr-react

Composants et hooks React catégorisés : affichage de contenu, formulaires, interface générique,
routing, utilitaires de modèle CRUD, fetch (Axios, TanStack Query) et filtres.
ESM + CJS + types, modules marqués `"use client"`.

## Installation

Le package est publié sur [npmjs.com](https://www.npmjs.com/package/@etiennea20/adr-react) (aucune
configuration ni token nécessaire) :

```sh
pnpm add @etiennea20/adr-react
```

peerDependencies : `react` et `react-dom` (≥ 18). Selon les sous-chemins utilisés :

| Import                                | À installer en plus                                                                 |
| ------------------------------------- | ----------------------------------------------------------------------------------- |
| `@etiennea20/adr-react`               | rien                                                                                |
| `@etiennea20/adr-react/mui`           | `@mui/material`, `@emotion/react`, `@emotion/styled`, `@etiennea20/adr-misc`, `zod` |
| `@etiennea20/adr-react/form`          | les mêmes, plus `react-hook-form`                                                   |
| `@etiennea20/adr-react/form-date`     | les mêmes, plus `@mui/x-date-pickers` et `dayjs`                                    |
| `@etiennea20/adr-react/fetch`         | `axios`, `@tanstack/react-query`, `@etiennea20/adr-misc`, `zod`                     |
| `@etiennea20/adr-react/http-snackbar` | `@mui/material`, `@emotion/react`, `@emotion/styled`, `@etiennea20/adr-misc`, `zod` |
| `@etiennea20/adr-react/routing`       | `@tanstack/react-router`, `@etiennea20/adr-misc`, `zod`                             |
| `@etiennea20/adr-react/list`          | `@etiennea20/adr-misc`, `zod` (et `react-hook-form` pour `useListState`)            |
| `@etiennea20/adr-react/next`          | `next` (≥ 15)                                                                       |
| `@etiennea20/adr-react/permissions`   | `@etiennea20/adr-misc`                                                              |

## Exemple minimal

```tsx
import { VisuallyHidden } from "@etiennea20/adr-react";

export function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button type="button" onClick={onClose}>
      <span aria-hidden="true">×</span>
      <VisuallyHidden>Fermer la fenêtre</VisuallyHidden>
    </button>
  );
}
```

## Documentation

- Inventaire complet des éléments publics : [SKILLS.md](./SKILLS.md).
- Skills Claude Code : `pnpm exec adr-react-skills` (inventaire du package) et
  `pnpm exec adr-ui-design-skills` (règles d'UI, sans couleur imposée, source
  [skills-src/adr-ui-design.md](./skills-src/adr-ui-design.md)). Ajouter `--global` pour les
  installer sur toute la machine (`~/.claude/skills`).
- Démos live et documentation : section « adr-react » de la documentation (`apps/docs` du dépôt).
