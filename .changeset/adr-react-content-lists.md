---
"@etiennea20/adr-react": minor
---

Affichage du contenu et listes. `/mui` : `DataTable` relié au contrat de liste (tri simple ou multiple, pagination `IPage` avec ou sans total, recherche `q`, panneau de filtres généré depuis le contrat, colonnes masquables, densité, sélection, ligne cliquable, actions, export CSV, en-tête et première colonne fixés, mise en évidence de ligne et de colonne, rayures ; mode serveur ou local), `AsyncContent`, `EmptyState`, `LoadingState`, `DescriptionList`, `StatusChip`, `TruncatedText`, `Highlight`, `CardGrid`, `PageHeader`, et les valeurs formatées `DateText`, `DateTimeText`, `RelativeTimeText`, `NumberText`, `CurrencyText`, `PercentText`, `BytesText`, `BooleanText`. `/routing` : `listSearchOptions` (`validateSearch` par le contrat, valeurs par défaut retirées des URL).
