/**
 * Sous-chemin `@etiennea20/adr-react/http-snackbar` (exige `@mui/material` ≥ 9, emotion et
 * `@etiennea20/adr-misc` ≥ 0.8 avec `zod` ; `/fetch` en plus pour les messages automatiques) : messages de réussite et d'échec affichés après
 * chaque écriture des hooks `useHttp*` de `/fetch`, et à la demande avec `useSnackbar`.
 *
 * @packageDocumentation
 */

export * from "./http-snackbar-provider";
export * from "./use-snackbar";
