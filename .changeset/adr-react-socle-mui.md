---
"@etiennea20/adr-react": minor
---

Socle MUI et erreurs d'API. Nouveaux sous-chemins et peerDependencies optionnelles : `/mui` (`@mui/material` ^9, emotion, `@etiennea20/adr-misc` ≥ 0.5 et `zod`), `/form` (en plus `react-hook-form` ^7.55), `/form-date` (en plus `@mui/x-date-pickers` ^9 et `dayjs`, encore vide). `/routing` vise désormais `@tanstack/react-router` (^1.120) au lieu de `react-router` (sous-chemin encore vide). Ajouts : thème des conventions d'UI (`AdrThemeProvider`, `createAdrTheme`, `EAdrAccent` ; le mode suit `html[data-theme]`), `ApiErrorAlert` et `CopyableText` (`/mui`), `applyApiErrorToForm` et `SERVER_ERROR_KEY` (`/form`), `installApiErrorInterceptor`, `toApiRequestError`, `shouldRetryApiError`, `createApiQueryClient` et le type `ApiQueryError` (`/fetch`).
