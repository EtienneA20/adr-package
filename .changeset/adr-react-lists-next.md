---
"@etiennea20/adr-react": minor
---

Ajoute le sous-chemin `@etiennea20/adr-react/list` (exige `@etiennea20/adr-misc` avec `zod`, et
`react-hook-form` pour `useListState`) :

- `useUrlListQuery(definition, adapter)` : requête de liste lue et écrite dans l'URL quel que
  soit le routeur, validée par le contrat, valeurs par défaut retirées de l'URL ;
- `IUrlAdapter` et `useMemoryUrlAdapter` : adaptateur d'URL et sa version en mémoire (liste sans
  URL, tests) ;
- `useListState({ defaults, debounce })` : formulaire de filtres, filtres appliqués avec un délai
  par champ, page qui revient à 1 quand les filtres changent, `hasActiveFilters` et `reset`.

Ajoute le sous-chemin `@etiennea20/adr-react/next` (peerDependency optionnelle `next` ≥ 15) :
`useNextUrlAdapter`, adaptateur de l'App Router pour `useUrlListQuery`.

`useListQuery` (`/routing`, TanStack Router) est inchangé.
