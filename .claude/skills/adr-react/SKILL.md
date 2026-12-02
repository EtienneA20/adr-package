---
name: adr-react
description: "À utiliser pour développer ou utiliser @etiennea20/adr-react : composants React basés sur MUI (thème des conventions d'UI adr, affichage de contenu, formulaires react-hook-form), hooks et utilitaires front (interface générique, routing TanStack Router, modèles CRUD, fetch avec Axios et TanStack Query, erreurs d'API typées, filtres). Donne l'inventaire des éléments publics, leur signature, leurs props, leur point d'entrée et un exemple d'utilisation."
metadata:
  generated-by: adr-package/install-skills
  source: packages/adr-react/SKILLS.md
---

<!-- Généré par `pnpm run install:skills` à partir de packages/adr-react/SKILLS.md, ne pas modifier à la main. -->

# @etiennea20/adr-react

Bibliothèque de composants et de hooks React (≥ 18) publiée sur GitHub Packages, construite sur
MUI (≥ 9) et alignée sur les conventions d'UI adr (skill `adr-ui-design`).

- Point d'entrée principal : `@etiennea20/adr-react` (aucune dépendance hors React).
- Les catégories qui dépendent d'une peerDependency optionnelle ont leur propre sous-chemin :
  - `@etiennea20/adr-react/mui` : thème (`AdrThemeProvider`) et affichage de contenu
    (`@mui/material`, emotion, `@etiennea20/adr-misc` avec `zod`) ;
  - `@etiennea20/adr-react/form` : formulaires et champs (en plus : `react-hook-form`) ;
  - `@etiennea20/adr-react/form-date` : champs de date (en plus : `@mui/x-date-pickers`,
    `dayjs`) ;
  - `@etiennea20/adr-react/fetch` : erreurs d'API pour Axios et TanStack Query (`axios`,
    `@tanstack/react-query`, `@etiennea20/adr-misc` avec `zod`) ;
  - `@etiennea20/adr-react/routing` : utilitaires de routing (`@tanstack/react-router`).
- Les erreurs d'API suivent le format de `@etiennea20/adr-misc/contract` (RFC 9457) : la couche
  fetch rejette des `ApiRequestError`, les formulaires posent `errors[].path` sur les champs,
  `ApiErrorAlert` affiche le reste avec le `requestId` copiable.
- Le mode clair ou sombre suit l'attribut `data-theme` de `<html>`, posé par l'application.
- Tous les modules sont marqués `"use client"` (compatibles React Server Components).

## Catégories

- `content-display` (`@etiennea20/adr-react/mui`) : affichage de contenu
  - [`ApiErrorAlert`](reference.md#apierroralert)
  - [`IApiErrorAlertProps`](reference.md#iapierroralertprops)
  - [`CopyableText`](reference.md#copyabletext)
  - [`ICopyableTextProps`](reference.md#icopyabletextprops)
- `form-core` (`@etiennea20/adr-react/form`) : formulaire, soumission, erreurs, boutons, sections
  - [`applyApiErrorToForm`](reference.md#applyapierrortoform)
  - [`IApplyApiErrorOptions`](reference.md#iapplyapierroroptions)
  - [`SERVER_ERROR_KEY`](reference.md#server_error_key)
  - [`FieldArray`](reference.md#fieldarray)
  - [`IFieldArrayItem`](reference.md#ifieldarrayitem)
  - [`IFieldArrayProps`](reference.md#ifieldarrayprops)
  - [`Form`](reference.md#form)
  - [`IFormProps`](reference.md#iformprops)
  - [`FormActions`](reference.md#formactions)
  - [`IFormActionsProps`](reference.md#iformactionsprops)
  - [`FormErrorSummary`](reference.md#formerrorsummary)
  - [`IFormErrorSummaryProps`](reference.md#iformerrorsummaryprops)
  - [`FormSection`](reference.md#formsection)
  - [`IFormSectionProps`](reference.md#iformsectionprops)
  - [`ResetButton`](reference.md#resetbutton)
  - [`IResetButtonProps`](reference.md#iresetbuttonprops)
  - [`standardSchemaResolver`](reference.md#standardschemaresolver)
  - [`IStandardSchemaIssue`](reference.md#istandardschemaissue)
  - [`IStandardSchema`](reference.md#istandardschema)
  - [`SubmitButton`](reference.md#submitbutton)
  - [`ISubmitButtonProps`](reference.md#isubmitbuttonprops)
  - [`useFormField`](reference.md#useformfield)
  - [`IFieldBaseProps`](reference.md#ifieldbaseprops)
  - [`IFormFieldState`](reference.md#iformfieldstate)
  - [`useUnsavedChangesWarning`](reference.md#useunsavedchangeswarning)
- `form-text` (`@etiennea20/adr-react/form`) : champs de texte et de nombres
  - [`ColorField`](reference.md#colorfield)
  - [`IColorFieldProps`](reference.md#icolorfieldprops)
  - [`CurrencyField`](reference.md#currencyfield)
  - [`ICurrencyFieldProps`](reference.md#icurrencyfieldprops)
  - [`EmailField`](reference.md#emailfield)
  - [`IEmailFieldProps`](reference.md#iemailfieldprops)
  - [`FormattedTextField`](reference.md#formattedtextfield)
  - [`IFormattedTextFieldProps`](reference.md#iformattedtextfieldprops)
  - [`IbanField`](reference.md#ibanfield)
  - [`IIbanFieldProps`](reference.md#iibanfieldprops)
  - [`NumberField`](reference.md#numberfield)
  - [`INumberFieldProps`](reference.md#inumberfieldprops)
  - [`OtpField`](reference.md#otpfield)
  - [`IOtpFieldProps`](reference.md#iotpfieldprops)
  - [`PasswordField`](reference.md#passwordfield)
  - [`IPasswordFieldProps`](reference.md#ipasswordfieldprops)
  - [`PercentField`](reference.md#percentfield)
  - [`IPercentFieldProps`](reference.md#ipercentfieldprops)
  - [`PhoneField`](reference.md#phonefield)
  - [`IPhoneFieldProps`](reference.md#iphonefieldprops)
  - [`PostalCodeField`](reference.md#postalcodefield)
  - [`IPostalCodeFieldProps`](reference.md#ipostalcodefieldprops)
  - [`SearchField`](reference.md#searchfield)
  - [`ISearchFieldProps`](reference.md#isearchfieldprops)
  - [`SiretField`](reference.md#siretfield)
  - [`ISiretFieldProps`](reference.md#isiretfieldprops)
  - [`TextAreaField`](reference.md#textareafield)
  - [`ITextAreaFieldProps`](reference.md#itextareafieldprops)
  - [`TextInputField`](reference.md#textinputfield)
  - [`ITextInputFieldProps`](reference.md#itextinputfieldprops)
  - [`UrlField`](reference.md#urlfield)
  - [`IUrlFieldProps`](reference.md#iurlfieldprops)
- [ui](reference.md#ui) : interface générique
  - [`VisuallyHidden`](reference.md#visuallyhidden)
  - [`IVisuallyHiddenProps`](reference.md#ivisuallyhiddenprops)
- `theme` (`@etiennea20/adr-react/mui`) : thème MUI des conventions d'UI
  - [`AdrThemeProvider`](reference.md#adrthemeprovider)
  - [`IAdrThemeProviderProps`](reference.md#iadrthemeproviderprops)
  - [`createAdrTheme`](reference.md#createadrtheme)
  - [`IAdrThemeOptions`](reference.md#iadrthemeoptions)
  - [`EAdrAccent`](reference.md#eadraccent)
- `crud` : utilitaires de modèle CRUD (aucun élément pour l'instant)
- `filters` : méthodes de filtre (aucun élément pour l'instant)
- `fetch` (`@etiennea20/adr-react/fetch`) : erreurs d'API pour Axios et TanStack Query
  - [`installApiErrorInterceptor`](reference.md#installapierrorinterceptor)
  - [`toApiRequestError`](reference.md#toapirequesterror)
  - [`createApiQueryClient`](reference.md#createapiqueryclient)
  - [`shouldRetryApiError`](reference.md#shouldretryapierror)
  - [`ApiQueryError`](reference.md#apiqueryerror)
- `routing` (`@etiennea20/adr-react/routing`) : utilitaires de routing TanStack Router (aucun
  élément pour l'instant)

## Retrouver un élément

- L'inventaire complet est dans [reference.md](reference.md) : une entrée
  `` ### `NomExporté` `` par élément public (signature, paramètres, retour, erreurs, exemple,
  point d'entrée, statut, version d'introduction, fichiers source et test).
- Importer uniquement depuis le « Point d'entrée » indiqué, jamais depuis un chemin interne.
- Les chemins « Source » et « Tests » sont relatifs au package (`packages/adr-react/`
  dans le monorepo adr-package).
- Pour modifier le package : lire d'abord `packages/adr-react/CLAUDE.md` et le
  `CLAUDE.md` racine du monorepo.
