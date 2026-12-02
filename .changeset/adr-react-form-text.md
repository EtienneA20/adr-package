---
"@etiennea20/adr-react": minor
---

Formulaires (`/form`) : `Form` (soumission des valeurs validées, report des erreurs d'API sur les champs, avertissement de modifications non enregistrées), `FormErrorSummary` (erreur globale avec sa référence, liste des champs en erreur avec lien de focus), `SubmitButton`, `ResetButton`, `FormActions`, `FormSection`, `FieldArray`, `standardSchemaResolver` (Standard Schema, sans `@hookform/resolvers`), `useFormField` et `IFieldBaseProps` (champs personnalisés), `useUnsavedChangesWarning`. Champs texte et nombres : `TextInputField`, `TextAreaField`, `PasswordField` (jauge de robustesse), `EmailField`, `UrlField`, `PhoneField`, `NumberField`, `CurrencyField`, `PercentField`, `SearchField`, `FormattedTextField`, `SiretField`, `IbanField`, `PostalCodeField`, `OtpField`, `ColorField`. L'erreur globale posée par `applyApiErrorToForm` porte désormais l'identifiant de corrélation (`types.requestId`).
