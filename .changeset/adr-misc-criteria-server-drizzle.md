---
"@etiennea20/adr-misc": minor
---

Ajoute trois sous-chemins pour écrire une API hors NestJS (Next.js, Hono…) avec le même contrat
de liste et les mêmes erreurs qu'adr-nest :

- `@etiennea20/adr-misc/criteria` : la couche de critères de liste, venue d'adr-nest
  (`toListCriteria`, `toPage`, `applyCriteriaInMemory`, `andCriteria`, `ListQueryConfigError`
  et leurs types), plus `resolveColumns`, désormais public.
- `@etiennea20/adr-misc/server` : routes HTTP à l'API Fetch standard (`withApiHandler`,
  `parseJsonBody`, `parseListQuery`, `toProblemResponse`, `getRequestId`, `createApiError`,
  `notFoundError`, `validationError`, `invalidQueryError`, `toApiErrorIssues`), au format
  d'erreur RFC 9457 du contrat.
- `@etiennea20/adr-misc/drizzle` : `toDrizzleWhere` et `toDrizzleOrderBy` traduisent les
  critères pour Drizzle ORM (SQLite, PostgreSQL). `drizzle-orm` est une peerDependency
  optionnelle.

Corrige aussi `applyCriteriaInMemory` : une valeur absente ou illisible satisfaisait `gt` et
`gte` face à une date. Enfin, le build CJS partage désormais le code commun entre sous-chemins :
`instanceof ApiRequestError` fonctionne d'un sous-chemin à l'autre.
