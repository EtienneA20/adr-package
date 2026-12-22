---
name: adr-react
description: "À utiliser pour développer ou utiliser @etiennea20/adr-react : composants React basés sur MUI (thème des conventions d'UI adr, bascule clair / sombre, confirmation et actions de ligne, affichage de contenu, champs validés à la sortie, formulaires react-hook-form), hooks, raccourcis clavier et utilitaires front (interface générique, routing TanStack Router, listes reliées à l'URL avec Next.js ou sans routeur, filtres de liste, modèles CRUD, fetch avec Axios et TanStack Query, snackbar des requêtes HTTP, erreurs d'API typées). Donne l'inventaire des éléments publics, leur signature, leurs props, leur point d'entrée et un exemple d'utilisation."
metadata:
  generated-by: adr-package/install-skills
  source: packages/adr-react/SKILLS.md
---

<!-- Généré par `pnpm run install:skills` à partir de packages/adr-react/SKILLS.md, ne pas modifier à la main. -->

# @etiennea20/adr-react

Bibliothèque de composants et de hooks React (≥ 18) publiée sur npm, construite sur
MUI (≥ 9) et alignée sur les conventions d'UI adr (skill `adr-ui-design`).

- Point d'entrée principal : `@etiennea20/adr-react` (aucune dépendance hors React) : hooks
  génériques (`useDisclosure`, `useLocalStorage`…), état CRUD (`useCrudDisclosure`…) et
  `downloadBlob` (enregistrer un fichier produit dans le navigateur).
- Les catégories qui dépendent d'une peerDependency optionnelle ont leur propre sous-chemin :
  - `@etiennea20/adr-react/mui` : thème (`AdrThemeProvider`, `ColorModeToggle`), actions
    (`ConfirmDialog`, `useConfirm`, `RowActions`, `TooltipIconButton`), affichage de contenu
    (`PageHeader`, `TitledSection`…) et champs hors formulaire validés à la sortie
    (`NumberField`, `TextCommitField`, `SliderField`) (`@mui/material`, emotion,
    `@etiennea20/adr-misc` ≥ 0.8 avec `zod`) ;
  - `@etiennea20/adr-react/form` : formulaires et champs (en plus : `react-hook-form`) ;
  - `@etiennea20/adr-react/form-date` : champs de date (en plus : `@mui/x-date-pickers`,
    `dayjs`) ;
  - `@etiennea20/adr-react/fetch` : hooks de requête (`HttpProvider`, `useHttpGet`,
    `useHttpGetList`, `useHttpPost`, `useHttpCrud`, `useHttpCrudMutations`…) et erreurs d'API pour Axios et TanStack
    Query (`axios`, `@tanstack/react-query`, `@etiennea20/adr-misc` avec `zod`) ;
  - `@etiennea20/adr-react/http-snackbar` : `HttpSnackbarProvider` (message vert ou rouge après
    chaque écriture `useHttp*`) et `useSnackbar` (`@mui/material`, emotion,
    `@etiennea20/adr-misc` avec `zod`) ;
  - `@etiennea20/adr-react/routing` : routes de liste et `useListQuery`
    (`@tanstack/react-router`) ;
  - `@etiennea20/adr-react/list` : `useUrlListQuery` (liste reliée à l'URL avec n'importe quel
    routeur, par un adaptateur), `useMemoryUrlAdapter` et `useListState` (barre de filtres sans
    routeur) (`@etiennea20/adr-misc` avec `zod`, `react-hook-form` pour `useListState`) ;
  - `@etiennea20/adr-react/next` : `useNextUrlAdapter` pour l'App Router (`next`) ;
  - `@etiennea20/adr-react/keyboard` : `useKeyboardShortcuts` (`@etiennea20/adr-misc` ≥ 0.8) ;
  - `@etiennea20/adr-react/permissions` : `PermissionsProvider`, `useCan`, `Can`
    (`@etiennea20/adr-misc`).
- Les erreurs d'API suivent le format de `@etiennea20/adr-misc/contract` (RFC 9457) : la couche
  fetch rejette des `ApiRequestError`, les formulaires posent `errors[].path` sur les champs,
  `ApiErrorAlert` affiche le reste avec le `requestId` copiable.
- Le mode clair ou sombre suit l'attribut `data-theme` de `<html>`, posé par l'application
  (rendu serveur ou script de tête) puis changé par `ColorModeToggle` / `useColorMode`.
- Les couleurs appartiennent au projet : `createAdrTheme({ palette })` les reçoit ; sans elles, le
  thème prend celles des projets adr.
- Tous les modules sont marqués `"use client"` (compatibles React Server Components).

## Catégories

- [actions](reference.md#actions) (`@etiennea20/adr-react/mui) : confirmation et actions de ligne (ConfirmDialog`, `ERowActionKind`, `IConfirmDialogProps`, `IConfirmOptions`, `IRowAction`, `IRowActionsProps`, `ITooltipIconButtonProps`, `IUseConfirm`, `RowActions`, `TooltipIconButton`, `useConfirm`)
- [content-display](reference.md#content-display) (`@etiennea20/adr-react/mui) : affichage de contenu (ApiErrorAlert`, `AsyncContent`, `CardGrid`, `CopyableText`, `DescriptionList`, `DownloadButton`, `EmptyState`, `Highlight`, `IApiErrorAlertProps`, `IAsyncContentProps`, `ICardGridProps`, `ICopyableTextProps`, `IDescriptionItem`, `IDescriptionListProps`, `IDownloadButtonProps`, `IEmptyStateProps`, `IHighlightProps`, `ILoadingStateProps`, `IPageHeaderProps`, `IStatusAppearance`, `IStatusChipProps`, `ITitledSectionProps`, `ITruncatedTextProps`, `LoadingState`, `PageHeader`, `StatusChip`, `TitledSection`, `TruncatedText`)
- [data-table](reference.md#data-table) (`@etiennea20/adr-react/mui`) : tableau de données (`DataTable`, `DataTableDensity`, `DataTableHighlight`, `IDataTableColumn`, `IDataTableDefinition`, `IDataTableProps`, `IDataTableQuery`, `IDataTableToolbarOptions`)
- [value-display](reference.md#value-display) (`@etiennea20/adr-react/mui`) : valeurs formatées (`BooleanText`, `BytesText`, `CurrencyText`, `DateText`, `DateTimeText`, `IBooleanTextProps`, `IBytesTextProps`, `ICurrencyTextProps`, `IDateTextProps`, `IDateTimeTextProps`, `INumberTextProps`, `IPercentTextProps`, `IRelativeTimeTextProps`, `NumberText`, `PercentText`, `RelativeTimeText`)
- [input](reference.md#input) (`@etiennea20/adr-react/mui`) : champs contrôlés hors formulaire, validés à la sortie (`INumberFieldProps`, `ISliderFieldProps`, `ITextCommitFieldProps`, `NumberField`, `SliderField`, `TextCommitField`)
- [form-core](reference.md#form-core) (`@etiennea20/adr-react/form`) : formulaire, provider, brouillon, soumission, erreurs, boutons, sections (`applyApiErrorToForm`, `createRHFFields`, `IApplyApiErrorOptions`, `IFieldBaseProps`, `IFormFieldState`, `IRHFDraftAlertProps`, `IRHFErrorProps`, `IRHFFieldArrayItem`, `IRHFFieldArrayProps`, `IRHFFieldComponents`, `IRHFFieldDefaults`, `IRHFFormActionsProps`, `IRHFFormContext`, `IRHFFormDraftOptions`, `IRHFFormProps`, `IRHFFormProviderProps`, `IRHFFormSectionProps`, `IRHFPendingDraft`, `IRHFResetButtonProps`, `IRHFSubmitButtonProps`, `IStandardSchema`, `IStandardSchemaIssue`, `RHFDraftAlert`, `RHFError`, `RHFFieldArray`, `RHFFieldSelection`, `RHFForm`, `RHFFormActions`, `RHFFormMode`, `RHFFormProvider`, `RHFFormSection`, `RHFResetButton`, `RHFSubmitButton`, `SERVER_ERROR_KEY`, `standardSchemaResolver`, `useFormField`, `useRHFFieldProps`, `useRHFFormContext`, `useUnsavedChangesWarning`)
- [form-choice](reference.md#form-choice) (`@etiennea20/adr-react/form`) : champs de choix (`IFieldOption`, `IRHFAsyncAutocompleteFieldProps`, `IRHFAutocompleteFieldProps`, `IRHFCheckboxFieldProps`, `IRHFCheckboxGroupFieldProps`, `IRHFMultiSelectFieldProps`, `IRHFRadioGroupFieldProps`, `IRHFRangeSliderFieldProps`, `IRHFRatingFieldProps`, `IRHFSelectFieldProps`, `IRHFSliderFieldProps`, `IRHFSwitchFieldProps`, `IRHFTagsFieldProps`, `IRHFToggleButtonFieldProps`, `OptionsLoader`, `RHFAsyncAutocompleteField`, `RHFAutocompleteField`, `RHFCheckboxField`, `RHFCheckboxGroupField`, `RHFMultiSelectField`, `RHFRadioGroupField`, `RHFRangeSliderField`, `RHFRatingField`, `RHFSelectField`, `RHFSliderField`, `RHFSwitchField`, `RHFTagsField`, `RHFToggleButtonField`)
- [form-date](reference.md#form-date) (`@etiennea20/adr-react/form-date`) : champs de date et d'heure (`createRHFDateFields`, `DateLocalizationProvider`, `IDateLocalizationProviderProps`, `IDateRange`, `IRHFDateFieldComponents`, `IRHFDatePickerFieldProps`, `IRHFDateRangePickerFieldProps`, `IRHFDateTimePickerFieldProps`, `IRHFTimePickerFieldProps`, `RHFDatePickerField`, `RHFDateRangePickerField`, `RHFDateTimePickerField`, `RHFTimePickerField`)
- [form-file](reference.md#form-file) (`@etiennea20/adr-react/form`) : champs de fichier (`IRHFFileDropzoneFieldProps`, `IRHFFileFieldProps`, `IRHFImageFieldProps`, `RHFFileDropzoneField`, `RHFFileField`, `RHFImageField`)
- [form-text](reference.md#form-text) (`@etiennea20/adr-react/form`) : champs de texte et de nombres (`IRHFColorFieldProps`, `IRHFCurrencyFieldProps`, `IRHFEmailFieldProps`, `IRHFFormattedTextFieldProps`, `IRHFIbanFieldProps`, `IRHFNumberFieldProps`, `IRHFOtpFieldProps`, `IRHFPasswordFieldProps`, `IRHFPercentFieldProps`, `IRHFPhoneFieldProps`, `IRHFPostalCodeFieldProps`, `IRHFSearchFieldProps`, `IRHFSiretFieldProps`, `IRHFTextAreaFieldProps`, `IRHFTextFieldProps`, `IRHFUrlFieldProps`, `PasswordStrengthLevels`, `RHFColorField`, `RHFCurrencyField`, `RHFEmailField`, `RHFFormattedTextField`, `RHFIbanField`, `RHFNumberField`, `RHFOtpField`, `RHFPasswordField`, `RHFPercentField`, `RHFPhoneField`, `RHFPostalCodeField`, `RHFSearchField`, `RHFSiretField`, `RHFTextAreaField`, `RHFTextField`, `RHFUrlField`)
- [ui](reference.md#ui) : interface générique et téléchargement (`downloadBlob`, `IVisuallyHiddenProps`, `VisuallyHidden`)
- [theme](reference.md#theme) (`@etiennea20/adr-react/mui`) : thème MUI des conventions d'UI et bascule clair / sombre (`AdrThemeProvider`, `ColorModeToggle`, `createAdrTheme`, `EAdrAccent`, `EColorModeStorage`, `IAdrModeColors`, `IAdrThemeOptions`, `IAdrThemePalette`, `IAdrThemeProviderProps`, `IColorModeState`, `IColorModeToggleProps`, `IUseColorModeOptions`, `useColorMode`)
- [permissions](reference.md#permissions) (`@etiennea20/adr-react/permissions`) : masquer les actions interdites (`Can`, `ICanProps`, `IPermissionsContext`, `IPermissionsProviderProps`, `PermissionsProvider`, `useCan`, `usePermissions`)
- [fetch](reference.md#fetch) (`@etiennea20/adr-react/fetch`) : erreurs d'API et hooks de requête Axios + TanStack Query (`ApiQueryError`, `createApiHttpClient`, `createApiQueryClient`, `downloadFile`, `HttpMutationUrl`, `HttpProvider`, `httpQueryKey`, `ICrudUpdateVariables`, `IDownloadFileOptions`, `IHttpCrud`, `IHttpCrudMutations`, `IHttpProviderProps`, `installApiErrorInterceptor`, `IUseHttpCrudMutationsOptions`, `IUseHttpCrudOptions`, `IUseHttpGetListOptions`, `IUseHttpGetOptions`, `IUseHttpMutationOptions`, `shouldRetryApiError`, `toApiRequestError`, `useApiMutation`, `useApiQuery`, `useHttpClient`, `useHttpCrud`, `useHttpCrudMutations`, `useHttpDelete`, `useHttpDownload`, `useHttpGet`, `useHttpGetList`, `useHttpPatch`, `useHttpPost`, `useHttpPut`)
- [http-snackbar](reference.md#http-snackbar) (`@etiennea20/adr-react/http-snackbar`) : messages de réussite et d'échec des écritures HTTP (`HttpSnackbarOutcome`, `HttpSnackbarProvider`, `IHttpSnackbarPosition`, `IHttpSnackbarProviderProps`, `ISnackbarApi`, `SnackbarSeverity`, `useSnackbar`)
- [routing](reference.md#routing) (`@etiennea20/adr-react/routing`) : listes reliées à l'URL avec TanStack Router (`IListSearchOptions`, `IUseListQueryOptions`, `listSearchOptions`, `useListQuery`)
- [list](reference.md#list) (`@etiennea20/adr-react/list`) : listes reliées à l'URL quel que soit le routeur et état d'une liste filtrée (`IListState`, `IUrlAdapter`, `IUrlNavigateOptions`, `IUseListStateOptions`, `IUseUrlListQueryOptions`, `useListState`, `useMemoryUrlAdapter`, `useUrlListQuery`)
- [next](reference.md#next) (`@etiennea20/adr-react/next`) : intégration à Next.js (`useNextUrlAdapter`)
- [keyboard](reference.md#keyboard) (`@etiennea20/adr-react/keyboard`) : raccourcis clavier (`IUseKeyboardShortcutsOptions`, `KeyboardShortcuts`, `useKeyboardShortcuts`)
- [hooks](reference.md#hooks) : hooks génériques (ouverture, délai, stockage, presse-papiers) (`CopyStatus`, `ICopyToClipboard`, `IDisclosure`, `IUseLocalStorageOptions`, `LocalStorageSetter`, `useCopyToClipboard`, `useDebouncedValue`, `useDisclosure`, `useLocalStorage`)
- [crud](reference.md#crud) : état des opérations CRUD sans requête (`CrudId`, `ECrudAction`, `ICrudDetail`, `ICrudDisclosure`, `ICrudList`, `IUseCrudListOptions`, `useCrudDetail`, `useCrudDisclosure`, `useCrudList`)

## Retrouver un élément

- L'inventaire complet est dans [reference.md](reference.md) : une entrée
  `` ### `NomExporté` `` par élément public (signature, paramètres, retour, erreurs, exemple,
  point d'entrée, statut, version d'introduction, fichiers source et test).
- Importer uniquement depuis le « Point d'entrée » indiqué, jamais depuis un chemin interne.
- Les chemins « Source » et « Tests » sont relatifs au package (`packages/adr-react/`
  dans le monorepo adr-package).
- Pour modifier le package : lire d'abord `packages/adr-react/CLAUDE.md` et le
  `CLAUDE.md` racine du monorepo.
