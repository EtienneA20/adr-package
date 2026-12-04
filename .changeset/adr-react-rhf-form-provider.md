---
"@etiennea20/adr-react": minor
---

Formulaires : préfixe `RHF` sur tous les composants de formulaire (`RHFForm`, `RHFTextField`,
`RHFPercentField`…, `FormErrorSummary` devient `RHFError`) et nouveau `RHFFormProvider` (mode
consultation / édition, valeurs par défaut des champs, brouillon auto-sauvegardé avec
`RHFDraftAlert`, libellés automatiques dans `RHFError`, soumission depuis un bouton hors du
`<form>` avec `useRHFFormContext`), `useRHFFieldProps` pour les champs personnalisés et prop
`variant` sur tous les champs.
