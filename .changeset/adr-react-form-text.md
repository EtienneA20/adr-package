---
"@etiennea20/adr-react": minor
---

Formulaires (`/form`) : `RHFForm` (soumission des valeurs validées, report des erreurs d'API sur les champs, avertissement de modifications non enregistrées), `RHFError` (erreur globale avec sa référence, liste des champs en erreur avec lien de focus), `RHFSubmitButton`, `RHFResetButton`, `RHFFormActions`, `RHFFormSection`, `RHFFieldArray`, `standardSchemaResolver` (Standard Schema, sans `@hookform/resolvers`), `useFormField` et `IFieldBaseProps` (champs personnalisés), `useUnsavedChangesWarning`. Champs texte et nombres : `RHFTextField`, `RHFTextAreaField`, `RHFPasswordField` (jauge de robustesse), `RHFEmailField`, `RHFUrlField`, `RHFPhoneField`, `RHFNumberField`, `RHFCurrencyField`, `RHFPercentField`, `RHFSearchField`, `RHFFormattedTextField`, `RHFSiretField`, `RHFIbanField`, `RHFPostalCodeField`, `RHFOtpField`, `RHFColorField`. L'erreur globale posée par `applyApiErrorToForm` porte désormais l'identifiant de corrélation (`types.requestId`).
