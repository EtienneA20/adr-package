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
  - `@etiennea20/adr-react/routing` : routes de liste (`@tanstack/react-router`) ;
  - `@etiennea20/adr-react/permissions` : `PermissionsProvider`, `useCan`, `Can`
    (`@etiennea20/adr-misc`).
- Les erreurs d'API suivent le format de `@etiennea20/adr-misc/contract` (RFC 9457) : la couche
  fetch rejette des `ApiRequestError`, les formulaires posent `errors[].path` sur les champs,
  `ApiErrorAlert` affiche le reste avec le `requestId` copiable.
- Le mode clair ou sombre suit l'attribut `data-theme` de `<html>`, posé par l'application.
- Tous les modules sont marqués `"use client"` (compatibles React Server Components).

## Catégories

- [content-display](reference.md#content-display) (`@etiennea20/adr-react/mui`) : affichage de contenu (`ApiErrorAlert`, `AsyncContent`, `CardGrid`, `CopyableText`, `DescriptionList`, `DownloadButton`, `EmptyState`, `Highlight`, `IApiErrorAlertProps`, `IAsyncContentProps`, `ICardGridProps`, `ICopyableTextProps`, `IDescriptionItem`, `IDescriptionListProps`, `IDownloadButtonProps`, `IEmptyStateProps`, `IHighlightProps`, `ILoadingStateProps`, `IPageHeaderProps`, `IStatusAppearance`, `IStatusChipProps`, `ITruncatedTextProps`, `LoadingState`, `PageHeader`, `StatusChip`, `TruncatedText`)
- [data-table](reference.md#data-table) (`@etiennea20/adr-react/mui`) : tableau de données (`DataTable`, `DataTableDensity`, `DataTableHighlight`, `IDataTableColumn`, `IDataTableDefinition`, `IDataTableProps`, `IDataTableQuery`, `IDataTableToolbarOptions`)
- [value-display](reference.md#value-display) (`@etiennea20/adr-react/mui`) : valeurs formatées (`BooleanText`, `BytesText`, `CurrencyText`, `DateText`, `DateTimeText`, `IBooleanTextProps`, `IBytesTextProps`, `ICurrencyTextProps`, `IDateTextProps`, `IDateTimeTextProps`, `INumberTextProps`, `IPercentTextProps`, `IRelativeTimeTextProps`, `NumberText`, `PercentText`, `RelativeTimeText`)
- [form-core](reference.md#form-core) (`@etiennea20/adr-react/form`) : formulaire, soumission, erreurs, boutons, sections (`applyApiErrorToForm`, `FieldArray`, `Form`, `FormActions`, `FormErrorSummary`, `FormSection`, `IApplyApiErrorOptions`, `IFieldArrayItem`, `IFieldArrayProps`, `IFieldBaseProps`, `IFormActionsProps`, `IFormErrorSummaryProps`, `IFormFieldState`, `IFormProps`, `IFormSectionProps`, `IResetButtonProps`, `IStandardSchema`, `IStandardSchemaIssue`, `ISubmitButtonProps`, `ResetButton`, `SERVER_ERROR_KEY`, `standardSchemaResolver`, `SubmitButton`, `useFormField`, `useUnsavedChangesWarning`)
- [form-choice](reference.md#form-choice) (`@etiennea20/adr-react/form`) : champs de choix (`AsyncAutocompleteField`, `AutocompleteField`, `CheckboxField`, `CheckboxGroupField`, `IAsyncAutocompleteFieldProps`, `IAutocompleteFieldProps`, `ICheckboxFieldProps`, `ICheckboxGroupFieldProps`, `IFieldOption`, `IMultiSelectFieldProps`, `IRadioGroupFieldProps`, `IRangeSliderFieldProps`, `IRatingFieldProps`, `ISelectFieldProps`, `ISliderFieldProps`, `ISwitchFieldProps`, `ITagsFieldProps`, `IToggleButtonFieldProps`, `MultiSelectField`, `OptionsLoader`, `RadioGroupField`, `RangeSliderField`, `RatingField`, `SelectField`, `SliderField`, `SwitchField`, `TagsField`, `ToggleButtonField`) (`AsyncAutocompleteField`, `AutocompleteField`, `CheckboxField`, `CheckboxGroupField`, `IAsyncAutocompleteFieldProps`, `IAutocompleteFieldProps`, `ICheckboxFieldProps`, `ICheckboxGroupFieldProps`, `IFieldOption`, `IMultiSelectFieldProps`, `IRadioGroupFieldProps`, `IRangeSliderFieldProps`, `IRatingFieldProps`, `ISelectFieldProps`, `ISliderFieldProps`, `ISwitchFieldProps`, `ITagsFieldProps`, `IToggleButtonFieldProps`, `MultiSelectField`, `OptionsLoader`, `RadioGroupField`, `RangeSliderField`, `RatingField`, `SelectField`, `SliderField`, `SwitchField`, `TagsField`, `ToggleButtonField`)
- [form-date](reference.md#form-date) (`@etiennea20/adr-react/form-date`) : champs de date et d'heure (`DateLocalizationProvider`, `DatePickerField`, `DateRangePickerField`, `DateTimePickerField`, `IDateLocalizationProviderProps`, `IDatePickerFieldProps`, `IDateRange`, `IDateRangePickerFieldProps`, `IDateTimePickerFieldProps`, `ITimePickerFieldProps`, `TimePickerField`) (`DateLocalizationProvider`, `DatePickerField`, `DateRangePickerField`, `DateTimePickerField`, `IDateLocalizationProviderProps`, `IDatePickerFieldProps`, `IDateRange`, `IDateRangePickerFieldProps`, `IDateTimePickerFieldProps`, `ITimePickerFieldProps`, `TimePickerField`)
- [form-file](reference.md#form-file) (`@etiennea20/adr-react/form`) : champs de fichier (`FileDropzoneField`, `FileField`, `IFileDropzoneFieldProps`, `IFileFieldProps`, `IImageFieldProps`, `ImageField`) (`FileDropzoneField`, `FileField`, `IFileDropzoneFieldProps`, `IFileFieldProps`, `IImageFieldProps`, `ImageField`)
- [form-text](reference.md#form-text) (`@etiennea20/adr-react/form`) : champs de texte et de nombres (`ColorField`, `CurrencyField`, `EmailField`, `FormattedTextField`, `IbanField`, `IColorFieldProps`, `ICurrencyFieldProps`, `IEmailFieldProps`, `IFormattedTextFieldProps`, `IIbanFieldProps`, `INumberFieldProps`, `IOtpFieldProps`, `IPasswordFieldProps`, `IPercentFieldProps`, `IPhoneFieldProps`, `IPostalCodeFieldProps`, `ISearchFieldProps`, `ISiretFieldProps`, `ITextAreaFieldProps`, `ITextInputFieldProps`, `IUrlFieldProps`, `NumberField`, `OtpField`, `PasswordField`, `PercentField`, `PhoneField`, `PostalCodeField`, `SearchField`, `SiretField`, `TextAreaField`, `TextInputField`, `UrlField`) (`ColorField`, `CurrencyField`, `EmailField`, `FormattedTextField`, `IbanField`, `IColorFieldProps`, `ICurrencyFieldProps`, `IEmailFieldProps`, `IFormattedTextFieldProps`, `IIbanFieldProps`, `INumberFieldProps`, `IOtpFieldProps`, `IPasswordFieldProps`, `IPercentFieldProps`, `IPhoneFieldProps`, `IPostalCodeFieldProps`, `ISearchFieldProps`, `ISiretFieldProps`, `ITextAreaFieldProps`, `ITextInputFieldProps`, `IUrlFieldProps`, `NumberField`, `OtpField`, `PasswordField`, `PercentField`, `PhoneField`, `PostalCodeField`, `SearchField`, `SiretField`, `TextAreaField`, `TextInputField`, `UrlField`)
- [ui](reference.md#ui) : interface générique (`IVisuallyHiddenProps`, `VisuallyHidden`)
- [theme](reference.md#theme) (`@etiennea20/adr-react/mui`) : thème MUI des conventions d'UI (`AdrThemeProvider`, `createAdrTheme`, `EAdrAccent`, `IAdrThemeOptions`, `IAdrThemeProviderProps`) (`AdrThemeProvider`, `createAdrTheme`, `EAdrAccent`, `IAdrThemeOptions`, `IAdrThemeProviderProps`)
- [permissions](reference.md#permissions) (`@etiennea20/adr-react/permissions`) : masquer les actions interdites (`Can`, `ICanProps`, `IPermissionsContext`, `IPermissionsProviderProps`, `PermissionsProvider`, `useCan`, `usePermissions`)
- [fetch](reference.md#fetch) (`@etiennea20/adr-react/fetch`) : erreurs d'API pour Axios et TanStack Query (`ApiQueryError`, `createApiQueryClient`, `installApiErrorInterceptor`, `shouldRetryApiError`, `toApiRequestError`) (`ApiQueryError`, `createApiQueryClient`, `downloadFile`, `IDownloadFileOptions`, `installApiErrorInterceptor`, `shouldRetryApiError`, `toApiRequestError`)
- [routing](reference.md#routing) (`@etiennea20/adr-react/routing`) : utilitaires de routing TanStack Router (`IListSearchOptions`, `listSearchOptions`)
- `crud` : utilitaires de modèle CRUD (aucun élément pour l'instant)
- `filters` : méthodes de filtre (aucun élément pour l'instant)

## Retrouver un élément

- L'inventaire complet est dans [reference.md](reference.md) : une entrée
  `` ### `NomExporté` `` par élément public (signature, paramètres, retour, erreurs, exemple,
  point d'entrée, statut, version d'introduction, fichiers source et test).
- Importer uniquement depuis le « Point d'entrée » indiqué, jamais depuis un chemin interne.
- Les chemins « Source » et « Tests » sont relatifs au package (`packages/adr-react/`
  dans le monorepo adr-package).
- Pour modifier le package : lire d'abord `packages/adr-react/CLAUDE.md` et le
  `CLAUDE.md` racine du monorepo.
