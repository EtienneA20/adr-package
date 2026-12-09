---
"@etiennea20/adr-nest": minor
---

La couche de critères de liste (`toListCriteria`, `toPage`, `applyCriteriaInMemory`,
`andCriteria`, `ListQueryConfigError`, `IListCriteria`, `CriteriaNode` et les autres types)
vient désormais de `@etiennea20/adr-misc/criteria`, qui la partage avec les API hors NestJS.
`@etiennea20/adr-nest/filtering` la réexporte à l'identique : l'API ne change pas.

Corrige `applyCriteriaInMemory` : une valeur absente ou illisible satisfaisait `gt` et `gte`
face à une date.

**Migration** : la peerDependency `@etiennea20/adr-misc` passe à `>=0.6.0 <1.0.0`. Mettez à
jour `@etiennea20/adr-misc` en même temps qu'adr-nest. Aucun import à modifier.
