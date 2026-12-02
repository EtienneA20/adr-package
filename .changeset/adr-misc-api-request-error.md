---
"@etiennea20/adr-misc": minor
---

Ajoute au sous-chemin `/contract` l'erreur typée du front `ApiRequestError` (statut, code, problèmes par champ, `requestId`, erreur d'origine en `cause`) et sa garde `isApiRequestError` (reconnaît aussi une copie du module), `toApiError` (normalise le corps d'une réponse d'erreur, avec une erreur générique en français déduite du statut si le corps n'est pas au format), `IApiErrorContext` et la constante `REQUEST_ID_HEADER`.
