---
skill: adr-react
description: >-
  À utiliser pour développer ou utiliser @etiennea20/adr-react : composants React basés sur MUI
  (thème des conventions d'UI adr, bascule clair / sombre, confirmation et actions de ligne,
  affichage de contenu, champs validés à la sortie, formulaires react-hook-form), hooks,
  raccourcis clavier et
  utilitaires front (interface générique, routing TanStack Router, listes reliées à l'URL avec
  Next.js ou sans routeur, filtres de liste, modèles CRUD, fetch avec Axios et TanStack Query,
  snackbar des requêtes HTTP, erreurs d'API typées). Donne l'inventaire des éléments publics,
  leur signature, leurs props, leur point d'entrée et un exemple d'utilisation.
---

# SKILLS : @etiennea20/adr-react

## Introduction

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

## Table des matières

- [actions](#actions) (`@etiennea20/adr-react/mui) : confirmation et actions de ligne (ConfirmDialog`, `ERowActionKind`, `IConfirmDialogProps`, `IConfirmOptions`, `IRowAction`, `IRowActionsProps`, `ITooltipIconButtonProps`, `IUseConfirm`, `RowActions`, `TooltipIconButton`, `useConfirm`)
- [content-display](#content-display) (`@etiennea20/adr-react/mui) : affichage de contenu (ApiErrorAlert`, `AsyncContent`, `CardGrid`, `CopyableText`, `DescriptionList`, `DownloadButton`, `EmptyState`, `Highlight`, `IApiErrorAlertProps`, `IAsyncContentProps`, `ICardGridProps`, `ICopyableTextProps`, `IDescriptionItem`, `IDescriptionListProps`, `IDownloadButtonProps`, `IEmptyStateProps`, `IHighlightProps`, `ILoadingStateProps`, `IPageHeaderProps`, `IStatusAppearance`, `IStatusChipProps`, `ITitledSectionProps`, `ITruncatedTextProps`, `LoadingState`, `PageHeader`, `StatusChip`, `TitledSection`, `TruncatedText`)
- [data-table](#data-table) (`@etiennea20/adr-react/mui`) : tableau de données (`DataTable`, `DataTableDensity`, `DataTableHighlight`, `IDataTableColumn`, `IDataTableDefinition`, `IDataTableProps`, `IDataTableQuery`, `IDataTableToolbarOptions`)
- [value-display](#value-display) (`@etiennea20/adr-react/mui`) : valeurs formatées (`BooleanText`, `BytesText`, `CurrencyText`, `DateText`, `DateTimeText`, `IBooleanTextProps`, `IBytesTextProps`, `ICurrencyTextProps`, `IDateTextProps`, `IDateTimeTextProps`, `INumberTextProps`, `IPercentTextProps`, `IRelativeTimeTextProps`, `NumberText`, `PercentText`, `RelativeTimeText`)
- [input](#input) (`@etiennea20/adr-react/mui`) : champs contrôlés hors formulaire, validés à la sortie (`INumberFieldProps`, `ISliderFieldProps`, `ITextCommitFieldProps`, `NumberField`, `SliderField`, `TextCommitField`)
- [form-core](#form-core) (`@etiennea20/adr-react/form`) : formulaire, provider, brouillon, soumission, erreurs, boutons, sections (`applyApiErrorToForm`, `createRHFFields`, `IApplyApiErrorOptions`, `IFieldBaseProps`, `IFormFieldState`, `IRHFDraftAlertProps`, `IRHFErrorProps`, `IRHFFieldArrayItem`, `IRHFFieldArrayProps`, `IRHFFieldComponents`, `IRHFFieldDefaults`, `IRHFFormActionsProps`, `IRHFFormContext`, `IRHFFormDraftOptions`, `IRHFFormProps`, `IRHFFormProviderProps`, `IRHFFormSectionProps`, `IRHFPendingDraft`, `IRHFResetButtonProps`, `IRHFSubmitButtonProps`, `IStandardSchema`, `IStandardSchemaIssue`, `RHFDraftAlert`, `RHFError`, `RHFFieldArray`, `RHFFieldSelection`, `RHFForm`, `RHFFormActions`, `RHFFormMode`, `RHFFormProvider`, `RHFFormSection`, `RHFResetButton`, `RHFSubmitButton`, `SERVER_ERROR_KEY`, `standardSchemaResolver`, `useFormField`, `useRHFFieldProps`, `useRHFFormContext`, `useUnsavedChangesWarning`)
- [form-choice](#form-choice) (`@etiennea20/adr-react/form`) : champs de choix (`IFieldOption`, `IRHFAsyncAutocompleteFieldProps`, `IRHFAutocompleteFieldProps`, `IRHFCheckboxFieldProps`, `IRHFCheckboxGroupFieldProps`, `IRHFMultiSelectFieldProps`, `IRHFRadioGroupFieldProps`, `IRHFRangeSliderFieldProps`, `IRHFRatingFieldProps`, `IRHFSelectFieldProps`, `IRHFSliderFieldProps`, `IRHFSwitchFieldProps`, `IRHFTagsFieldProps`, `IRHFToggleButtonFieldProps`, `OptionsLoader`, `RHFAsyncAutocompleteField`, `RHFAutocompleteField`, `RHFCheckboxField`, `RHFCheckboxGroupField`, `RHFMultiSelectField`, `RHFRadioGroupField`, `RHFRangeSliderField`, `RHFRatingField`, `RHFSelectField`, `RHFSliderField`, `RHFSwitchField`, `RHFTagsField`, `RHFToggleButtonField`)
- [form-date](#form-date) (`@etiennea20/adr-react/form-date`) : champs de date et d'heure (`createRHFDateFields`, `DateLocalizationProvider`, `IDateLocalizationProviderProps`, `IDateRange`, `IRHFDateFieldComponents`, `IRHFDatePickerFieldProps`, `IRHFDateRangePickerFieldProps`, `IRHFDateTimePickerFieldProps`, `IRHFTimePickerFieldProps`, `RHFDatePickerField`, `RHFDateRangePickerField`, `RHFDateTimePickerField`, `RHFTimePickerField`)
- [form-file](#form-file) (`@etiennea20/adr-react/form`) : champs de fichier (`IRHFFileDropzoneFieldProps`, `IRHFFileFieldProps`, `IRHFImageFieldProps`, `RHFFileDropzoneField`, `RHFFileField`, `RHFImageField`)
- [form-text](#form-text) (`@etiennea20/adr-react/form`) : champs de texte et de nombres (`IRHFColorFieldProps`, `IRHFCurrencyFieldProps`, `IRHFEmailFieldProps`, `IRHFFormattedTextFieldProps`, `IRHFIbanFieldProps`, `IRHFNumberFieldProps`, `IRHFOtpFieldProps`, `IRHFPasswordFieldProps`, `IRHFPercentFieldProps`, `IRHFPhoneFieldProps`, `IRHFPostalCodeFieldProps`, `IRHFSearchFieldProps`, `IRHFSiretFieldProps`, `IRHFTextAreaFieldProps`, `IRHFTextFieldProps`, `IRHFUrlFieldProps`, `PasswordStrengthLevels`, `RHFColorField`, `RHFCurrencyField`, `RHFEmailField`, `RHFFormattedTextField`, `RHFIbanField`, `RHFNumberField`, `RHFOtpField`, `RHFPasswordField`, `RHFPercentField`, `RHFPhoneField`, `RHFPostalCodeField`, `RHFSearchField`, `RHFSiretField`, `RHFTextAreaField`, `RHFTextField`, `RHFUrlField`)
- [ui](#ui) : interface générique et téléchargement (`downloadBlob`, `IVisuallyHiddenProps`, `VisuallyHidden`)
- [theme](#theme) (`@etiennea20/adr-react/mui`) : thème MUI des conventions d'UI et bascule clair / sombre (`AdrThemeProvider`, `ColorModeToggle`, `createAdrTheme`, `EAdrAccent`, `EColorModeStorage`, `IAdrModeColors`, `IAdrThemeOptions`, `IAdrThemePalette`, `IAdrThemeProviderProps`, `IColorModeState`, `IColorModeToggleProps`, `IUseColorModeOptions`, `useColorMode`)
- [permissions](#permissions) (`@etiennea20/adr-react/permissions`) : masquer les actions interdites (`Can`, `ICanProps`, `IPermissionsContext`, `IPermissionsProviderProps`, `PermissionsProvider`, `useCan`, `usePermissions`)
- [fetch](#fetch) (`@etiennea20/adr-react/fetch`) : erreurs d'API et hooks de requête Axios + TanStack Query (`ApiQueryError`, `createApiHttpClient`, `createApiQueryClient`, `downloadFile`, `HttpMutationUrl`, `HttpProvider`, `httpQueryKey`, `ICrudUpdateVariables`, `IDownloadFileOptions`, `IHttpCrud`, `IHttpCrudMutations`, `IHttpProviderProps`, `installApiErrorInterceptor`, `IUseHttpCrudMutationsOptions`, `IUseHttpCrudOptions`, `IUseHttpGetListOptions`, `IUseHttpGetOptions`, `IUseHttpMutationOptions`, `shouldRetryApiError`, `toApiRequestError`, `useApiMutation`, `useApiQuery`, `useHttpClient`, `useHttpCrud`, `useHttpCrudMutations`, `useHttpDelete`, `useHttpDownload`, `useHttpGet`, `useHttpGetList`, `useHttpPatch`, `useHttpPost`, `useHttpPut`)
- [http-snackbar](#http-snackbar) (`@etiennea20/adr-react/http-snackbar`) : messages de réussite et d'échec des écritures HTTP (`HttpSnackbarOutcome`, `HttpSnackbarProvider`, `IHttpSnackbarPosition`, `IHttpSnackbarProviderProps`, `ISnackbarApi`, `SnackbarSeverity`, `useSnackbar`)
- [routing](#routing) (`@etiennea20/adr-react/routing`) : listes reliées à l'URL avec TanStack Router (`IListSearchOptions`, `IUseListQueryOptions`, `listSearchOptions`, `useListQuery`)
- [list](#list) (`@etiennea20/adr-react/list`) : listes reliées à l'URL quel que soit le routeur et état d'une liste filtrée (`IListState`, `IUrlAdapter`, `IUrlNavigateOptions`, `IUseListStateOptions`, `IUseUrlListQueryOptions`, `useListState`, `useMemoryUrlAdapter`, `useUrlListQuery`)
- [next](#next) (`@etiennea20/adr-react/next`) : intégration à Next.js (`useNextUrlAdapter`)
- [keyboard](#keyboard) (`@etiennea20/adr-react/keyboard`) : raccourcis clavier (`IUseKeyboardShortcutsOptions`, `KeyboardShortcuts`, `useKeyboardShortcuts`)
- [hooks](#hooks) : hooks génériques (ouverture, délai, stockage, presse-papiers) (`CopyStatus`, `ICopyToClipboard`, `IDisclosure`, `IUseLocalStorageOptions`, `LocalStorageSetter`, `useCopyToClipboard`, `useDebouncedValue`, `useDisclosure`, `useLocalStorage`)
- [crud](#crud) : état des opérations CRUD sans requête (`CrudId`, `ECrudAction`, `ICrudDetail`, `ICrudDisclosure`, `ICrudList`, `IUseCrudListOptions`, `useCrudDetail`, `useCrudDisclosure`, `useCrudList`)

## actions

### `ConfirmDialog`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `actions`                                            |
| Point d'entrée | `@etiennea20/adr-react/mui`                          |
| Statut         | stable                                               |
| Depuis         | 0.4.0                                                |
| Source         | `src/actions/confirm-dialog/confirm-dialog.tsx`      |
| Tests          | `src/actions/confirm-dialog/confirm-dialog.test.tsx` |

**Signature**

```ts
function ConfirmDialog(props: IConfirmDialogProps): ReactElement;
```

**Description** : boîte de dialogue qui demande de confirmer une action, souvent irréversible (suppression, envoi, archivage) : question, conséquences, boutons « Annuler » et de confirmation, état de chargement et erreur d'API. Composant contrôlé : l'application gère `open`, `pending` et `error` (par exemple avec une mutation TanStack Query). Pour une confirmation en une ligne qui renvoie une promesse, préférer `useConfirm`. Ne pas l'utiliser pour une action réversible (préférer une annulation après coup) ni pour une saisie (préférer un formulaire dans une `Dialog`).

**Paramètres** : `props`, voir [`IConfirmDialogProps`](#iconfirmdialogprops).

**Retour** : la boîte de dialogue.

**Erreurs** : aucune.

**Exemple**

```tsx
import { ConfirmDialog } from "@etiennea20/adr-react/mui";

<ConfirmDialog
  open={bookToDelete !== null}
  title="Supprimer le livre ?"
  confirmLabel="Supprimer"
  destructive
  pending={remove.isPending}
  error={remove.error}
  onConfirm={() => remove.mutate(bookToDelete.id, { onSuccess: close })}
  onClose={close}
>
  « {bookToDelete?.title} » sera retiré du catalogue.
</ConfirmDialog>;
```

### `IConfirmDialogProps`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `actions`                                            |
| Point d'entrée | `@etiennea20/adr-react/mui`                          |
| Statut         | stable                                               |
| Depuis         | 0.4.0                                                |
| Source         | `src/actions/confirm-dialog/confirm-dialog.tsx`      |
| Tests          | `src/actions/confirm-dialog/confirm-dialog.test.tsx` |

**Signature**

```ts
interface IConfirmDialogProps {
  open: boolean;
  title: string;
  children?: ReactNode;
  confirmLabel?: string | undefined;
  cancelLabel?: string | undefined;
  destructive?: boolean | undefined;
  pending?: boolean | undefined;
  error?: unknown;
  errorTitle?: string | undefined;
  onConfirm: () => void;
  onClose: () => void;
}
```

**Description** : props de `ConfirmDialog`.

**Paramètres** (props)

- `open` : affiche la boîte de dialogue.
- `title` : question posée, aussi nom accessible de la boîte (« Supprimer le livre ? »).
- `children` (optionnel) : conséquences de l'action, sous le titre (« Cette action est définitive. »).
- `confirmLabel` (optionnel) : libellé du bouton de confirmation. Par défaut : « Confirmer ».
- `cancelLabel` (optionnel) : libellé du bouton d'annulation. Par défaut : « Annuler ».
- `destructive` (optionnel) : action destructive (suppression) : bouton de confirmation rouge.
- `pending` (optionnel) : action en cours : bouton de confirmation en chargement, fermeture impossible.
- `error` (optionnel) : erreur de la dernière tentative, affichée par `ApiErrorAlert` ; absente si aucune.
- `errorTitle` (optionnel) : titre de l'alerte d'erreur. Par défaut : celui de l'erreur d'API.
- `onConfirm` : appelée au clic sur le bouton de confirmation.
- `onClose` : appelée à l'annulation (bouton, touche Échap, clic hors de la boîte), sauf en cours d'action.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IConfirmDialogProps } from "@etiennea20/adr-react/mui";

const props: IConfirmDialogProps = {
  open,
  title: "Supprimer le livre ?",
  onConfirm: remove,
  onClose: close,
};
```

### `useConfirm`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `actions`                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                    |
| Statut         | stable                                         |
| Depuis         | 0.4.0                                          |
| Source         | `src/actions/use-confirm/use-confirm.tsx`      |
| Tests          | `src/actions/use-confirm/use-confirm.test.tsx` |

**Signature**

```ts
function useConfirm(): IUseConfirm;
```

**Description** : demande une confirmation par une promesse : `if (await confirm({ … })) …`, sans gérer l'état d'ouverture d'un `ConfirmDialog`. À utiliser pour confirmer une action ponctuelle (suppression depuis une ligne de tableau, départ d'une page modifiée). Avec `action`, la boîte reste ouverte pendant l'appel au serveur et affiche son erreur : la promesse ne se résout à `true` qu'après le succès. Rendre `dialog` une seule fois dans le composant ; un nouvel appel de `confirm` annule la demande en cours (résolue à `false`).

**Retour** : `confirm` et la boîte de dialogue à rendre.

**Erreurs** : aucune.

**Exemple**

```tsx
import { useConfirm } from "@etiennea20/adr-react/mui";

const { confirm, dialog } = useConfirm();
const onDelete = async (book: IBook) => {
  await confirm({
    title: "Supprimer le livre ?",
    message: `« ${book.title} » sera retiré du catalogue.`,
    confirmLabel: "Supprimer",
    destructive: true,
    action: () => books.remove.mutateAsync(book.id),
  });
};
return (
  <>
    {rows}
    {dialog}
  </>
);
```

### `IConfirmOptions`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `actions`                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                    |
| Statut         | stable                                         |
| Depuis         | 0.4.0                                          |
| Source         | `src/actions/use-confirm/use-confirm.tsx`      |
| Tests          | `src/actions/use-confirm/use-confirm.test.tsx` |

**Signature**

```ts
interface IConfirmOptions {
  title: string;
  message?: ReactNode;
  confirmLabel?: string | undefined;
  cancelLabel?: string | undefined;
  destructive?: boolean | undefined;
  errorTitle?: string | undefined;
  action?: (() => unknown) | undefined;
}
```

**Description** : demande de confirmation passée à `confirm` (`useConfirm`).

**Paramètres** (membres)

- `title` : question posée (« Supprimer le livre ? »).
- `message` (optionnel) : conséquences de l'action, sous le titre.
- `confirmLabel` (optionnel) : libellé du bouton de confirmation. Par défaut : « Confirmer ».
- `cancelLabel` (optionnel) : libellé du bouton d'annulation. Par défaut : « Annuler ».
- `destructive` (optionnel) : action destructive : bouton de confirmation rouge.
- `errorTitle` (optionnel) : titre de l'alerte si `action` échoue.
- `action` (optionnel) : action lancée à la confirmation. La boîte reste ouverte pendant son exécution (bouton en chargement) ; en cas d'échec, l'erreur s'affiche et l'utilisateur peut réessayer ou annuler.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IConfirmOptions } from "@etiennea20/adr-react/mui";

const options: IConfirmOptions = { title: "Supprimer le livre ?", destructive: true };
```

### `IUseConfirm`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `actions`                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                    |
| Statut         | stable                                         |
| Depuis         | 0.4.0                                          |
| Source         | `src/actions/use-confirm/use-confirm.tsx`      |
| Tests          | `src/actions/use-confirm/use-confirm.test.tsx` |

**Signature**

```ts
interface IUseConfirm {
  confirm: (options: IConfirmOptions) => Promise<boolean>;
  dialog: ReactElement;
}
```

**Description** : valeur renvoyée par `useConfirm`.

**Paramètres** (membres)

- `confirm` : ouvre la boîte de confirmation.
- `dialog` : boîte de dialogue à rendre une fois dans le composant.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IUseConfirm } from "@etiennea20/adr-react/mui";

const { confirm, dialog }: IUseConfirm = useConfirm();
```

### `RowActions`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `actions`                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                    |
| Statut         | stable                                         |
| Depuis         | 0.4.0                                          |
| Source         | `src/actions/row-actions/row-actions.tsx`      |
| Tests          | `src/actions/row-actions/row-actions.test.tsx` |

**Signature**

```ts
function RowActions(props: IRowActionsProps): ReactElement;
```

**Description** : boutons d'action d'une ligne de liste ou de tableau (voir, modifier, supprimer…) : icônes intégrées, infobulles, et nom accessible qui nomme l'élément (« Supprimer « Dune » »), pour qu'un lecteur d'écran distingue les boutons des différentes lignes. À utiliser dans la dernière colonne d'un tableau ou l'action secondaire d'un élément de liste. Au-delà de trois ou quatre actions, préférer un menu.

**Paramètres** : `props`, voir [`IRowActionsProps`](#irowactionsprops).

**Retour** : le groupe de boutons.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RowActions } from "@etiennea20/adr-react/mui";

<RowActions
  itemName={book.title}
  disabled={books.isPending(book.id)}
  actions={[
    { kind: ERowActionKind.EDIT, label: "Modifier", onClick: () => edit(book) },
    { kind: ERowActionKind.DELETE, label: "Supprimer", onClick: () => void remove(book) },
  ]}
/>;
```

### `IRowActionsProps`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `actions`                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                    |
| Statut         | stable                                         |
| Depuis         | 0.4.0                                          |
| Source         | `src/actions/row-actions/row-actions.tsx`      |
| Tests          | `src/actions/row-actions/row-actions.test.tsx` |

**Signature**

```ts
interface IRowActionsProps {
  itemName: string;
  actions: readonly IRowAction[];
  disabled?: boolean | undefined;
  formatLabel?: ((label: string, itemName: string) => string) | undefined;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `RowActions`.

**Paramètres** (props)

- `itemName` : nom de l'élément de la ligne (« Dune »), repris dans le nom accessible de chaque bouton.
- `actions` : actions, dans l'ordre d'affichage.
- `disabled` (optionnel) : désactive toutes les actions (élément en cours de modification : `isPending(id)`).
- `formatLabel` (optionnel) : nom accessible d'un bouton. Par défaut : « Modifier « Dune » ».
- `sx` (optionnel) : styles supplémentaires du groupe.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRowActionsProps } from "@etiennea20/adr-react/mui";

const props: IRowActionsProps = { itemName: book.title, actions: [] };
```

### `IRowAction`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `actions`                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                    |
| Statut         | stable                                         |
| Depuis         | 0.4.0                                          |
| Source         | `src/actions/row-actions/row-actions.tsx`      |
| Tests          | `src/actions/row-actions/row-actions.test.tsx` |

**Signature**

```ts
interface IRowAction {
  label: string;
  onClick: () => void;
  kind?: ERowActionKind | undefined;
  icon?: ReactNode;
  disabled?: boolean | undefined;
  hidden?: boolean | undefined;
}
```

**Description** : action d'une ligne, affichée par `RowActions`.

**Paramètres** (membres)

- `label` : nom de l'action (« Modifier »), affiché en infobulle et repris dans le nom accessible.
- `onClick` : appelée au clic.
- `kind` (optionnel) : action courante : icône intégrée, et rouge pour une suppression.
- `icon` (optionnel) : icône personnalisée, prioritaire sur celle de `kind`. Sans icône, le bouton affiche `label`.
- `disabled` (optionnel) : bouton désactivé (droit manquant, élément verrouillé).
- `hidden` (optionnel) : action masquée (préférer `disabled` si l'utilisateur doit savoir qu'elle existe).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IRowAction } from "@etiennea20/adr-react/mui";

const action: IRowAction = { kind: ERowActionKind.DELETE, label: "Supprimer", onClick: remove };
```

### `ERowActionKind`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `actions`                                             |
| Point d'entrée | `@etiennea20/adr-react/mui`                           |
| Statut         | stable                                                |
| Depuis         | 0.4.0                                                 |
| Source         | `src/actions/row-action-kind/row-action-kind.ts`      |
| Tests          | `src/actions/row-action-kind/row-action-kind.test.ts` |

**Signature**

```ts
const ERowActionKind = {
  VIEW: "view",
  EDIT: "edit",
  DUPLICATE: "duplicate",
  DELETE: "delete",
} as const;
type ERowActionKind = (typeof ERowActionKind)[keyof typeof ERowActionKind];
```

**Description** : action courante d'une ligne (`IRowAction`) : elle choisit l'icône intégrée du bouton (œil, crayon, copie, corbeille), et la couleur rouge pour `DELETE`.

**Exemple**

```tsx
import { ERowActionKind } from "@etiennea20/adr-react/mui";

const action: IRowAction = { kind: ERowActionKind.EDIT, label: "Modifier", onClick: edit };
```

### `TooltipIconButton`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `actions`                                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                                    |
| Statut         | stable                                                         |
| Depuis         | 0.7.0                                                          |
| Source         | `src/actions/tooltip-icon-button/tooltip-icon-button.tsx`      |
| Tests          | `src/actions/tooltip-icon-button/tooltip-icon-button.test.tsx` |

**Signature**

```ts
function TooltipIconButton(props: ITooltipIconButtonProps): ReactElement;
```

**Description** : bouton icône avec infobulle et nom accessible, qui garde son infobulle quand il est désactivé, et peut servir de bouton bascule (`aria-pressed`, couleur principale quand il est enfoncé). À utiliser pour toute action représentée par une icône seule (barre d'outils, en-tête de panneau, ligne de liste ; `RowActions` s'en sert). L'infobulle entoure un `<span>` (MUI n'attache pas d'infobulle à un bouton désactivé) avec `describeChild`, pour que le nom vienne du bouton lui-même. Type `button` par défaut (n'envoie pas de formulaire).

**Paramètres** : `props`, voir [`ITooltipIconButtonProps`](#itooltipiconbuttonprops).

**Retour** : le bouton et son infobulle.

**Erreurs** : aucune.

**Exemple**

```tsx
import { TooltipIconButton } from "@etiennea20/adr-react/mui";

<TooltipIconButton label="Aimantation" icon={<MagnetIcon />} pressed={snap} onClick={toggleSnap} />;
```

### `ITooltipIconButtonProps`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `actions`                                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                                    |
| Statut         | stable                                                         |
| Depuis         | 0.7.0                                                          |
| Source         | `src/actions/tooltip-icon-button/tooltip-icon-button.tsx`      |
| Tests          | `src/actions/tooltip-icon-button/tooltip-icon-button.test.tsx` |

**Signature**

```ts
interface ITooltipIconButtonProps {
  label: string;
  icon: ReactNode;
  onClick?: ((event: MouseEvent<HTMLButtonElement>) => void) | undefined;
  tooltip?: ReactNode;
  disabled?: boolean | undefined;
  pressed?: boolean | undefined;
  color?: IconButtonProps["color"];
  size?: "small" | "medium" | "large" | undefined;
  placement?: TooltipProps["placement"] | undefined;
  type?: "button" | "submit" | "reset" | undefined;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `TooltipIconButton`.

**Paramètres** (props)

- `label` : nom accessible du bouton, et texte de l'infobulle sauf `tooltip`.
- `icon` : icône décorative (`aria-hidden` conseillé).
- `onClick` (optionnel) : action du bouton.
- `tooltip` (optionnel) : infobulle différente du nom (nom « Supprimer « Dune » », infobulle « Supprimer »).
- `disabled` (optionnel) : bouton désactivé, l'infobulle reste au survol.
- `pressed` (optionnel) : état d'un bouton bascule (`aria-pressed`) ; absent pour une simple action.
- `color` (optionnel) : couleur MUI, `default` par défaut (`error` pour une suppression).
- `size` (optionnel) : taille, `small` par défaut.
- `placement` (optionnel) : position de l'infobulle.
- `type` (optionnel) : type du bouton natif, `button` par défaut.
- `sx` (optionnel) : styles MUI du bouton.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ITooltipIconButtonProps } from "@etiennea20/adr-react/mui";

const props: ITooltipIconButtonProps = {
  label: "Supprimer",
  icon: <DeleteIcon />,
  onClick: remove,
};
```

## content-display

Point d'entrée `@etiennea20/adr-react/mui` : affichage de contenu basé sur MUI.

### `ApiErrorAlert`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `content-display`                                              |
| Point d'entrée | `@etiennea20/adr-react/mui`                                    |
| Statut         | stable                                                         |
| Depuis         | 0.3.0                                                          |
| Source         | `src/content-display/api-error-alert/api-error-alert.tsx`      |
| Tests          | `src/content-display/api-error-alert/api-error-alert.test.tsx` |

**Signature**

```ts
function ApiErrorAlert(props: IApiErrorAlertProps): ReactElement;
```

**Description** : affiche une erreur d'API (format RFC 9457 d'`@etiennea20/adr-misc/contract`) dans une alerte MUI : titre, détail, problèmes par champ et référence copiable (`requestId`) à transmettre au support. À utiliser pour l'échec d'un chargement ou d'une action hors formulaire (les erreurs d'un formulaire vont sur ses champs, voir `applyApiErrorToForm`). Une erreur qui n'est pas une `ApiRequestError` (réseau coupé, bug) reçoit un message générique : son message technique n'est jamais montré à l'utilisateur. L'alerte a le rôle `alert` : elle est annoncée dès son apparition.

**Paramètres** : `props`, voir [`IApiErrorAlertProps`](#iapierroralertprops).

**Retour** : L'alerte d'erreur.

**Erreurs** : aucune.

**Exemple**

```tsx
import { ApiErrorAlert } from "@etiennea20/adr-react/mui";

const { error, refetch } = useQuery(booksQuery);
if (error) return <ApiErrorAlert error={error} onRetry={() => void refetch()} />;
```

### `IApiErrorAlertProps`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `content-display`                                              |
| Point d'entrée | `@etiennea20/adr-react/mui`                                    |
| Statut         | stable                                                         |
| Depuis         | 0.3.0                                                          |
| Source         | `src/content-display/api-error-alert/api-error-alert.tsx`      |
| Tests          | `src/content-display/api-error-alert/api-error-alert.test.tsx` |

**Signature**

```ts
interface IApiErrorAlertProps {
  error: unknown;
  title?: string | undefined;
  onRetry?: (() => void) | undefined;
  retryLabel?: string | undefined;
  showIssues?: boolean | undefined;
}
```

**Description** : props de `ApiErrorAlert`.

**Paramètres** (props)

- `error` : erreur à afficher : une `ApiRequestError` est détaillée, toute autre valeur est générique.
- `title` (optionnel) : titre affiché à la place de celui de l'erreur (« Impossible de charger les livres »).
- `onRetry` (optionnel) : affiche un bouton « Réessayer » qui appelle cette fonction.
- `retryLabel` (optionnel) : libellé du bouton de nouvel essai. Par défaut : « Réessayer ».
- `showIssues` (optionnel) : affiche la liste des problèmes par champ (`errors[]`). Par défaut `true`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IApiErrorAlertProps } from "@etiennea20/adr-react/mui";

const props: IApiErrorAlertProps = { error, onRetry: () => void refetch() };
```

### `CopyableText`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `content-display`                                          |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/content-display/copyable-text/copyable-text.tsx`      |
| Tests          | `src/content-display/copyable-text/copyable-text.test.tsx` |

**Signature**

```ts
function CopyableText(props: ICopyableTextProps): ReactElement;
```

**Description** : affiche un texte suivi d'un bouton qui le copie dans le presse-papiers, avec une confirmation visible et annoncée aux lecteurs d'écran. À utiliser pour un identifiant à transmettre (référence d'erreur, numéro de dossier, clé d'API). Si le presse-papiers est indisponible (contexte non sécurisé, refus du navigateur), le bouton l'indique au lieu d'échouer silencieusement.

**Paramètres** : `props`, voir [`ICopyableTextProps`](#icopyabletextprops).

**Retour** : le texte et son bouton de copie.

**Erreurs** : aucune.

**Exemple**

```tsx
import { CopyableText } from "@etiennea20/adr-react/mui";

<CopyableText text={error.requestId} label="Copier la référence" />;
```

### `ICopyableTextProps`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `content-display`                                          |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/content-display/copyable-text/copyable-text.tsx`      |
| Tests          | `src/content-display/copyable-text/copyable-text.test.tsx` |

**Signature**

```ts
interface ICopyableTextProps {
  text: string;
  children?: ReactNode;
  label?: string | undefined;
  copiedLabel?: string | undefined;
  monospace?: boolean | undefined;
  onCopy?: ((text: string) => void) | undefined;
}
```

**Description** : props de `CopyableText`.

**Paramètres** (props)

- `text` : texte copié dans le presse-papiers (et affiché si `children` est absent).
- `children` (optionnel) : contenu affiché à la place de `text` (texte formaté, lien…).
- `label` (optionnel) : nom accessible du bouton de copie. Par défaut : « Copier ».
- `copiedLabel` (optionnel) : message affiché après une copie réussie. Par défaut : « Copié ».
- `monospace` (optionnel) : affiche le texte en police à chasse fixe (identifiant, code). Par défaut `true`.
- `onCopy` (optionnel) : appelé après une copie réussie, avec le texte copié.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ICopyableTextProps } from "@etiennea20/adr-react/mui";

const props: ICopyableTextProps = { text: "req-42", label: "Copier la référence" };
```

### `AsyncContent`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `content-display`                                          |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/content-display/async-content/async-content.tsx`      |
| Tests          | `src/content-display/async-content/async-content.test.tsx` |

**Signature**

```ts
function AsyncContent(props: IAsyncContentProps): ReactElement;
```

**Description** : enchaîne les états d'un contenu chargé : squelette pendant le premier chargement, alerte d'erreur (format d'erreur d'API, référence copiable, nouvel essai), état vide, puis contenu. À utiliser autour de toute donnée asynchrone (TanStack Query ou autre) pour ne pas réécrire les mêmes conditions dans chaque page. L'erreur l'emporte sur le chargement.

**Paramètres** : `props`, voir [`IAsyncContentProps`](#iasynccontentprops).

**Retour** : L'état courant.

**Erreurs** : aucune.

**Exemple**

```tsx
import { AsyncContent } from "@etiennea20/adr-react/mui";

const { data, isPending, error, refetch } = useQuery(booksQuery);
<AsyncContent
  loading={isPending}
  error={error}
  empty={data?.items.length === 0}
  onRetry={() => void refetch()}
>
  <BookList books={data?.items ?? []} />
</AsyncContent>;
```

### `IAsyncContentProps`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `content-display`                                          |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/content-display/async-content/async-content.tsx`      |
| Tests          | `src/content-display/async-content/async-content.test.tsx` |

**Signature**

```ts
interface IAsyncContentProps {
  loading: boolean;
  error: unknown;
  empty?: boolean | undefined;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  emptyAction?: ReactNode;
  errorTitle?: string | undefined;
  onRetry?: (() => void) | undefined;
  loadingVariant?: ILoadingStateProps["variant"];
  children: ReactNode;
}
```

**Description** : props de `AsyncContent`.

**Paramètres** (props)

- `loading` : premier chargement en cours (`isPending` de TanStack Query).
- `error` : erreur du chargement (`error` de TanStack Query), `null` sans erreur.
- `empty` (optionnel) : contenu chargé est vide : affiche l'état vide. Par défaut `false`.
- `emptyTitle` (optionnel) : titre de l'état vide. Par défaut : « Aucun élément ».
- `emptyDescription` (optionnel) : explication de l'état vide.
- `emptyAction` (optionnel) : action de l'état vide (bouton de création).
- `errorTitle` (optionnel) : titre de l'alerte d'erreur (« Impossible de charger les livres »).
- `onRetry` (optionnel) : nouvel essai proposé dans l'alerte d'erreur (`refetch`).
- `loadingVariant` (optionnel) : forme du squelette de chargement. Par défaut : `list`.
- `children` : contenu affiché une fois chargé.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IAsyncContentProps } from "@etiennea20/adr-react/mui";

const props: IAsyncContentProps = { loading: true, error: null, children: null };
```

### `CardGrid`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `content-display`                                  |
| Point d'entrée | `@etiennea20/adr-react/mui`                        |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/content-display/card-grid/card-grid.tsx`      |
| Tests          | `src/content-display/card-grid/card-grid.test.tsx` |

**Signature**

```ts
function CardGrid(props: ICardGridProps): ReactElement;
```

**Description** : grille responsive de cartes, en liste sémantique (`<ul>` / `<li>`) : autant de colonnes que la largeur le permet (`repeat(auto-fit, minmax(16rem, 1fr))`), une seule sur mobile, sans media query. À utiliser pour une vue en cartes (catalogue, tableau de bord). Pour comparer des valeurs ligne à ligne : `DataTable`.

**Paramètres** : `props`, voir [`ICardGridProps`](#icardgridprops).

**Retour** : la grille.

**Erreurs** : aucune.

**Exemple**

```tsx
import { CardGrid } from "@etiennea20/adr-react/mui";

<CardGrid label="Livres">
  {books.map((book) => (
    <BookCard key={book.id} book={book} />
  ))}
</CardGrid>;
```

### `ICardGridProps`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `content-display`                                  |
| Point d'entrée | `@etiennea20/adr-react/mui`                        |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/content-display/card-grid/card-grid.tsx`      |
| Tests          | `src/content-display/card-grid/card-grid.test.tsx` |

**Signature**

```ts
interface ICardGridProps {
  children: ReactNode;
  minWidth?: string | undefined;
  label?: string | undefined;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `CardGrid`.

**Paramètres** (props)

- `children` : cartes (une liste : chaque enfant devient un élément `<li>`).
- `minWidth` (optionnel) : largeur minimale d'une carte avant de passer à la ligne. Par défaut : `16rem`.
- `label` (optionnel) : nom accessible de la liste (« Livres disponibles »).
- `sx` (optionnel) : styles MUI de la grille.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ICardGridProps } from "@etiennea20/adr-react/mui";

const props: ICardGridProps = { minWidth: "18rem", children: null };
```

### `DescriptionList`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `content-display`                                                |
| Point d'entrée | `@etiennea20/adr-react/mui`                                      |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/content-display/description-list/description-list.tsx`      |
| Tests          | `src/content-display/description-list/description-list.test.tsx` |

**Signature**

```ts
function DescriptionList(props: IDescriptionListProps): ReactElement;
```

**Description** : affiche les propriétés d'un élément (fiche de détail) en liste de description sémantique (`<dl>`, `<dt>`, `<dd>`) : libellé discret au-dessus de sa valeur, grille responsive, « — » pour une valeur absente. À utiliser pour la page de détail d'une ressource (livre, adhérent, prêt). Les valeurs se composent avec `DateText`, `StatusChip`, `CopyableText`….

**Paramètres** : `props`, voir [`IDescriptionListProps`](#idescriptionlistprops).

**Retour** : la liste de description.

**Erreurs** : aucune.

**Exemple**

```tsx
import { DateText, DescriptionList } from "@etiennea20/adr-react/mui";

<DescriptionList
  columns={2}
  items={[
    { label: "Titre", value: book.title },
    { label: "Parution", value: <DateText value={book.publishedAt} /> },
  ]}
/>;
```

### `IDescriptionItem`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `content-display`                                                |
| Point d'entrée | `@etiennea20/adr-react/mui`                                      |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/content-display/description-list/description-list.tsx`      |
| Tests          | `src/content-display/description-list/description-list.test.tsx` |

**Signature**

```ts
interface IDescriptionItem {
  label: ReactNode;
  value: ReactNode;
  fullWidth?: boolean | undefined;
}
```

**Description** : une ligne de `DescriptionList`.

**Paramètres** (membres)

- `label` : libellé (terme décrit).
- `value` : valeur ; `null`, `undefined` ou `""` affichent « — ».
- `fullWidth` (optionnel) : occupe toute la largeur de la grille (texte long).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IDescriptionItem } from "@etiennea20/adr-react/mui";

const item: IDescriptionItem = { label: "Auteur", value: "Victor Hugo" };
```

### `IDescriptionListProps`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `content-display`                                                |
| Point d'entrée | `@etiennea20/adr-react/mui`                                      |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/content-display/description-list/description-list.tsx`      |
| Tests          | `src/content-display/description-list/description-list.test.tsx` |

**Signature**

```ts
interface IDescriptionListProps {
  items: readonly IDescriptionItem[];
  columns?: 1 | 2 | 3 | undefined;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `DescriptionList`.

**Paramètres** (props)

- `items` : lignes libellé / valeur, dans l'ordre d'affichage.
- `columns` (optionnel) : nombre de colonnes sur grand écran (une seule sur mobile). Par défaut 1.
- `sx` (optionnel) : styles MUI de la liste.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IDescriptionListProps } from "@etiennea20/adr-react/mui";

const props: IDescriptionListProps = { items: [{ label: "Titre", value: "Dune" }], columns: 2 };
```

### `EmptyState`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `content-display`                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                            |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/content-display/empty-state/empty-state.tsx`      |
| Tests          | `src/content-display/empty-state/empty-state.test.tsx` |

**Signature**

```ts
function EmptyState(props: IEmptyStateProps): ReactElement;
```

**Description** : état vide d'une liste, d'une recherche ou d'une page : message, explication et action proposée, centrés dans un bloc à bordure discrète. À utiliser quand une liste n'a aucun élément, en distinguant « aucune donnée » (proposer de créer) de « aucun résultat » (proposer d'élargir la recherche).

**Paramètres** : `props`, voir [`IEmptyStateProps`](#iemptystateprops).

**Retour** : le bloc d'état vide.

**Erreurs** : aucune.

**Exemple**

```tsx
import { EmptyState } from "@etiennea20/adr-react/mui";

<EmptyState
  title="Aucun résultat"
  description="Essayez un autre mot-clé."
  action={<Button onClick={reset}>Effacer la recherche</Button>}
/>;
```

### `IEmptyStateProps`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `content-display`                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                            |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/content-display/empty-state/empty-state.tsx`      |
| Tests          | `src/content-display/empty-state/empty-state.test.tsx` |

**Signature**

```ts
interface IEmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `EmptyState`.

**Paramètres** (props)

- `title` : message principal (« Aucun livre »).
- `description` (optionnel) : explication ou piste (« Modifiez les filtres ou ajoutez un livre. »).
- `icon` (optionnel) : illustration ou icône décorative, au-dessus du titre (masquée aux lecteurs d'écran).
- `action` (optionnel) : action proposée (bouton « Ajouter un livre », lien « Effacer les filtres »).
- `sx` (optionnel) : styles MUI du bloc.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IEmptyStateProps } from "@etiennea20/adr-react/mui";

const props: IEmptyStateProps = {
  title: "Aucun livre",
  description: "Ajoutez votre premier livre.",
};
```

### `Highlight`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `content-display`                                  |
| Point d'entrée | `@etiennea20/adr-react/mui`                        |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/content-display/highlight/highlight.tsx`      |
| Tests          | `src/content-display/highlight/highlight.test.tsx` |

**Signature**

```ts
function Highlight(props: IHighlightProps): ReactElement;
```

**Description** : affiche un texte en surlignant les mots d'une recherche (`<mark>`, fond teinté de l'accent), sans tenir compte de la casse ni des accents (« mise » trouve « Misérables »). À utiliser dans les résultats d'une recherche (`q` du contrat de liste) pour montrer pourquoi un élément correspond.

**Paramètres** : `props`, voir [`IHighlightProps`](#ihighlightprops).

**Retour** : le texte, passages trouvés surlignés.

**Erreurs** : aucune.

**Exemple**

```tsx
import { Highlight } from "@etiennea20/adr-react/mui";

<Highlight text={book.title} query={search.q ?? ""} />;
```

### `IHighlightProps`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `content-display`                                  |
| Point d'entrée | `@etiennea20/adr-react/mui`                        |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/content-display/highlight/highlight.tsx`      |
| Tests          | `src/content-display/highlight/highlight.test.tsx` |

**Signature**

```ts
interface IHighlightProps {
  text: string;
  query: string;
}
```

**Description** : props de `Highlight`.

**Paramètres** (props)

- `text` : texte à afficher.
- `query` : recherche dont les mots sont surlignés (sans tenir compte de la casse ni des accents).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IHighlightProps } from "@etiennea20/adr-react/mui";

const props: IHighlightProps = { text: "Les Misérables", query: "mise" };
```

### `LoadingState`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `content-display`                                          |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/content-display/loading-state/loading-state.tsx`      |
| Tests          | `src/content-display/loading-state/loading-state.test.tsx` |

**Signature**

```ts
function LoadingState(props: ILoadingStateProps): ReactElement;
```

**Description** : squelette de chargement à la forme du contenu attendu (liste, tableau, cartes, texte), annoncé une fois aux lecteurs d'écran (rôle `status`) ; les formes elles-mêmes sont masquées. À utiliser pendant le premier chargement d'une donnée. Pour un rechargement (contenu déjà affiché), préférer un indicateur discret qui ne remplace pas le contenu.

**Paramètres** : `props`, voir [`ILoadingStateProps`](#iloadingstateprops).

**Retour** : le squelette.

**Erreurs** : aucune.

**Exemple**

```tsx
import { LoadingState } from "@etiennea20/adr-react/mui";

if (isPending) return <LoadingState variant="cards" rows={6} />;
```

### `ILoadingStateProps`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `content-display`                                          |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/content-display/loading-state/loading-state.tsx`      |
| Tests          | `src/content-display/loading-state/loading-state.test.tsx` |

**Signature**

```ts
interface ILoadingStateProps {
  variant?: "list" | "table" | "cards" | "text" | undefined;
  rows?: number | undefined;
  label?: string | undefined;
}
```

**Description** : props de `LoadingState`.

**Paramètres** (props)

- `variant` (optionnel) : forme du contenu attendu, pour éviter un saut de mise en page. Par défaut : `list`.
- `rows` (optionnel) : nombre de lignes (ou de cartes) simulées. Par défaut 3.
- `label` (optionnel) : texte annoncé aux lecteurs d'écran. Par défaut : « Chargement… ».

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ILoadingStateProps } from "@etiennea20/adr-react/mui";

const props: ILoadingStateProps = { variant: "table", rows: 5 };
```

### `PageHeader`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `content-display`                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                            |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/content-display/page-header/page-header.tsx`      |
| Tests          | `src/content-display/page-header/page-header.test.tsx` |

**Signature**

```ts
function PageHeader(props: IPageHeaderProps): ReactElement;
```

**Description** : en-tête de page : surtitre, titre, description et actions, avec les actions sous le titre sur mobile et à droite sur grand écran. À utiliser en haut de chaque page d'application (liste, fiche, formulaire), une seule fois par page pour garder un seul `h1`.

**Paramètres** : `props`, voir [`IPageHeaderProps`](#ipageheaderprops).

**Retour** : L'en-tête.

**Erreurs** : aucune.

**Exemple**

```tsx
import { PageHeader } from "@etiennea20/adr-react/mui";

<PageHeader
  overline="Catalogue"
  title="Livres"
  description="1 240 titres"
  actions={<Button variant="contained">Ajouter un livre</Button>}
/>;
```

### `IPageHeaderProps`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `content-display`                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                            |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/content-display/page-header/page-header.tsx`      |
| Tests          | `src/content-display/page-header/page-header.test.tsx` |

**Signature**

```ts
interface IPageHeaderProps {
  title: ReactNode;
  overline?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  component?: "h1" | "h2" | undefined;
}
```

**Description** : props de `PageHeader`.

**Paramètres** (props)

- `title` : titre de la page (niveau `h1`).
- `overline` (optionnel) : surtitre (section, fil d'Ariane court), en petites capitales couleur d'accent.
- `description` (optionnel) : description sous le titre.
- `actions` (optionnel) : actions de la page (bouton principal à droite).
- `component` (optionnel) : niveau de titre. Par défaut : `h1`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IPageHeaderProps } from "@etiennea20/adr-react/mui";

const props: IPageHeaderProps = { title: "Livres", overline: "Catalogue" };
```

### `StatusChip`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `content-display`                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                            |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/content-display/status-chip/status-chip.tsx`      |
| Tests          | `src/content-display/status-chip/status-chip.test.tsx` |

**Signature**

```ts
function StatusChip<TStatus extends string>(props: IStatusChipProps<TStatus>): ReactElement;
```

**Description** : pastille d'état (statut d'un livre, d'un prêt) : libellé lisible et couleur cohérente partout à partir d'une seule table `statuses`, typée par les valeurs possibles. À utiliser dans un tableau, une fiche ou une carte pour un état énuméré (souvent un `enum` du contrat de liste). La couleur complète le libellé, elle ne le remplace jamais.

**Paramètres**

- `TStatus` (générique) : valeurs possibles de l'état.
- `props` : voir [`IStatusChipProps`](#istatuschipprops).

**Retour** : la pastille, ou « — » sans état.

**Erreurs** : aucune.

**Exemple**

```tsx
import { StatusChip } from "@etiennea20/adr-react/mui";

const BOOK_STATUSES = {
  available: { label: "Disponible", color: "success" },
  loaned: { label: "Emprunté", color: "warning" },
} as const;
<StatusChip status={book.status} statuses={BOOK_STATUSES} />;
```

### `IStatusAppearance`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `content-display`                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                            |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/content-display/status-chip/status-chip.tsx`      |
| Tests          | `src/content-display/status-chip/status-chip.test.tsx` |

**Signature**

```ts
interface IStatusAppearance {
  label: string;
  color?: ChipProps["color"];
}
```

**Description** : présentation d'un état dans `StatusChip`.

**Paramètres** (membres)

- `label` : libellé affiché (toujours présent : la couleur seule ne suffit pas).
- `color` (optionnel) : couleur MUI de la pastille. Par défaut : `default` (neutre).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IStatusAppearance } from "@etiennea20/adr-react/mui";

const loaned: IStatusAppearance = { label: "Emprunté", color: "warning" };
```

### `IStatusChipProps`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `content-display`                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                            |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/content-display/status-chip/status-chip.tsx`      |
| Tests          | `src/content-display/status-chip/status-chip.test.tsx` |

**Signature**

```ts
interface IStatusChipProps<TStatus extends string> {
  status: TStatus | null | undefined;
  statuses: Readonly<Record<TStatus, IStatusAppearance>>;
  variant?: ChipProps["variant"];
  size?: ChipProps["size"];
}
```

**Description** : props de `StatusChip`.

**Paramètres** (props)

- `status` : état à afficher ; un état absent de `statuses` est affiché tel quel, en neutre.
- `statuses` : libellé et couleur de chaque état.
- `variant` (optionnel) : variante de la pastille. Par défaut : `outlined` (plein pour un état qui demande une action).
- `size` (optionnel) : taille de la pastille. Par défaut : `small`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IStatusChipProps } from "@etiennea20/adr-react/mui";

const props: IStatusChipProps<"available" | "loaned"> = {
  status: "loaned",
  statuses: BOOK_STATUSES,
};
```

### `TruncatedText`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `content-display`                                            |
| Point d'entrée | `@etiennea20/adr-react/mui`                                  |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/content-display/truncated-text/truncated-text.tsx`      |
| Tests          | `src/content-display/truncated-text/truncated-text.test.tsx` |

**Signature**

```ts
function TruncatedText(props: ITruncatedTextProps): ReactElement;
```

**Description** : texte coupé par des points de suspension après un nombre de lignes, le texte complet restant lisible en info-bulle (au survol et au focus clavier) et pour les lecteurs d'écran. À utiliser dans une cellule de tableau ou une carte de taille fixe (titre long, résumé). Pas pour une information indispensable qu'il faudrait lire en entier.

**Paramètres** : `props`, voir [`ITruncatedTextProps`](#itruncatedtextprops).

**Retour** : le texte coupé.

**Erreurs** : aucune.

**Exemple**

```tsx
import { TruncatedText } from "@etiennea20/adr-react/mui";

<TruncatedText text={book.summary} lines={2} />;
```

### `ITruncatedTextProps`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `content-display`                                            |
| Point d'entrée | `@etiennea20/adr-react/mui`                                  |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/content-display/truncated-text/truncated-text.tsx`      |
| Tests          | `src/content-display/truncated-text/truncated-text.test.tsx` |

**Signature**

```ts
interface ITruncatedTextProps {
  text: string;
  lines?: number | undefined;
}
```

**Description** : props de `TruncatedText`.

**Paramètres** (props)

- `text` : texte complet.
- `lines` (optionnel) : nombre de lignes affichées avant les points de suspension. Par défaut 1.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ITruncatedTextProps } from "@etiennea20/adr-react/mui";

const props: ITruncatedTextProps = { text: book.summary, lines: 2 };
```

### `DownloadButton`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `content-display`                                              |
| Point d'entrée | `@etiennea20/adr-react/mui`                                    |
| Statut         | stable                                                         |
| Depuis         | 0.3.0                                                          |
| Source         | `src/content-display/download-button/download-button.tsx`      |
| Tests          | `src/content-display/download-button/download-button.test.tsx` |

**Signature**

```ts
function DownloadButton(props: IDownloadButtonProps): ReactElement;
```

**Description** : bouton de téléchargement d'un export : indicateur de chargement et désactivation pendant la requête, puis, en cas d'échec, alerte sous le bouton (format d'erreur d'API, référence copiable), avec un message dédié quand l'export dépasse la limite de lignes du back. À utiliser avec `downloadFile` pour exporter une liste avec les filtres courants.

**Paramètres** : `props`, voir [`IDownloadButtonProps`](#idownloadbuttonprops).

**Retour** : le bouton et l'alerte éventuelle.

**Erreurs** : aucune.

**Exemple**

```tsx
import { DownloadButton } from "@etiennea20/adr-react/mui";

<DownloadButton
  onDownload={() => downloadFile(() => api.get("/books/export", { params, responseType: "blob" }))}
>
  Exporter en CSV
</DownloadButton>;
```

### `IDownloadButtonProps`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `content-display`                                              |
| Point d'entrée | `@etiennea20/adr-react/mui`                                    |
| Statut         | stable                                                         |
| Depuis         | 0.3.0                                                          |
| Source         | `src/content-display/download-button/download-button.tsx`      |
| Tests          | `src/content-display/download-button/download-button.test.tsx` |

**Signature**

```ts
interface IDownloadButtonProps extends Omit<ButtonProps, "onClick"> {
  onDownload: () => Promise<unknown>;
  children?: ButtonProps["children"];
  limitHint?: string | undefined;
}
```

**Description** : props de `DownloadButton` : celles du `Button` de MUI, sauf `onClick`.

**Paramètres** (props)

- `onDownload` : lance le téléchargement (souvent `downloadFile` de `/fetch`) ; une promesse rejetée est affichée.
- `children` (optionnel) : libellé. Par défaut : « Exporter ».
- `limitHint` (optionnel) : conseil affiché quand l'export dépasse la limite de lignes (`EXPORT_LIMIT_EXCEEDED`). Par défaut : « Affinez les filtres pour exporter moins de lignes. ».
- et toutes les props du `Button` de MUI, sauf `onClick`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IDownloadButtonProps } from "@etiennea20/adr-react/mui";

const props: IDownloadButtonProps = { onDownload: exportBooks, children: "Exporter en CSV" };
```

### `TitledSection`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `content-display`                                            |
| Point d'entrée | `@etiennea20/adr-react/mui`                                  |
| Statut         | stable                                                       |
| Depuis         | 0.7.0                                                        |
| Source         | `src/content-display/titled-section/titled-section.tsx`      |
| Tests          | `src/content-display/titled-section/titled-section.test.tsx` |

**Signature**

```ts
function TitledSection(props: ITitledSectionProps): ReactElement;
```

**Description** : zone de l'interface nommée par son titre : une `<section>` reliée à son titre (`aria-labelledby`), donc un repère de navigation pour les lecteurs d'écran, avec description et actions facultatives, en carte bordée (`outlined`) ou sans cadre (`plain`). Niveau du titre réglable (`h2` par défaut, sous le `h1` de `PageHeader`). À utiliser pour découper un écran en zones (panneau d'inspecteur, bloc d'une fiche, encart de tableau de bord), avec parcimonie. Pour grouper des **champs** d'un formulaire : `RHFFormSection` (`<fieldset>`, titre annoncé en entrant dans un champ) ; une `TitledSection` peut contenir un formulaire et ses `RHFFormSection`.

**Paramètres** : `props`, voir [`ITitledSectionProps`](#ititledsectionprops).

**Retour** : la section.

**Erreurs** : aucune.

**Exemple**

```tsx
import { TitledSection } from "@etiennea20/adr-react/mui";

<TitledSection title="Emprunts en cours" actions={<Button>Tout rendre</Button>}>
  <LoanList />
</TitledSection>;
```

### `ITitledSectionProps`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `content-display`                                            |
| Point d'entrée | `@etiennea20/adr-react/mui`                                  |
| Statut         | stable                                                       |
| Depuis         | 0.7.0                                                        |
| Source         | `src/content-display/titled-section/titled-section.tsx`      |
| Tests          | `src/content-display/titled-section/titled-section.test.tsx` |

**Signature**

```ts
interface ITitledSectionProps {
  title: ReactNode;
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
  description?: ReactNode;
  actions?: ReactNode;
  variant?: "outlined" | "plain" | undefined;
  size?: "small" | "medium" | undefined;
  children?: ReactNode;
  id?: string | undefined;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `TitledSection`.

**Paramètres** (props)

- `title` : titre de la section, aussi nom accessible de la région.
- `headingLevel` (optionnel) : niveau du titre (`h2` à `h6`), 2 par défaut.
- `description` (optionnel) : texte d'explication sous le titre.
- `actions` (optionnel) : actions à droite du titre.
- `variant` (optionnel) : `outlined` (carte bordée, par défaut) ou `plain` (sans cadre ni marge intérieure).
- `size` (optionnel) : `small` resserre titre et marges (panneaux latéraux), `medium` par défaut.
- `children` (optionnel) : contenu.
- `id`, `sx` (optionnels) : identifiant (ancre), styles MUI.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ITitledSectionProps } from "@etiennea20/adr-react/mui";

const props: ITitledSectionProps = { title: "Emprunts en cours", headingLevel: 2, children: null };
```

## data-table

Point d'entrée `@etiennea20/adr-react/mui` : tableau de données relié au contrat de liste (tri, pagination `IPage`, recherche `q`, filtres générés depuis le contrat, colonnes, densité, sélection, export CSV, surlignage de ligne ou de colonne). Mode serveur (`page`, `query`, `onQueryChange`) ou local (`rows`).

### `DataTable`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `data-table`                                    |
| Point d'entrée | `@etiennea20/adr-react/mui`                     |
| Statut         | stable                                          |
| Depuis         | 0.3.0                                           |
| Source         | `src/data-table/data-table/data-table.tsx`      |
| Tests          | `src/data-table/data-table/data-table.test.tsx` |

**Signature**

```ts
function DataTable<TRow, TQuery extends IDataTableQuery = IDataTableQuery>(
  props: IDataTableProps<TRow, TQuery>,
): ReactElement;
```

**Description** : tableau de données relié au contrat de liste d'`@etiennea20/adr-misc/contract`, construit sur la `Table` de MUI : tri simple ou multiple (Maj + clic, `aria-sort`), pagination à partir d'une `IPage` (total facultatif), recherche globale `q`, panneau de filtres généré depuis les champs du contrat, colonnes masquables, densité, sélection de lignes, ligne cliquable, actions, export CSV, en-tête fixe, première colonne fixée, et mise en évidence au survol de la ligne, de la colonne ou des deux. Deux modes : **serveur** (`page`, `query` et `onQueryChange`, la requête pouvant venir des paramètres d'URL de TanStack Router) ou **local** (`rows` : tri, recherche, filtre et pagination en mémoire). Les états de chargement, d'erreur (format d'erreur d'API) et vide sont intégrés. Les lignes se dévoilent une seule fois, au premier affichage, et la fin du défilement à la molette est élastique (sauf si l'utilisateur réduit les animations).

**Paramètres**

- `TRow` (générique) : type d'une ligne.
- `TQuery` (générique) : requête de liste contrôlée.
- `props` : voir [`IDataTableProps`](#idatatableprops).

**Retour** : le tableau.

**Erreurs** : aucune.

**Exemple**

```tsx
import { DataTable } from "@etiennea20/adr-react/mui";

const search = Route.useSearch();
const navigate = Route.useNavigate();
const { data, isFetching, error } = useQuery(booksQuery(search));
<DataTable
  label="Livres"
  columns={columns}
  definition={bookListQuery}
  page={data}
  query={search}
  onQueryChange={(next) => void navigate({ search: next })}
  loading={isFetching}
  error={error}
/>;
```

### `IDataTableColumn`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `data-table`                                               |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/data-table/data-table-types/data-table-types.ts`      |
| Tests          | `src/data-table/data-table-types/data-table-types.test.ts` |

**Signature**

```ts
interface IDataTableColumn<TRow> {
  field: string;
  header: string;
  render?: ((row: TRow) => ReactNode) | undefined;
  value?: ((row: TRow) => unknown) | undefined;
  sortable?: boolean | undefined;
  align?: "left" | "center" | "right" | undefined;
  width?: number | string | undefined;
  hidden?: boolean | undefined;
  hideable?: boolean | undefined;
  sticky?: boolean | undefined;
}
```

**Description** : colonne d'un `DataTable `.

**Paramètres** (membres)

- `field` : nom du champ : clé de la ligne et nom public du champ dans le contrat de liste (tri, filtre).
- `header` : titre de la colonne (aussi utilisé dans le menu des colonnes et l'export CSV).
- `render` (optionnel) : contenu de la cellule. Par défaut : la valeur (`value`, ou la propriété `field` de la ligne).
- `value` (optionnel) : valeur brute de la cellule, pour le tri et la recherche en mémoire et l'export CSV.
- `sortable` (optionnel) : colonne triable. Par défaut : selon le contrat de liste (`sort: true`) s'il est fourni, sinon oui en mode local.
- `align` (optionnel) : alignement du contenu (à droite pour les nombres et montants). Par défaut : `left`.
- `width` (optionnel) : largeur de la colonne (`120`, `"20%"`).
- `hidden` (optionnel) : colonne masquée au départ (réaffichable par le menu des colonnes).
- `hideable` (optionnel) : la colonne peut être masquée par l'utilisateur. Par défaut `true`.
- `sticky` (optionnel) : colonne fixée à gauche pendant le défilement horizontal (première colonne seulement).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import { DateText } from "@etiennea20/adr-react/mui";
import type { IDataTableColumn } from "@etiennea20/adr-react/mui";

const columns: IDataTableColumn<IBook>[] = [
  { field: "title", header: "Titre", sticky: true },
  {
    field: "publishedAt",
    header: "Parution",
    render: (book) => <DateText value={book.publishedAt} />,
  },
];
```

### `DataTableDensity`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `data-table`                                               |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/data-table/data-table-types/data-table-types.ts`      |
| Tests          | `src/data-table/data-table-types/data-table-types.test.ts` |

**Signature**

```ts
type DataTableDensity = "compact" | "standard" | "comfortable";
```

**Description** : densité des lignes d'un `DataTable ` : compacte, standard ou confortable.

**Paramètres** : aucun.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { DataTableDensity } from "@etiennea20/adr-react/mui";

const density: DataTableDensity = "compact";
```

### `DataTableHighlight`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `data-table`                                               |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/data-table/data-table-types/data-table-types.ts`      |
| Tests          | `src/data-table/data-table-types/data-table-types.test.ts` |

**Signature**

```ts
type DataTableHighlight = "row" | "column" | "both" | "none";
```

**Description** : mise en évidence au survol d'un `DataTable ` : ligne, colonne, les deux ou aucune.

**Paramètres** : aucun.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { DataTableHighlight } from "@etiennea20/adr-react/mui";

const highlight: DataTableHighlight = "both";
```

### `IDataTableQuery`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `data-table`                                               |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/data-table/data-table-types/data-table-types.ts`      |
| Tests          | `src/data-table/data-table-types/data-table-types.test.ts` |

**Signature**

```ts
interface IDataTableQuery {
  sort: readonly ISortItem[];
  page: number;
  pageSize: number;
  q?: string | undefined;
  filter?: FilterNode | undefined;
}
```

**Description** : partie d'une requête de liste pilotée par un `DataTable ` : tri, page, recherche et filtre. Toute `IListQuery` d'un contrat (`defineListQuery`) en est une.

**Paramètres** (membres)

- `sort` : tri, dans l'ordre de priorité.
- `page` : page, à partir de 1.
- `pageSize` : taille de page.
- `q` (optionnel) : recherche globale (`q`).
- `filter` (optionnel) : arbre de filtre.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IDataTableQuery } from "@etiennea20/adr-react/mui";

const query: IDataTableQuery = {
  sort: [{ field: "title", direction: "asc" }],
  page: 1,
  pageSize: 20,
};
```

### `IDataTableDefinition`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `data-table`                                               |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/data-table/data-table-types/data-table-types.ts`      |
| Tests          | `src/data-table/data-table-types/data-table-types.test.ts` |

**Signature**

```ts
interface IDataTableDefinition {
  readonly fields: Readonly<Record<string, IResolvedField>>;
  readonly limits: { readonly maxPageSize: number; readonly maxSortFields: number };
}
```

**Description** : ce qu'un `DataTable ` lit d'un contrat de liste : capacités des champs (tri, filtre, recherche) et limites. Toute `IListQueryDefinition` (`defineListQuery`) en est une.

**Paramètres** (membres)

- `fields` : champs résolus du contrat, par nom public.
- `limits` : limites du contrat : taille de page et nombre de critères de tri maximaux.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import { DataTable } from "@etiennea20/adr-react/mui";
import type { IDataTableDefinition } from "@etiennea20/adr-react/mui";

<DataTable label="Livres" columns={columns} definition={bookListQuery} page={page} />;
```

### `IDataTableToolbarOptions`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `data-table`                                               |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/data-table/data-table-types/data-table-types.ts`      |
| Tests          | `src/data-table/data-table-types/data-table-types.test.ts` |

**Signature**

```ts
interface IDataTableToolbarOptions {
  search?: boolean | undefined;
  filters?: boolean | undefined;
  columns?: boolean | undefined;
  density?: boolean | undefined;
  export?: boolean | undefined;
}
```

**Description** : outils proposés dans la barre d'outils d'un `DataTable `.

**Paramètres** (membres)

- `search` (optionnel) : recherche globale (`q`). Par défaut : si le contrat a des champs `search`, ou en mode local.
- `filters` (optionnel) : panneau de filtres. Par défaut : si le contrat a des champs filtrables.
- `columns` (optionnel) : menu des colonnes affichées. Par défaut `true`.
- `density` (optionnel) : menu de densité. Par défaut `true`.
- `export` (optionnel) : export CSV des lignes affichées. Par défaut `false`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IDataTableToolbarOptions } from "@etiennea20/adr-react/mui";

const toolbar: IDataTableToolbarOptions = { search: true, filters: true, export: false };
```

### `IDataTableProps`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `data-table`                                               |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/data-table/data-table-types/data-table-types.ts`      |
| Tests          | `src/data-table/data-table-types/data-table-types.test.ts` |

**Signature**

```ts
interface IDataTableProps<TRow, TQuery extends IDataTableQuery = IDataTableQuery> {
  label: string;
  columns: readonly IDataTableColumn<TRow>[];
  rows?: readonly TRow[] | undefined;
  page?: IPage<TRow> | undefined;
  query?: TQuery | undefined;
  onQueryChange?: ((query: TQuery) => void) | undefined;
  definition?: IDataTableDefinition | undefined;
  getRowId?: ((row: TRow) => string | number) | undefined;
  loading?: boolean | undefined;
  error?: unknown;
  onRetry?: (() => void) | undefined;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  selectedIds?: readonly (string | number)[] | undefined;
  onSelectionChange?: ((ids: (string | number)[]) => void) | undefined;
  onRowClick?: ((row: TRow) => void) | undefined;
  rowActions?: ((row: TRow) => ReactNode) | undefined;
  toolbar?: boolean | IDataTableToolbarOptions | undefined;
  defaultDensity?: DataTableDensity | undefined;
  highlight?: DataTableHighlight | undefined;
  striped?: boolean | undefined;
  maxHeight?: number | string | undefined;
  pageSizeOptions?: readonly number[] | undefined;
  defaultPageSize?: number | undefined;
  exportFileName?: string | undefined;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `DataTable `.

**Paramètres** (props)

- `label` : nom accessible du tableau (« Livres du catalogue »).
- `columns` : colonnes, dans l'ordre d'affichage.
- `rows` (optionnel) : toutes les lignes (mode local : tri, recherche, filtre et pagination en mémoire).
- `page` (optionnel) : page renvoyée par le serveur (mode serveur, `IPage` du contrat de liste).
- `query` (optionnel) : requête de liste contrôlée (mode serveur), par exemple les paramètres d'URL.
- `onQueryChange` (optionnel) : reçoit la nouvelle requête (tri, page, recherche, filtre) : la page revient à 1 si besoin.
- `definition` (optionnel) : contrat de liste (`defineListQuery`) : colonnes triables, champs filtrables, limites.
- `getRowId` (optionnel) : identifiant d'une ligne. Par défaut : sa propriété `id`.
- `loading` (optionnel) : chargement en cours : barre de progression (ou squelette sans ligne).
- `error` (optionnel) : erreur du chargement, affichée au-dessus du tableau.
- `onRetry` (optionnel) : nouvel essai proposé avec l'erreur.
- `emptyTitle` (optionnel) : titre de l'état vide. Par défaut : « Aucun résultat ».
- `emptyDescription` (optionnel) : explication ou action de l'état vide.
- `selectedIds` (optionnel) : lignes sélectionnées (active la colonne de sélection).
- `onSelectionChange` (optionnel) : reçoit la nouvelle sélection.
- `onRowClick` (optionnel) : clic ou Entrée sur une ligne (ouvrir la fiche).
- `rowActions` (optionnel) : actions d'une ligne (colonne « Actions » à droite).
- `toolbar` (optionnel) : barre d'outils : `false` pour la masquer, ou le détail des outils. Par défaut : affichée.
- `defaultDensity` (optionnel) : densité initiale. Par défaut : `standard`.
- `highlight` (optionnel) : mise en évidence au survol : ligne, colonne, les deux, aucune. Par défaut : `row`.
- `striped` (optionnel) : rayures une ligne sur deux. Par défaut `false` (conventions d'UI).
- `maxHeight` (optionnel) : hauteur maximale : le corps défile sous un en-tête fixe.
- `pageSizeOptions` (optionnel) : tailles de page proposées. Par défaut : 10, 20, 50, 100 (bornées par le contrat).
- `defaultPageSize` (optionnel) : taille de page initiale en mode local. Par défaut 20.
- `exportFileName` (optionnel) : nom du fichier exporté, sans extension. Par défaut : « export ».
- `sx` (optionnel) : styles MUI du cadre.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IDataTableProps } from "@etiennea20/adr-react/mui";

const props: IDataTableProps<IBook> = { label: "Livres", columns, rows: books };
```

## value-display

Point d'entrée `@etiennea20/adr-react/mui` : affichage de valeurs formatées en français par adr-misc (dates, nombres, montants, tailles, booléens), « — » sans valeur.

### `BooleanText`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `value-display`                                        |
| Point d'entrée | `@etiennea20/adr-react/mui`                            |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/value-display/boolean-text/boolean-text.tsx`      |
| Tests          | `src/value-display/boolean-text/boolean-text.test.tsx` |

**Signature**

```ts
function BooleanText(props: IBooleanTextProps): ReactElement;
```

**Description** : affiche un booléen en texte (« Oui » / « Non » ou des libellés métier), jamais par une couleur ou une icône seule. À utiliser dans une fiche ou un tableau pour une valeur oui / non. Pour un état avec une couleur : `StatusChip`.

**Paramètres** : `props`, voir [`IBooleanTextProps`](#ibooleantextprops).

**Retour** : le texte.

**Erreurs** : aucune.

**Exemple**

```tsx
import { BooleanText } from "@etiennea20/adr-react/mui";

<BooleanText value={member.newsletter} trueLabel="Abonné" falseLabel="Non abonné" />;
```

### `IBooleanTextProps`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `value-display`                                        |
| Point d'entrée | `@etiennea20/adr-react/mui`                            |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/value-display/boolean-text/boolean-text.tsx`      |
| Tests          | `src/value-display/boolean-text/boolean-text.test.tsx` |

**Signature**

```ts
interface IBooleanTextProps {
  value: boolean | null | undefined;
  trueLabel?: ReactNode;
  falseLabel?: ReactNode;
  fallback?: ReactNode;
}
```

**Description** : props de `BooleanText`.

**Paramètres** (props)

- `value` : valeur à afficher ; `null` ou `undefined` affichent `fallback`.
- `trueLabel` (optionnel) : texte pour `true`. Par défaut : « Oui ».
- `falseLabel` (optionnel) : texte pour `false`. Par défaut : « Non ».
- `fallback` (optionnel) : contenu affiché sans valeur. Par défaut : « — ».

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IBooleanTextProps } from "@etiennea20/adr-react/mui";

const props: IBooleanTextProps = { value: true, trueLabel: "Disponible", falseLabel: "Emprunté" };
```

### `BytesText`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `value-display`                                    |
| Point d'entrée | `@etiennea20/adr-react/mui`                        |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/value-display/bytes-text/bytes-text.tsx`      |
| Tests          | `src/value-display/bytes-text/bytes-text.test.tsx` |

**Signature**

```ts
function BytesText(props: IBytesTextProps): ReactElement;
```

**Description** : affiche une taille de fichier en unités françaises (« 1,5 Mo ») ; sans valeur (ou valeur invalide), affiche `fallback` (« — »). À utiliser pour la taille d'un fichier, d'un export ou d'un quota. Le formatage est celui d'`@etiennea20/adr-misc` : identique dans les listes, les exports et les messages.

**Paramètres** : `props`, voir [`IBytesTextProps`](#ibytestextprops).

**Retour** : le texte formaté.

**Erreurs** : aucune.

**Exemple**

```tsx
import { BytesText } from "@etiennea20/adr-react/mui";

<BytesText value={1_500_000} />; // 1,5 Mo
```

### `IBytesTextProps`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `value-display`                                    |
| Point d'entrée | `@etiennea20/adr-react/mui`                        |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/value-display/bytes-text/bytes-text.tsx`      |
| Tests          | `src/value-display/bytes-text/bytes-text.test.tsx` |

**Signature**

```ts
interface IBytesTextProps {
  value: number | null | undefined;
  decimals?: number | undefined;
  fallback?: ReactNode;
}
```

**Description** : props de `BytesText`.

**Paramètres** (props)

- `value` : taille en octets. `null` ou une valeur invalide affichent `fallback`.
- `decimals` (optionnel) : nombre de décimales. Par défaut : celui d'adr-misc.
- `fallback` (optionnel) : contenu affiché sans valeur. Par défaut : « — ».

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IBytesTextProps } from "@etiennea20/adr-react/mui";

const props: IBytesTextProps = { value: null, fallback: "Non renseigné" };
```

### `CurrencyText`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `value-display`                                          |
| Point d'entrée | `@etiennea20/adr-react/mui`                              |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/value-display/currency-text/currency-text.tsx`      |
| Tests          | `src/value-display/currency-text/currency-text.test.tsx` |

**Signature**

```ts
function CurrencyText(props: ICurrencyTextProps): ReactElement;
```

**Description** : affiche un montant au format français (« 1 234,50 € ») ; sans valeur (ou valeur invalide), affiche `fallback` (« — »). À utiliser pour un prix, une caution, un total. Le formatage est celui d'`@etiennea20/adr-misc` : identique dans les listes, les exports et les messages.

**Paramètres** : `props`, voir [`ICurrencyTextProps`](#icurrencytextprops).

**Retour** : le texte formaté.

**Erreurs** : aucune.

**Exemple**

```tsx
import { CurrencyText } from "@etiennea20/adr-react/mui";

<CurrencyText value={12.5} />; // 12,50 €
```

### `ICurrencyTextProps`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `value-display`                                          |
| Point d'entrée | `@etiennea20/adr-react/mui`                              |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/value-display/currency-text/currency-text.tsx`      |
| Tests          | `src/value-display/currency-text/currency-text.test.tsx` |

**Signature**

```ts
interface ICurrencyTextProps {
  value: number | null | undefined;
  currency?: string | undefined;
  fractionDigits?: number | undefined;
  fallback?: ReactNode;
}
```

**Description** : props de `CurrencyText`.

**Paramètres** (props)

- `value` : montant, en unités (12,5 pour 12,50 €). `null` ou une valeur invalide affichent `fallback`.
- `currency` (optionnel) : code ISO 4217 de la monnaie. Par défaut : `EUR`.
- `fractionDigits` (optionnel) : nombre de décimales. Par défaut : celui de la monnaie.
- `fallback` (optionnel) : contenu affiché sans valeur. Par défaut : « — ».

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ICurrencyTextProps } from "@etiennea20/adr-react/mui";

const props: ICurrencyTextProps = { value: null, fallback: "Non renseigné" };
```

### `DateText`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `value-display`                                  |
| Point d'entrée | `@etiennea20/adr-react/mui`                      |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/value-display/date-text/date-text.tsx`      |
| Tests          | `src/value-display/date-text/date-text.test.tsx` |

**Signature**

```ts
function DateText(props: IDateTextProps): ReactElement;
```

**Description** : affiche une date au format français (JJ/MM/AAAA) dans un élément `<time>` lisible par les machines ; sans valeur (ou valeur invalide), affiche `fallback` (« — »). À utiliser dans une liste, une fiche ou un tableau pour toute date sans heure (parution, échéance). Le formatage est celui d'`@etiennea20/adr-misc` : identique dans les listes, les exports et les messages.

**Paramètres** : `props`, voir [`IDateTextProps`](#idatetextprops).

**Retour** : le texte formaté.

**Erreurs** : aucune.

**Exemple**

```tsx
import { DateText } from "@etiennea20/adr-react/mui";

<DateText value="1965-08-01" />; // 01/08/1965
```

### `IDateTextProps`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `value-display`                                  |
| Point d'entrée | `@etiennea20/adr-react/mui`                      |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/value-display/date-text/date-text.tsx`      |
| Tests          | `src/value-display/date-text/date-text.test.tsx` |

**Signature**

```ts
interface IDateTextProps {
  value: string | number | Date | null | undefined;
  format?: string | undefined;
  fallback?: ReactNode;
}
```

**Description** : props de `DateText`.

**Paramètres** (props)

- `value` : date à afficher (texte ISO 8601, horodatage ou `Date`). `null` ou une valeur invalide affichent `fallback`.
- `format` (optionnel) : format dayjs. Par défaut : `DD/MM/YYYY`.
- `fallback` (optionnel) : contenu affiché sans valeur. Par défaut : « — ».

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IDateTextProps } from "@etiennea20/adr-react/mui";

const props: IDateTextProps = { value: null, fallback: "Non renseigné" };
```

### `DateTimeText`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `value-display`                                            |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/value-display/date-time-text/date-time-text.tsx`      |
| Tests          | `src/value-display/date-time-text/date-time-text.test.tsx` |

**Signature**

```ts
function DateTimeText(props: IDateTimeTextProps): ReactElement;
```

**Description** : affiche une date et une heure au format français (JJ/MM/AAAA HH:mm, heure locale) dans un élément `<time>` ; sans valeur (ou valeur invalide), affiche `fallback` (« — »). À utiliser pour un instant (création, dernière modification, rendez-vous). Le formatage est celui d'`@etiennea20/adr-misc` : identique dans les listes, les exports et les messages.

**Paramètres** : `props`, voir [`IDateTimeTextProps`](#idatetimetextprops).

**Retour** : le texte formaté.

**Erreurs** : aucune.

**Exemple**

```tsx
import { DateTimeText } from "@etiennea20/adr-react/mui";

<DateTimeText value="2026-03-10T14:30:00" />; // 10/03/2026 14:30
```

### `IDateTimeTextProps`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `value-display`                                            |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/value-display/date-time-text/date-time-text.tsx`      |
| Tests          | `src/value-display/date-time-text/date-time-text.test.tsx` |

**Signature**

```ts
interface IDateTimeTextProps {
  value: string | number | Date | null | undefined;
  format?: string | undefined;
  fallback?: ReactNode;
}
```

**Description** : props de `DateTimeText`.

**Paramètres** (props)

- `value` : instant à afficher (texte ISO 8601, horodatage ou `Date`). `null` ou une valeur invalide affichent `fallback`.
- `format` (optionnel) : format dayjs. Par défaut : `DD/MM/YYYY HH:mm`.
- `fallback` (optionnel) : contenu affiché sans valeur. Par défaut : « — ».

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IDateTimeTextProps } from "@etiennea20/adr-react/mui";

const props: IDateTimeTextProps = { value: null, fallback: "Non renseigné" };
```

### `NumberText`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `value-display`                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                          |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/value-display/number-text/number-text.tsx`      |
| Tests          | `src/value-display/number-text/number-text.test.tsx` |

**Signature**

```ts
function NumberText(props: INumberTextProps): ReactElement;
```

**Description** : affiche un nombre au format français (espace des milliers, virgule décimale), avec une unité facultative ; sans valeur (ou valeur invalide), affiche `fallback` (« — »). À utiliser pour une quantité ou une mesure ; pour un montant : `CurrencyText`, une proportion : `PercentText`. Le formatage est celui d'`@etiennea20/adr-misc` : identique dans les listes, les exports et les messages.

**Paramètres** : `props`, voir [`INumberTextProps`](#inumbertextprops).

**Retour** : le texte formaté.

**Erreurs** : aucune.

**Exemple**

```tsx
import { NumberText } from "@etiennea20/adr-react/mui";

<NumberText value={1234.5} unit="pages" />; // 1 234,5 pages
```

### `INumberTextProps`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `value-display`                                      |
| Point d'entrée | `@etiennea20/adr-react/mui`                          |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/value-display/number-text/number-text.tsx`      |
| Tests          | `src/value-display/number-text/number-text.test.tsx` |

**Signature**

```ts
interface INumberTextProps {
  value: number | null | undefined;
  minimumFractionDigits?: number | undefined;
  maximumFractionDigits?: number | undefined;
  unit?: string | undefined;
  fallback?: ReactNode;
}
```

**Description** : props de `NumberText`.

**Paramètres** (props)

- `value` : nombre à afficher. `null` ou une valeur invalide affichent `fallback`.
- `minimumFractionDigits` (optionnel) : nombre minimal de décimales.
- `maximumFractionDigits` (optionnel) : nombre maximal de décimales.
- `unit` (optionnel) : unité ajoutée après le nombre, séparée par une espace insécable (« kg »).
- `fallback` (optionnel) : contenu affiché sans valeur. Par défaut : « — ».

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { INumberTextProps } from "@etiennea20/adr-react/mui";

const props: INumberTextProps = { value: null, fallback: "Non renseigné" };
```

### `PercentText`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `value-display`                                        |
| Point d'entrée | `@etiennea20/adr-react/mui`                            |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/value-display/percent-text/percent-text.tsx`      |
| Tests          | `src/value-display/percent-text/percent-text.test.tsx` |

**Signature**

```ts
function PercentText(props: IPercentTextProps): ReactElement;
```

**Description** : affiche une proportion en pourcentage au format français (« 12,5 % ») ; sans valeur (ou valeur invalide), affiche `fallback` (« — »). À utiliser pour un taux, une progression. Attention : la valeur est une fraction, pas un pourcentage (contrairement à `RHFPercentField`). Le formatage est celui d'`@etiennea20/adr-misc` : identique dans les listes, les exports et les messages.

**Paramètres** : `props`, voir [`IPercentTextProps`](#ipercenttextprops).

**Retour** : le texte formaté.

**Erreurs** : aucune.

**Exemple**

```tsx
import { PercentText } from "@etiennea20/adr-react/mui";

<PercentText value={0.125} maximumFractionDigits={1} />; // 12,5 %
```

### `IPercentTextProps`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `value-display`                                        |
| Point d'entrée | `@etiennea20/adr-react/mui`                            |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/value-display/percent-text/percent-text.tsx`      |
| Tests          | `src/value-display/percent-text/percent-text.test.tsx` |

**Signature**

```ts
interface IPercentTextProps {
  value: number | null | undefined;
  minimumFractionDigits?: number | undefined;
  maximumFractionDigits?: number | undefined;
  fallback?: ReactNode;
}
```

**Description** : props de `PercentText`.

**Paramètres** (props)

- `value` : proportion entre 0 et 1 (0,125 pour 12,5 %). `null` ou une valeur invalide affichent `fallback`.
- `minimumFractionDigits` (optionnel) : nombre minimal de décimales.
- `maximumFractionDigits` (optionnel) : nombre maximal de décimales.
- `fallback` (optionnel) : contenu affiché sans valeur. Par défaut : « — ».

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IPercentTextProps } from "@etiennea20/adr-react/mui";

const props: IPercentTextProps = { value: null, fallback: "Non renseigné" };
```

### `RelativeTimeText`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `value-display`                                                    |
| Point d'entrée | `@etiennea20/adr-react/mui`                                        |
| Statut         | stable                                                             |
| Depuis         | 0.3.0                                                              |
| Source         | `src/value-display/relative-time-text/relative-time-text.tsx`      |
| Tests          | `src/value-display/relative-time-text/relative-time-text.test.tsx` |

**Signature**

```ts
function RelativeTimeText(props: IRelativeTimeTextProps): ReactElement;
```

**Description** : affiche un instant relatif à maintenant (« il y a 3 jours », « dans 2 heures »), avec la date exacte en info-bulle native (`title`) et dans `<time datetime>` ; sans valeur (ou valeur invalide), affiche `fallback` (« — »). À utiliser pour une information récente dont l'ordre de grandeur suffit (dernière activité, commentaire). Le formatage est celui d'`@etiennea20/adr-misc` : identique dans les listes, les exports et les messages.

**Paramètres** : `props`, voir [`IRelativeTimeTextProps`](#irelativetimetextprops).

**Retour** : le texte formaté.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RelativeTimeText } from "@etiennea20/adr-react/mui";

<RelativeTimeText value={book.updatedAt} />; // « il y a 2 jours »
```

### `IRelativeTimeTextProps`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `value-display`                                                    |
| Point d'entrée | `@etiennea20/adr-react/mui`                                        |
| Statut         | stable                                                             |
| Depuis         | 0.3.0                                                              |
| Source         | `src/value-display/relative-time-text/relative-time-text.tsx`      |
| Tests          | `src/value-display/relative-time-text/relative-time-text.test.tsx` |

**Signature**

```ts
interface IRelativeTimeTextProps {
  value: string | number | Date | null | undefined;
  now?: string | number | Date | undefined;
  fallback?: ReactNode;
}
```

**Description** : props de `RelativeTimeText`.

**Paramètres** (props)

- `value` : instant à situer par rapport à maintenant. `null` ou une valeur invalide affichent `fallback`.
- `now` (optionnel) : instant de référence. Par défaut : maintenant (utile pour les tests).
- `fallback` (optionnel) : contenu affiché sans valeur. Par défaut : « — ».

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRelativeTimeTextProps } from "@etiennea20/adr-react/mui";

const props: IRelativeTimeTextProps = { value: null, fallback: "Non renseigné" };
```

## input

Champs contrôlés hors formulaire (`value` + `onCommit`), validés à la sortie du champ, sur
Entrée ou au relâchement : une validation par saisie, pas par frappe. Pour les panneaux et les
réglages dont chaque validation déclenche une action (commande annulable, requête, recalcul).
Dans un formulaire react-hook-form, utiliser les champs `RHF*` de `/form`.

### `NumberField`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `input`                                        |
| Point d'entrée | `@etiennea20/adr-react/mui`                    |
| Statut         | stable                                         |
| Depuis         | 0.7.0                                          |
| Source         | `src/input/number-field/number-field.tsx`      |
| Tests          | `src/input/number-field/number-field.test.tsx` |

**Signature**

```ts
function NumberField(props: INumberFieldProps): ReactElement;
```

**Description** : champ numérique contrôlé, hors formulaire : il affiche la valeur courante, garde la saisie en cours, et ne la valide qu'à la sortie du champ ou sur Entrée (un seul appel de `onCommit`, seulement si la valeur a changé). Échap rétablit la valeur. Une saisie illisible reste affichée, marquée invalide avec un message, sans être validée. Saisie à la française (virgule ou point, espaces ignorés), bornes et arrondi appliqués à la validation, unité affichée. N'utilise pas `type="number"` (accepte la virgule, insensible à la molette) ; avec `step`, les flèches haut et bas changent la valeur. À utiliser pour un inspecteur, un réglage ou un filtre ; dans un formulaire, `RHFNumberField`.

**Paramètres** : `props`, voir [`INumberFieldProps`](#inumberfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { NumberField } from "@etiennea20/adr-react/mui";

const [width, setWidth] = useState<number | null>(120);
<NumberField label="Largeur" value={width} onCommit={setWidth} unit="mm" min={10} decimals={1} />;
```

### `INumberFieldProps`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `input`                                        |
| Point d'entrée | `@etiennea20/adr-react/mui`                    |
| Statut         | stable                                         |
| Depuis         | 0.7.0                                          |
| Source         | `src/input/number-field/number-field.tsx`      |
| Tests          | `src/input/number-field/number-field.test.tsx` |

**Signature**

```ts
interface INumberFieldProps {
  label: ReactNode;
  value: number | null;
  onCommit: (value: number | null) => void;
  min?: number | undefined;
  max?: number | undefined;
  decimals?: number | undefined;
  step?: number | undefined;
  unit?: ReactNode;
  allowEmpty?: boolean | undefined;
  decimalSeparator?: "," | "." | undefined;
  invalidMessage?: string | undefined;
  helperText?: ReactNode;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  size?: "small" | "medium" | undefined;
  fullWidth?: boolean | undefined;
  name?: string | undefined;
  id?: string | undefined;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `NumberField`.

**Paramètres** (props)

- `label` : libellé visible (aussi nom accessible du champ).
- `value` : valeur courante ; `null` affiche un champ vide.
- `onCommit` : appelé à la validation (sortie du champ ou Entrée), seulement si la valeur a changé.
- `min`, `max` (optionnels) : bornes ; une saisie hors bornes y est ramenée à la validation.
- `decimals` (optionnel) : nombre maximal de décimales, à l'affichage et à la validation.
- `step` (optionnel) : pas des flèches haut et bas (Maj : dix pas) ; avec lui, le champ est un `spinbutton` (`aria-valuenow`, `aria-valuemin`, `aria-valuemax`), validé comme une saisie (`@since` 0.8.0).
- `unit` (optionnel) : unité affichée à la fin du champ.
- `allowEmpty` (optionnel) : accepte un champ vide, validé comme `null` (par défaut refusé).
- `decimalSeparator` (optionnel) : séparateur affiché, `","` par défaut (la saisie accepte les deux).
- `invalidMessage` (optionnel) : message d'une saisie illisible, « Saisissez un nombre. » par défaut.
- `helperText` (optionnel) : aide sous le champ.
- `disabled`, `required`, `size`, `name`, `id`, `sx` (optionnels) : transmis au champ MUI.
- `fullWidth` (optionnel) : toute la largeur, `true` par défaut.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { INumberFieldProps } from "@etiennea20/adr-react/mui";

const props: INumberFieldProps = { label: "Largeur", value: 120, onCommit: setWidth, unit: "mm" };
```

### `SliderField`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `input`                                        |
| Point d'entrée | `@etiennea20/adr-react/mui`                    |
| Statut         | stable                                         |
| Depuis         | 0.7.0                                          |
| Source         | `src/input/slider-field/slider-field.tsx`      |
| Tests          | `src/input/slider-field/slider-field.test.tsx` |

**Signature**

```ts
function SliderField(props: ISliderFieldProps): ReactElement;
```

**Description** : curseur contrôlé, hors formulaire, avec son libellé et sa valeur affichée (« Longueur : 160 mm ») : la valeur suit le glisser (`onChange` pour un aperçu), mais n'est validée qu'au relâchement ou à chaque touche du clavier (`onCommit`, seulement si elle a changé). Nom accessible et texte de valeur lus par les lecteurs d'écran. À utiliser pour un réglage borné dont l'ordre de grandeur compte plus que la valeur exacte ; pour une valeur exacte, `NumberField` ; dans un formulaire, `RHFSliderField`.

**Paramètres** : `props`, voir [`ISliderFieldProps`](#isliderfieldprops).

**Retour** : le curseur et son libellé.

**Erreurs** : aucune.

**Exemple**

```tsx
import { SliderField } from "@etiennea20/adr-react/mui";

<SliderField
  label="Longueur de la lame"
  value={length}
  onCommit={setLength}
  min={70}
  max={220}
  unit="mm"
/>;
```

### `ISliderFieldProps`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `input`                                        |
| Point d'entrée | `@etiennea20/adr-react/mui`                    |
| Statut         | stable                                         |
| Depuis         | 0.7.0                                          |
| Source         | `src/input/slider-field/slider-field.tsx`      |
| Tests          | `src/input/slider-field/slider-field.test.tsx` |

**Signature**

```ts
interface ISliderFieldProps {
  label: ReactNode;
  value: number;
  onCommit: (value: number) => void;
  onChange?: ((value: number) => void) | undefined;
  min: number;
  max: number;
  step?: number | undefined;
  unit?: string | undefined;
  formatValue?: ((value: number) => string) | undefined;
  marks?: boolean | readonly { value: number; label?: ReactNode }[] | undefined;
  disabled?: boolean | undefined;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `SliderField`.

**Paramètres** (props)

- `label` : libellé au-dessus du curseur, suivi de la valeur (aussi nom accessible).
- `value` : valeur courante.
- `onCommit` : appelé au relâchement ou à chaque touche du clavier, seulement si la valeur a changé.
- `onChange` (optionnel) : appelé pendant le glisser, pour un aperçu.
- `min`, `max` : bornes.
- `step` (optionnel) : pas, 1 par défaut.
- `unit` (optionnel) : unité affichée après la valeur et lue par les lecteurs d'écran.
- `formatValue` (optionnel) : texte d'une valeur ; par défaut nombre au format français suivi de l'unité.
- `marks` (optionnel) : graduations, `true` à chaque pas ou liste de valeurs avec libellé.
- `disabled`, `sx` (optionnels) : curseur désactivé, styles du conteneur.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ISliderFieldProps } from "@etiennea20/adr-react/mui";

const props: ISliderFieldProps = {
  label: "Longueur",
  value: 160,
  onCommit: setLength,
  min: 70,
  max: 220,
  unit: "mm",
};
```

### `TextCommitField`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `input`                                                  |
| Point d'entrée | `@etiennea20/adr-react/mui`                              |
| Statut         | stable                                                   |
| Depuis         | 0.7.0                                                    |
| Source         | `src/input/text-commit-field/text-commit-field.tsx`      |
| Tests          | `src/input/text-commit-field/text-commit-field.test.tsx` |

**Signature**

```ts
function TextCommitField(props: ITextCommitFieldProps): ReactElement;
```

**Description** : champ texte contrôlé, hors formulaire, validé à la sortie du champ ou sur Entrée (une validation par saisie, avec le texte sans espaces autour, seulement s'il a changé). Échap rétablit la valeur ; un texte vide est refusé (sauf `allowEmpty`) et la valeur courante revient. À utiliser quand la validation déclenche une action (renommage annulable, requête) ; dans un formulaire, `RHFTextField`.

**Paramètres** : `props`, voir [`ITextCommitFieldProps`](#itextcommitfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { TextCommitField } from "@etiennea20/adr-react/mui";

<TextCommitField label="Nom de la collection" value={collection.name} onCommit={rename} />;
```

### `ITextCommitFieldProps`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `input`                                                  |
| Point d'entrée | `@etiennea20/adr-react/mui`                              |
| Statut         | stable                                                   |
| Depuis         | 0.7.0                                                    |
| Source         | `src/input/text-commit-field/text-commit-field.tsx`      |
| Tests          | `src/input/text-commit-field/text-commit-field.test.tsx` |

**Signature**

```ts
interface ITextCommitFieldProps {
  label: ReactNode;
  value: string;
  onCommit: (value: string) => void;
  allowEmpty?: boolean | undefined;
  placeholder?: string | undefined;
  helperText?: ReactNode;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  size?: "small" | "medium" | undefined;
  fullWidth?: boolean | undefined;
  name?: string | undefined;
  id?: string | undefined;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `TextCommitField`.

**Paramètres** (props)

- `label` : libellé visible (aussi nom accessible du champ).
- `value` : valeur courante.
- `onCommit` : appelé à la validation, avec le texte sans espaces autour, seulement s'il a changé.
- `allowEmpty` (optionnel) : accepte un texte vide (par défaut refusé, la valeur revient).
- `placeholder`, `helperText` (optionnels) : exemple dans le champ vide, aide sous le champ.
- `disabled`, `required`, `size`, `name`, `id`, `sx` (optionnels) : transmis au champ MUI.
- `fullWidth` (optionnel) : toute la largeur, `true` par défaut.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ITextCommitFieldProps } from "@etiennea20/adr-react/mui";

const props: ITextCommitFieldProps = { label: "Nom", value: name, onCommit: rename };
```

## form-core

Point d'entrée `@etiennea20/adr-react/form` : formulaire react-hook-form, soumission et report des erreurs d'API.

### `createRHFFields`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-core`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.4.0                                                        |
| Source         | `src/form-core/create-rhf-fields/create-rhf-fields.ts`       |
| Tests          | `src/form-core/create-rhf-fields/create-rhf-fields.test.tsx` |

**Signature**

```ts
function createRHFFields<TValues extends FieldValues>(): <TPicked extends object>(
  fields: RHFFieldSelection<IRHFFieldComponents<FieldValues>, TPicked>,
) => Pick<IRHFFieldComponents<TValues>, keyof TPicked & keyof IRHFFieldComponents<TValues>>;
```

**Description** : crée des champs de formulaire typés une seule fois par les valeurs du formulaire, pour ne plus écrire les génériques à chaque champ (`<RHFTextField<ITodoFormValues, "title"> …>`). À utiliser dans un module de formulaire : on passe **seulement** les champs utilisés (le bundle n'embarque qu'eux) ; ils sont renvoyés tels quels, avec un type où `name` n'accepte que les chemins du formulaire et où `TValue` des champs de choix est déduit des options. Les champs de date se typent avec `createRHFDateFields` (`/form-date`). Les composants `RHF*` restent utilisables directement. Le double appel vient de TypeScript : il ne sait pas déduire les champs passés quand `TValues` est donné explicitement.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.

**Retour** : une fonction qui reçoit les champs à typer et les renvoie typés.

**Erreurs** : aucune.

**Exemple**

```tsx
import { createRHFFields, RHFSelectField, RHFTextField } from "@etiennea20/adr-react/form";

const { RHFTextField: TextField, RHFSelectField: SelectField } = createRHFFields<ITodoFormValues>()(
  { RHFTextField, RHFSelectField },
);

<TextField name="title" label="Titre" />;
<SelectField name="priority" label="Priorité" options={PRIORITY_OPTIONS} />;
```

### `IRHFFieldComponents`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-core`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.4.0                                                        |
| Source         | `src/form-core/create-rhf-fields/create-rhf-fields.ts`       |
| Tests          | `src/form-core/create-rhf-fields/create-rhf-fields.test.tsx` |

**Signature**

```ts
interface IRHFFieldComponents<TValues extends FieldValues> {
  RHFTextField: <TName extends FieldPath<TValues>>(
    props: IRHFTextFieldProps<TValues, TName>,
  ) => ReactElement;
  RHFSelectField: <TName extends FieldPath<TValues>, TValue extends string | number>(
    props: IRHFSelectFieldProps<TValues, TName, TValue>,
  ) => ReactElement;
  // … un membre par champ de `/form` (texte, choix, fichier), sous son nom exporté.
}
```

**Description** : champs du sous-chemin `@etiennea20/adr-react/form`, typés par les valeurs d'un formulaire : `name` n'accepte que les chemins de `TValues`, et seuls les génériques propres au champ (`TName`, `TValue` des champs de choix) restent à déduire des props. Type de retour de `createRHFFields`.

**Paramètres** (membres)

- un membre par champ de `/form` : `RHFAsyncAutocompleteField`, `RHFAutocompleteField`, `RHFCheckboxField`, `RHFCheckboxGroupField`, `RHFColorField`, `RHFCurrencyField`, `RHFEmailField`, `RHFFileDropzoneField`, `RHFFileField`, `RHFFormattedTextField`, `RHFIbanField`, `RHFImageField`, `RHFMultiSelectField`, `RHFNumberField`, `RHFOtpField`, `RHFPasswordField`, `RHFPercentField`, `RHFPhoneField`, `RHFPostalCodeField`, `RHFRadioGroupField`, `RHFRangeSliderField`, `RHFRatingField`, `RHFSearchField`, `RHFSelectField`, `RHFSiretField`, `RHFSliderField`, `RHFSwitchField`, `RHFTagsField`, `RHFTextAreaField`, `RHFTextField`, `RHFToggleButtonField`, `RHFUrlField`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IRHFFieldComponents } from "@etiennea20/adr-react/form";

type TodoTextField = IRHFFieldComponents<ITodoFormValues>["RHFTextField"];
```

### `RHFFieldSelection`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-core`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.4.0                                                        |
| Source         | `src/form-core/create-rhf-fields/create-rhf-fields.ts`       |
| Tests          | `src/form-core/create-rhf-fields/create-rhf-fields.test.tsx` |

**Signature**

```ts
type RHFFieldSelection<TMap, TPicked> = TPicked &
  Partial<TMap> &
  Record<Exclude<keyof TPicked, keyof TMap>, never>;
```

**Description** : sélection de champs passée à la fonction renvoyée par `createRHFFields` (ou `createRHFDateFields`) : uniquement des champs connus de `TMap`, sous leur nom exporté.

**Paramètres**

- `TMap` (générique) : carte des champs typés (`IRHFFieldComponents` ou `IRHFDateFieldComponents`), instanciée avec `FieldValues`.
- `TPicked` (générique) : champs passés.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IRHFFieldComponents, RHFFieldSelection } from "@etiennea20/adr-react/form";

type Picked = RHFFieldSelection<
  IRHFFieldComponents<FieldValues>,
  { RHFTextField: typeof RHFTextField }
>;
```

### `applyApiErrorToForm`

| Champ          | Valeur                                                                  |
| -------------- | ----------------------------------------------------------------------- |
| Catégorie      | `form-core`                                                             |
| Point d'entrée | `@etiennea20/adr-react/form`                                            |
| Statut         | stable                                                                  |
| Depuis         | 0.3.0                                                                   |
| Source         | `src/form-core/apply-api-error-to-form/apply-api-error-to-form.ts`      |
| Tests          | `src/form-core/apply-api-error-to-form/apply-api-error-to-form.test.ts` |

**Signature**

```ts
function applyApiErrorToForm<TValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TValues>,
  options?: IApplyApiErrorOptions,
): boolean;
```

**Description** : reporte une erreur d'API sur un formulaire react-hook-form : chaque problème de `errors[]` est posé sur son champ (`setError(path)`, le chemin pointé est celui de react-hook-form), le reste devient l'erreur globale `SERVER_ERROR_KEY`. À appeler dans le `catch` d'une soumission (le composant `RHFForm` le fait automatiquement). L'erreur globale reçoit le détail (ou le titre) de l'erreur et les problèmes sans champ visible ; elle n'est posée que si l'erreur n'a aucun problème de champ ou s'il en reste d'inaffichables. Toute autre erreur qu'une `ApiRequestError` est ignorée : la fonction renvoie alors `false` pour que l'appelant la traite (ou la relance).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `error` : erreur levée par la requête.
- `setError` : fonction `setError` du formulaire.
- `options` : champs visibles et focus.

**Retour** : `true` si l'erreur était une erreur d'API et a été reportée sur le formulaire.

**Erreurs** : aucune.

**Exemple**

```ts
import { applyApiErrorToForm } from "@etiennea20/adr-react/form";

const onSubmit = async (values: IBookForm) => {
  try {
    await api.post("/books", values);
  } catch (error) {
    if (!applyApiErrorToForm(error, form.setError)) throw error;
  }
};
```

### `IApplyApiErrorOptions`

| Champ          | Valeur                                                                  |
| -------------- | ----------------------------------------------------------------------- |
| Catégorie      | `form-core`                                                             |
| Point d'entrée | `@etiennea20/adr-react/form`                                            |
| Statut         | stable                                                                  |
| Depuis         | 0.3.0                                                                   |
| Source         | `src/form-core/apply-api-error-to-form/apply-api-error-to-form.ts`      |
| Tests          | `src/form-core/apply-api-error-to-form/apply-api-error-to-form.test.ts` |

**Signature**

```ts
interface IApplyApiErrorOptions {
  fields?: readonly string[] | undefined;
  shouldFocus?: boolean | undefined;
}
```

**Description** : options de `applyApiErrorToForm`.

**Paramètres** (membres)

- `fields` (optionnel) : chemins des champs affichés par le formulaire (`"title"`, `"items.0.label"`). Un problème sur un autre chemin rejoint l'erreur globale au lieu d'être posé sur un champ invisible. Par défaut : tout chemin non vide est posé sur son champ.
- `shouldFocus` (optionnel) : donne le focus au premier champ en erreur. Par défaut `true`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IApplyApiErrorOptions } from "@etiennea20/adr-react/form";

const options: IApplyApiErrorOptions = { fields: ["title", "authorName"] };
```

### `SERVER_ERROR_KEY`

| Champ          | Valeur                                                                  |
| -------------- | ----------------------------------------------------------------------- |
| Catégorie      | `form-core`                                                             |
| Point d'entrée | `@etiennea20/adr-react/form`                                            |
| Statut         | stable                                                                  |
| Depuis         | 0.3.0                                                                   |
| Source         | `src/form-core/apply-api-error-to-form/apply-api-error-to-form.ts`      |
| Tests          | `src/form-core/apply-api-error-to-form/apply-api-error-to-form.test.ts` |

**Signature**

```ts
const SERVER_ERROR_KEY: "root.server";
```

**Description** : clé react-hook-form de l'erreur globale posée par `applyApiErrorToForm` : `formState.errors.root?.server`.

**Paramètres** : aucun.

**Retour** : sans objet (constante).

**Erreurs** : aucune.

**Exemple**

```ts
import { SERVER_ERROR_KEY } from "@etiennea20/adr-react/form";

setError(SERVER_ERROR_KEY, { type: "server", message: "Service indisponible" });
```

### `RHFFieldArray`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-core`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-core/rhf-field-array/rhf-field-array.tsx`      |
| Tests          | `src/form-core/rhf-field-array/rhf-field-array.test.tsx` |

**Signature**

```ts
function RHFFieldArray<TValues extends FieldValues, TName extends FieldArrayPath<TValues>>(
  props: IRHFFieldArrayProps<TValues, TName>,
): ReactElement;
```

**Description** : liste de groupes de champs répétés (auteurs d'un livre, lignes d'une commande) : ajout, suppression et message d'erreur de la liste, reliés à `useFieldArray` de react-hook-form. À utiliser pour une liste de longueur variable. Chaque élément est rendu par `renderItem`, avec son index pour composer les chemins des champs ; le bouton de suppression a un nom accessible propre à l'élément. En mode consultation, les boutons d'ajout et de suppression sont masqués.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin de la liste.
- `props` : voir [`IRHFFieldArrayProps`](#irhffieldarrayprops).

**Retour** : la liste et ses boutons.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFFieldArray, RHFTextField } from "@etiennea20/adr-react/form";

<RHFFieldArray
  name="authors"
  label="Auteurs"
  createItem={() => ({ name: "" })}
  minItems={1}
  renderItem={({ index }) => <RHFTextField name={`authors.${index}.name`} label="Nom" />}
/>;
```

### `IRHFFieldArrayItem`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-core`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-core/rhf-field-array/rhf-field-array.tsx`      |
| Tests          | `src/form-core/rhf-field-array/rhf-field-array.test.tsx` |

**Signature**

```ts
interface IRHFFieldArrayItem<TValues extends FieldValues, TName extends FieldArrayPath<TValues>> {
  index: number;
  item: FieldArrayWithId<TValues, TName>;
}
```

**Description** : ce que reçoit `renderItem` pour afficher un élément de `RHFFieldArray`.

**Paramètres** (membres)

- `index` : position de l'élément dans la liste, pour composer les chemins de ses champs (authors.0.name).
- `item` : élément, avec son identifiant stable `id` (à ne pas utiliser comme valeur).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFTextField } from "@etiennea20/adr-react/form";
import type { IRHFFieldArrayItem } from "@etiennea20/adr-react/form";

const render = ({ index }: IRHFFieldArrayItem<IBookForm, "authors">) => (
  <RHFTextField name={`authors.${index}.name`} label="Nom" />
);
```

### `IRHFFieldArrayProps`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-core`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-core/rhf-field-array/rhf-field-array.tsx`      |
| Tests          | `src/form-core/rhf-field-array/rhf-field-array.test.tsx` |

**Signature**

```ts
interface IRHFFieldArrayProps<TValues extends FieldValues, TName extends FieldArrayPath<TValues>> {
  name: TName;
  label: ReactNode;
  createItem: () => FieldArrayItem<TValues, TName>;
  renderItem: (item: IRHFFieldArrayItem<TValues, TName>) => ReactNode;
  control?: Control<TValues> | undefined;
  addLabel?: string | undefined;
  removeLabel?: ((index: number) => string) | undefined;
  minItems?: number | undefined;
  maxItems?: number | undefined;
  emptyText?: ReactNode;
}
```

**Description** : props de `RHFFieldArray`.

**Paramètres** (props)

- `name` : chemin de la liste dans les valeurs du formulaire.
- `label` : titre de la liste (légende du groupe).
- `createItem` : crée la valeur d'un nouvel élément, ajouté par le bouton « Ajouter ».
- `renderItem` : affiche les champs d'un élément.
- `control` (optionnel) : contrôle du formulaire ; facultatif dans un `RHFForm`.
- `addLabel` (optionnel) : libellé du bouton d'ajout. Par défaut : « Ajouter ».
- `removeLabel` (optionnel) : nom accessible du bouton de suppression d'un élément. Par défaut : « Supprimer l'élément n ».
- `minItems` (optionnel) : nombre minimal d'éléments : la suppression est bloquée en dessous. Par défaut 0.
- `maxItems` (optionnel) : nombre maximal d'éléments : l'ajout est bloqué au-delà.
- `emptyText` (optionnel) : texte affiché quand la liste est vide.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFFieldArrayProps } from "@etiennea20/adr-react/form";

const props: IRHFFieldArrayProps<IBookForm, "authors"> = {
  name: "authors",
  label: "Auteurs",
  createItem: () => ({ name: "" }),
  renderItem: ({ index }) => null,
};
```

### `RHFForm`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `form-core`                                |
| Point d'entrée | `@etiennea20/adr-react/form`               |
| Statut         | stable                                     |
| Depuis         | 0.3.0                                      |
| Source         | `src/form-core/rhf-form/rhf-form.tsx`      |
| Tests          | `src/form-core/rhf-form/rhf-form.test.tsx` |

**Signature**

```ts
function RHFForm<TValues extends FieldValues, TOutput = TValues>(
  props: IRHFFormProps<TValues, TOutput>,
): ReactElement;
```

**Description** : formulaire react-hook-form relié au format d'erreur d'API : `RHFFormProvider` (contexte des champs, mode, valeurs par défaut, brouillon) et l'élément `<form>` qui le soumet. À utiliser pour tout formulaire qui enregistre des données : `onSubmit` reçoit les valeurs déjà validées par le schéma ; s'il échoue avec une `ApiRequestError`, chaque problème `errors[].path` est posé sur son champ et le reste devient l'erreur globale (affichée par `RHFError`, avec la référence de l'erreur). Une autre erreur (réseau) donne une erreur globale générique. Les champs n'ont pas besoin de `control` à l'intérieur.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TOutput` (générique) : valeurs transmises à `onSubmit`.
- `props` : voir [`IRHFFormProps`](#irhfformprops).

**Retour** : L'élément `<form>` et son contexte.

**Erreurs** : aucune.

**Exemple**

```tsx
import {
  RHFError,
  RHFForm,
  RHFFormActions,
  RHFSubmitButton,
  RHFTextField,
  standardSchemaResolver,
} from "@etiennea20/adr-react/form";

const form = useForm({ resolver: standardSchemaResolver(createBookSchema), defaultValues });
<RHFForm form={form} onSubmit={(values) => api.post("/books", values)} warnUnsavedChanges>
  <RHFError />
  <RHFTextField name="title" label="Titre" required />
  <RHFFormActions>
    <RHFSubmitButton />
  </RHFFormActions>
</RHFForm>;
```

### `IRHFFormProps`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `form-core`                                |
| Point d'entrée | `@etiennea20/adr-react/form`               |
| Statut         | stable                                     |
| Depuis         | 0.3.0                                      |
| Source         | `src/form-core/rhf-form/rhf-form.tsx`      |
| Tests          | `src/form-core/rhf-form/rhf-form.test.tsx` |

**Signature**

```ts
interface IRHFFormProps<
  TValues extends FieldValues,
  TOutput = TValues,
> extends IRHFFormProviderProps<TValues, TOutput> {
  label?: string | undefined;
  id?: string | undefined;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `RHFForm` : celles de `RHFFormProvider`, et celles de l'élément `<form>`.

**Paramètres** (props)

- `label` (optionnel) : nom accessible du formulaire (`aria-label`), quand aucun titre visible ne le nomme.
- `id` (optionnel) : identifiant HTML du formulaire (pour un bouton de soumission placé ailleurs : `form="…"`).
- `sx` (optionnel) : styles MUI de l'élément `<form>`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFFormProps } from "@etiennea20/adr-react/form";

const props: IRHFFormProps<IBookForm> = { form, onSubmit: createBook, children: null };
```

### `RHFFormActions`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `form-core`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                               |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/form-core/rhf-form-actions/rhf-form-actions.tsx`      |
| Tests          | `src/form-core/rhf-form-actions/rhf-form-actions.test.tsx` |

**Signature**

```ts
function RHFFormActions(props: IRHFFormActionsProps): ReactElement;
```

**Description** : barre d'actions d'un formulaire : boutons alignés en ligne sur grand écran, empilés en pleine largeur sur mobile (≤ 600 px) avec l'action principale en premier, comme le prévoient les conventions d'UI. À placer en fin de `RHFForm`, avec les boutons dans l'ordre de lecture : secondaire puis principal.

**Paramètres** : `props`, voir [`IRHFFormActionsProps`](#irhfformactionsprops).

**Retour** : la barre d'actions.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFFormActions, RHFResetButton, RHFSubmitButton } from "@etiennea20/adr-react/form";

<RHFFormActions>
  <RHFResetButton />
  <RHFSubmitButton />
</RHFFormActions>;
```

### `IRHFFormActionsProps`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `form-core`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                               |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/form-core/rhf-form-actions/rhf-form-actions.tsx`      |
| Tests          | `src/form-core/rhf-form-actions/rhf-form-actions.test.tsx` |

**Signature**

```ts
interface IRHFFormActionsProps {
  children: ReactNode;
  align?: "start" | "end" | "space-between" | undefined;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `RHFFormActions`.

**Paramètres** (props)

- `children` : boutons du formulaire, de l'action secondaire à l'action principale.
- `align` (optionnel) : alignement horizontal sur grand écran. Par défaut : `end` (à droite).
- `sx` (optionnel) : styles MUI de la barre.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFFormActionsProps } from "@etiennea20/adr-react/form";

const props: IRHFFormActionsProps = { align: "space-between", children: null };
```

### `RHFError`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `form-core`                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                 |
| Statut         | stable                                       |
| Depuis         | 0.3.0                                        |
| Source         | `src/form-core/rhf-error/rhf-error.tsx`      |
| Tests          | `src/form-core/rhf-error/rhf-error.test.tsx` |

**Signature**

```ts
function RHFError(props: IRHFErrorProps): ReactElement | null;
```

**Description** : résumé des erreurs d'un formulaire, en tête de celui-ci : erreur globale renvoyée par le serveur (avec sa référence copiable) et, après une soumission, la liste des champs à corriger avec un lien qui place le focus sur chacun. Chaque champ est nommé par son libellé (enregistré par les champs du package dans un `RHFForm` ou un `RHFFormProvider`), sinon par son chemin. À placer au début d'un `RHFForm` : sur un long formulaire, l'utilisateur voit d'un coup ce qui bloque l'enregistrement, et un lecteur d'écran l'annonce (rôle `alert`). N'affiche rien tant qu'il n'y a pas d'erreur.

**Paramètres** : `props`, voir [`IRHFErrorProps`](#irhferrorprops).

**Retour** : L'alerte, ou rien.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFError, RHFForm } from "@etiennea20/adr-react/form";

<RHFForm form={form} onSubmit={save}>
  <RHFError />…
</RHFForm>;
```

### `IRHFErrorProps`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `form-core`                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                 |
| Statut         | stable                                       |
| Depuis         | 0.3.0                                        |
| Source         | `src/form-core/rhf-error/rhf-error.tsx`      |
| Tests          | `src/form-core/rhf-error/rhf-error.test.tsx` |

**Signature**

```ts
interface IRHFErrorProps {
  title?: string | undefined;
  showFieldErrors?: boolean | undefined;
  fieldLabels?: Readonly<Record<string, string>> | undefined;
}
```

**Description** : props de `RHFError`.

**Paramètres** (props)

- `title` (optionnel) : titre de l'alerte. Par défaut : « Le formulaire contient des erreurs ».
- `showFieldErrors` (optionnel) : liste les champs en erreur (après une soumission), chacun avec un lien qui le cible. Par défaut `true`.
- `fieldLabels` (optionnel) : libellés des champs dans la liste, par chemin (`{ "authors.0.name": "Premier auteur" }`). Par défaut : le libellé enregistré par le champ, sinon le chemin.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFErrorProps } from "@etiennea20/adr-react/form";

const props: IRHFErrorProps = { fieldLabels: { title: "Titre" } };
```

### `RHFFormSection`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `form-core`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                               |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/form-core/rhf-form-section/rhf-form-section.tsx`      |
| Tests          | `src/form-core/rhf-form-section/rhf-form-section.test.tsx` |

**Signature**

```ts
function RHFFormSection(props: IRHFFormSectionProps): ReactElement;
```

**Description** : groupe de champs liés (`<fieldset>` et `<legend>`) avec un titre, une explication et une grille de champs responsive. À utiliser pour structurer un long formulaire en blocs (« Identité », « Adresse ») : les lecteurs d'écran annoncent le titre du groupe en entrant dans un champ.

**Paramètres** : `props`, voir [`IRHFFormSectionProps`](#irhfformsectionprops).

**Retour** : le groupe de champs.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFFormSection, RHFTextField } from "@etiennea20/adr-react/form";

<RHFFormSection title="Auteur" description="Tel qu'imprimé sur la couverture." columns={2}>
  <RHFTextField name="firstName" label="Prénom" />
  <RHFTextField name="lastName" label="Nom" />
</RHFFormSection>;
```

### `IRHFFormSectionProps`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `form-core`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                               |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/form-core/rhf-form-section/rhf-form-section.tsx`      |
| Tests          | `src/form-core/rhf-form-section/rhf-form-section.test.tsx` |

**Signature**

```ts
interface IRHFFormSectionProps {
  title: ReactNode;
  description?: ReactNode;
  columns?: 1 | 2 | 3 | undefined;
  disabled?: boolean | undefined;
  children: ReactNode;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `RHFFormSection`.

**Paramètres** (props)

- `title` : titre de la section (légende du groupe, lue par les lecteurs d'écran).
- `description` (optionnel) : texte d'explication sous le titre.
- `columns` (optionnel) : nombre de colonnes de champs sur grand écran (une seule sur mobile). Par défaut 1.
- `disabled` (optionnel) : désactive tous les champs natifs de la section (`<fieldset disabled>`).
- `children` : champs de la section.
- `sx` (optionnel) : styles MUI du groupe.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFFormSectionProps } from "@etiennea20/adr-react/form";

const props: IRHFFormSectionProps = { title: "Auteur", columns: 2, children: null };
```

### `RHFResetButton`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `form-core`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                               |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/form-core/rhf-reset-button/rhf-reset-button.tsx`      |
| Tests          | `src/form-core/rhf-reset-button/rhf-reset-button.test.tsx` |

**Signature**

```ts
function RHFResetButton(props: IRHFResetButtonProps): ReactElement | null;
```

**Description** : bouton secondaire qui rétablit les valeurs initiales du formulaire englobant (ou `values`) et efface ses erreurs. Désactivé tant que le formulaire n'a pas été modifié ou pendant l'envoi. À placer dans un `RHFForm`, à côté de `RHFSubmitButton`.

**Paramètres** : `props`, voir [`IRHFResetButtonProps`](#irhfresetbuttonprops).

**Retour** : le bouton, ou rien en mode consultation (`mode="view"`).

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFResetButton } from "@etiennea20/adr-react/form";

<RHFResetButton>Annuler les modifications</RHFResetButton>;
```

### `IRHFResetButtonProps`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `form-core`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                               |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/form-core/rhf-reset-button/rhf-reset-button.tsx`      |
| Tests          | `src/form-core/rhf-reset-button/rhf-reset-button.test.tsx` |

**Signature**

```ts
interface IRHFResetButtonProps extends Omit<ButtonProps, "type" | "onClick"> {
  children?: ButtonProps["children"];
  values?: FieldValues | undefined;
}
```

**Description** : props de `RHFResetButton` : celles du `Button` de MUI, sauf `type` et `onClick`.

**Paramètres** (props)

- `children` (optionnel) : libellé du bouton. Par défaut : « Réinitialiser ».
- `values` (optionnel) : valeurs à rétablir. Par défaut : les valeurs initiales du formulaire (`defaultValues`).
- et toutes les props du `Button` de MUI, sauf `type` et `onClick`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFResetButtonProps } from "@etiennea20/adr-react/form";

const props: IRHFResetButtonProps = { children: "Annuler les modifications" };
```

### `standardSchemaResolver`

| Champ          | Valeur                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| Catégorie      | `form-core`                                                               |
| Point d'entrée | `@etiennea20/adr-react/form`                                              |
| Statut         | stable                                                                    |
| Depuis         | 0.3.0                                                                     |
| Source         | `src/form-core/standard-schema-resolver/standard-schema-resolver.ts`      |
| Tests          | `src/form-core/standard-schema-resolver/standard-schema-resolver.test.ts` |

**Signature**

```ts
function standardSchemaResolver<TInput extends FieldValues, TOutput = TInput>(
  schema: IStandardSchema<TInput, TOutput>,
): Resolver<TInput, unknown, TOutput>;
```

**Description** : crée un résolveur react-hook-form à partir d'un schéma Standard Schema (zod 4, valibot, arktype…), sans dépendre de `@hookform/resolvers`. À passer à `useForm({ resolver })` : le schéma partagé avec le back (le même `zod` que `ValidBody` d'adr-nest) valide le formulaire côté client, et les valeurs transformées par le schéma sont celles reçues par `onSubmit`. Chaque problème est posé sur son champ (le premier par champ) ; un problème sans chemin devient l'erreur globale `errors.root`.

**Paramètres**

- `TInput` (générique) : valeurs du formulaire (entrée du schéma).
- `TOutput` (générique) : valeurs transmises à la soumission (sortie du schéma).
- `schema` : schéma de validation.

**Retour** : le résolveur.

**Erreurs** : aucune.

**Exemple**

```ts
import { standardSchemaResolver } from "@etiennea20/adr-react/form";

const form = useForm({
  resolver: standardSchemaResolver(createBookSchema),
  defaultValues: { title: "", authorName: "", publishedAt: "" },
});
```

### `IStandardSchemaIssue`

| Champ          | Valeur                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| Catégorie      | `form-core`                                                               |
| Point d'entrée | `@etiennea20/adr-react/form`                                              |
| Statut         | stable                                                                    |
| Depuis         | 0.3.0                                                                     |
| Source         | `src/form-core/standard-schema-resolver/standard-schema-resolver.ts`      |
| Tests          | `src/form-core/standard-schema-resolver/standard-schema-resolver.test.ts` |

**Signature**

```ts
interface IStandardSchemaIssue {
  readonly message: string;
  readonly path?: readonly (PropertyKey | { readonly key: PropertyKey })[] | undefined;
}
```

**Description** : problème renvoyé par un schéma Standard Schema.

**Paramètres** (membres)

- `message` : message lisible du problème.
- `path` (optionnel) : chemin de la valeur en cause (clés ou segments `{ key }`), absent pour la racine.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IStandardSchemaIssue } from "@etiennea20/adr-react/form";

const issue: IStandardSchemaIssue = { message: "Champ requis", path: ["title"] };
```

### `IStandardSchema`

| Champ          | Valeur                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| Catégorie      | `form-core`                                                               |
| Point d'entrée | `@etiennea20/adr-react/form`                                              |
| Statut         | stable                                                                    |
| Depuis         | 0.3.0                                                                     |
| Source         | `src/form-core/standard-schema-resolver/standard-schema-resolver.ts`      |
| Tests          | `src/form-core/standard-schema-resolver/standard-schema-resolver.test.ts` |

**Signature**

```ts
interface IStandardSchema<TInput, TOutput = TInput> {
  readonly "~standard": {
    readonly version: 1;
    readonly vendor: string;
    readonly validate: (
      value: unknown,
    ) => StandardSchemaResult<TOutput> | Promise<StandardSchemaResult<TOutput>>;
    readonly types?: { readonly input: TInput; readonly output: TOutput } | undefined;
  };
}
```

**Description** : schéma conforme à la spécification Standard Schema v1 (zod ≥ 3.24, valibot, arktype…) : seule la partie utilisée par `standardSchemaResolver` est décrite.

**Paramètres**

- `TInput` (générique) : valeurs acceptées par le schéma (valeurs du formulaire).
- `TOutput` (générique) : valeurs produites après validation et transformation.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IStandardSchema } from "@etiennea20/adr-react/form";

const schema: IStandardSchema<{ title: string }> = z.object({ title: z.string() });
```

### `RHFSubmitButton`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-core`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-core/rhf-submit-button/rhf-submit-button.tsx`      |
| Tests          | `src/form-core/rhf-submit-button/rhf-submit-button.test.tsx` |

**Signature**

```ts
function RHFSubmitButton(props: IRHFSubmitButtonProps): ReactElement | null;
```

**Description** : bouton de soumission du formulaire englobant : action principale (aplat d'accent), indicateur de chargement et désactivation pendant l'envoi, pour éviter une double soumission, puis coche et pulsation quand l'envoi a réussi (jamais après un échec). À placer dans un `RHFForm` (ou un `FormProvider`), en général dans `RHFFormActions`. Un seul bouton principal par formulaire.

**Paramètres** : `props`, voir [`IRHFSubmitButtonProps`](#irhfsubmitbuttonprops).

**Retour** : le bouton, ou rien en mode consultation (`mode="view"`).

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFFormActions, RHFResetButton, RHFSubmitButton } from "@etiennea20/adr-react/form";

<RHFFormActions>
  <RHFResetButton />
  <RHFSubmitButton>Créer le livre</RHFSubmitButton>
</RHFFormActions>;
```

### `IRHFSubmitButtonProps`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-core`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-core/rhf-submit-button/rhf-submit-button.tsx`      |
| Tests          | `src/form-core/rhf-submit-button/rhf-submit-button.test.tsx` |

**Signature**

```ts
interface IRHFSubmitButtonProps extends Omit<ButtonProps, "type"> {
  children?: ButtonProps["children"];
  disableWhenPristine?: boolean | undefined;
  confirmSuccess?: boolean | undefined;
  successLabel?: string | undefined;
}
```

**Description** : props de `RHFSubmitButton` : celles du `Button` de MUI, sauf `type` (toujours `submit`).

**Paramètres** (props)

- `children` (optionnel) : libellé du bouton. Par défaut : « Enregistrer ».
- `disableWhenPristine` (optionnel) : désactive le bouton tant que le formulaire n'a pas été modifié. Par défaut `false`.
- `confirmSuccess` (optionnel) : confirme un envoi réussi sur le bouton (coche et pulsation, 1,5 s). Par défaut `true` ; `false` pour un envoi qui n'enregistre rien (recherche, filtre).
- `successLabel` (optionnel) : texte annoncé aux lecteurs d'écran après un envoi réussi. Par défaut : « Enregistré ».
- et toutes les props du `Button` de MUI, sauf `type`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFSubmitButtonProps } from "@etiennea20/adr-react/form";

const props: IRHFSubmitButtonProps = { children: "Créer le livre", disableWhenPristine: true };
```

### `useFormField`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `form-core`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                           |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/form-core/use-form-field/use-form-field.ts`       |
| Tests          | `src/form-core/use-form-field/use-form-field.test.tsx` |

**Signature**

```ts
function useFormField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IFieldBaseProps<TValues, TName>,
): IFormFieldState<TValues, TName>;
```

**Description** : relie un contrôle personnalisé à react-hook-form avec les conventions des champs du package : erreur à la place du texte d'aide, identifiant stable, désactivation propagée (prop ou `fieldDefaults` du formulaire), libellé enregistré pour le résumé `RHFError`. À utiliser pour écrire un champ qui n'existe pas dans le package (sélecteur métier, éditeur) en gardant le même comportement que les autres : il suffit de brancher `field` sur le contrôle et `helperText` sous lui. Appeler d'abord `useRHFFieldProps` pour suivre aussi les autres valeurs par défaut et le mode du formulaire.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IuseFormFieldProps`](#iuseformfieldprops).

**Retour** : L'état du champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { useFormField } from "@etiennea20/adr-react/form";
import type { IFieldBaseProps } from "@etiennea20/adr-react/form";

function IsbnField(props: IFieldBaseProps<IBookForm, "isbn">) {
  const { field, helperText, errorMessage, inputId } = useFormField(props);
  return (
    <TextField
      {...field}
      id={inputId}
      label={props.label}
      error={!!errorMessage}
      helperText={helperText}
    />
  );
}
```

### `IFieldBaseProps`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `form-core`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                           |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/form-core/use-form-field/use-form-field.ts`       |
| Tests          | `src/form-core/use-form-field/use-form-field.test.tsx` |

**Signature**

```ts
interface IFieldBaseProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> {
  name: TName;
  label: ReactNode;
  control?: Control<TValues> | undefined;
  helperText?: ReactNode;
  placeholder?: string | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  readOnly?: boolean | undefined;
  rules?: UseControllerProps<TValues, TName>["rules"];
  id?: string | undefined;
  fullWidth?: boolean | undefined;
  size?: "small" | "medium" | undefined;
  variant?: "outlined" | "filled" | "standard" | undefined;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props communes à tous les champs de formulaire du package (`RHFTextField`, `RHFSelectField`…).

**Paramètres** (props)

- `name` : chemin du champ dans les valeurs du formulaire.
- `label` : libellé visible, qui est aussi le nom accessible du champ.
- `control` (optionnel) : contrôle du formulaire (`form.control`). Facultatif dans un `RHFForm` ou un `FormProvider` : celui du contexte est utilisé.
- `helperText` (optionnel) : texte d'aide sous le champ, remplacé par le message d'erreur quand il y en a une.
- `placeholder` (optionnel) : exemple de saisie affiché dans le champ vide (jamais à la place du libellé).
- `required` (optionnel) : marque le champ comme obligatoire (astérisque et `aria-required`) ; la règle vient du schéma.
- `disabled` (optionnel) : désactive le champ (sa valeur n'est alors pas soumise, comme le fait react-hook-form).
- `readOnly` (optionnel) : rend le champ non modifiable, tout en gardant sa valeur soumise et sélectionnable.
- `rules` (optionnel) : règles de validation react-hook-form, quand le formulaire n'a pas de schéma.
- `id` (optionnel) : identifiant HTML du contrôle. Par défaut : généré.
- `fullWidth` (optionnel) : occupe toute la largeur disponible. Par défaut `true`.
- `size` (optionnel) : taille MUI du champ.
- `variant` (optionnel) : variante MUI des champs de saisie (texte, listes, dates).
- `sx` (optionnel) : styles MUI du champ.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IFieldBaseProps } from "@etiennea20/adr-react/form";

const props: IFieldBaseProps<IBookForm, "title"> = { name: "title", label: "Titre" };
```

### `IFormFieldState`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `form-core`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                           |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/form-core/use-form-field/use-form-field.ts`       |
| Tests          | `src/form-core/use-form-field/use-form-field.test.tsx` |

**Signature**

```ts
interface IFormFieldState<TValues extends FieldValues, TName extends FieldPath<TValues>> {
  field: ControllerRenderProps<TValues, TName>;
  fieldState: ControllerFieldState;
  errorMessage: string | undefined;
  helperText: ReactNode;
  inputId: string;
}
```

**Description** : état d'un champ renvoyé par `useFormField`.

**Paramètres** (membres)

- `field` : valeur et gestionnaires à brancher sur le contrôle (`value`, `onChange`, `onBlur`, `ref`).
- `fieldState` : état de validation du champ (`invalid`, `isTouched`, `isDirty`, `error`).
- `errorMessage` : message d'erreur courant, s'il y en a un.
- `helperText` : texte à afficher sous le champ : l'erreur, sinon le texte d'aide.
- `inputId` : identifiant HTML du contrôle (fourni ou généré).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import { useFormField } from "@etiennea20/adr-react/form";
import type { IFormFieldState } from "@etiennea20/adr-react/form";

const { field, errorMessage }: IFormFieldState<IBookForm, "title"> = useFormField(props);
```

### `useUnsavedChangesWarning`

| Champ          | Valeur                                                                          |
| -------------- | ------------------------------------------------------------------------------- |
| Catégorie      | `form-core`                                                                     |
| Point d'entrée | `@etiennea20/adr-react/form`                                                    |
| Statut         | stable                                                                          |
| Depuis         | 0.3.0                                                                           |
| Source         | `src/form-core/use-unsaved-changes-warning/use-unsaved-changes-warning.ts`      |
| Tests          | `src/form-core/use-unsaved-changes-warning/use-unsaved-changes-warning.test.ts` |

**Signature**

```ts
function useUnsavedChangesWarning(enabled: boolean): void;
```

**Description** : demande confirmation avant de quitter la page (fermeture de l'onglet, rechargement, lien externe) tant que `enabled` vaut `true`, avec la boîte de dialogue native du navigateur. À activer quand un formulaire contient des modifications non enregistrées (`formState.isDirty`), ou passer `warnUnsavedChanges` au composant `RHFForm`. Ne couvre pas la navigation interne d'une application monopage : la bloquer avec le routeur (`useBlocker` de TanStack Router).

**Paramètres**

- `enabled` : active l'avertissement.

**Retour** : aucun.

**Erreurs** : aucune.

**Exemple**

```ts
import { useUnsavedChangesWarning } from "@etiennea20/adr-react/form";

const { isDirty, isSubmitSuccessful } = form.formState;
useUnsavedChangesWarning(isDirty && !isSubmitSuccessful);
```

### `RHFDraftAlert`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-core`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-core/rhf-draft-alert/rhf-draft-alert.tsx`      |
| Tests          | `src/form-core/rhf-draft-alert/rhf-draft-alert.test.tsx` |

**Signature**

```ts
function RHFDraftAlert(props: IRHFDraftAlertProps): ReactElement | null;
```

**Description** : propose de restaurer le brouillon retrouvé d'un formulaire (option `draft` de `RHFForm` ou de `RHFFormProvider`) : message avec la date d'enregistrement, boutons « Restaurer » et « Ignorer ». N'affiche rien quand aucun brouillon n'attend. À placer en haut d'un formulaire long ou saisi en plusieurs fois (fiche d'inscription, description d'un livre), pour qu'un onglet fermé par erreur ne fasse pas perdre la saisie.

**Paramètres** : `props`, voir [`IRHFDraftAlertProps`](#irhfdraftalertprops).

**Retour** : L'alerte, ou rien.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFDraftAlert, RHFForm, RHFTextField } from "@etiennea20/adr-react/form";

<RHFForm form={form} onSubmit={save} draft={{ key: "nouveau-livre" }}>
  <RHFDraftAlert />
  <RHFTextField name="title" label="Titre" />
</RHFForm>;
```

### `IRHFDraftAlertProps`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-core`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-core/rhf-draft-alert/rhf-draft-alert.tsx`      |
| Tests          | `src/form-core/rhf-draft-alert/rhf-draft-alert.test.tsx` |

**Signature**

```ts
interface IRHFDraftAlertProps {
  message?: ReactNode;
  restoreLabel?: string | undefined;
  discardLabel?: string | undefined;
}
```

**Description** : props de `RHFDraftAlert`.

**Paramètres** (props)

- `message` (optionnel) : message. Par défaut : « Un brouillon enregistré le … a été retrouvé. ».
- `restoreLabel` (optionnel) : libellé du bouton de restauration. Par défaut : « Restaurer ».
- `discardLabel` (optionnel) : libellé du bouton qui supprime le brouillon. Par défaut : « Ignorer ».

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFDraftAlertProps } from "@etiennea20/adr-react/form";

const props: IRHFDraftAlertProps = { restoreLabel: "Reprendre ma saisie" };
```

### `RHFFormProvider`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-core`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-core/rhf-form-provider/rhf-form-provider.tsx`      |
| Tests          | `src/form-core/rhf-form-provider/rhf-form-provider.test.tsx` |

**Signature**

```ts
function RHFFormProvider<TValues extends FieldValues, TOutput = TValues>(
  props: IRHFFormProviderProps<TValues, TOutput>,
): ReactElement;
```

**Description** : fournit un formulaire react-hook-form à ses champs (`FormProvider`) avec les fonctionnalités du package : soumission reliée au format d'erreur d'API, mode consultation / édition, valeurs par défaut des champs, brouillon auto-sauvegardé, libellés pour le résumé `RHFError` et alerte avant de quitter la page. À utiliser quand le formulaire n'est pas un simple `<form>` : bouton d'envoi dans les actions d'une fenêtre (`useRHFFormContext().submit`), fiche affichée en consultation puis en édition. Pour un formulaire classique, `RHFForm` l'inclut déjà avec l'élément `<form>`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TOutput` (générique) : valeurs transmises à `onSubmit`.
- `props` : voir [`IRHFFormProviderProps`](#irhfformproviderprops).

**Retour** : le contexte du formulaire autour de `children`.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFFormProvider, RHFTextField } from "@etiennea20/adr-react/form";

<RHFFormProvider form={form} onSubmit={save} mode={isEditing ? "edit" : "view"}>
  <DialogContent>
    <RHFTextField name="title" label="Titre" />
  </DialogContent>
  <DialogActions>
    <SaveButton />
  </DialogActions>
</RHFFormProvider>;
```

### `IRHFFormProviderProps`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-core`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-core/rhf-form-provider/rhf-form-provider.tsx`      |
| Tests          | `src/form-core/rhf-form-provider/rhf-form-provider.test.tsx` |

**Signature**

```ts
interface IRHFFormProviderProps<TValues extends FieldValues, TOutput = TValues> {
  form: UseFormReturn<TValues, unknown, TOutput>;
  onSubmit?: ((values: TOutput) => unknown) | undefined;
  onSuccess?: ((result: unknown, values: TOutput) => void) | undefined;
  onError?: ((error: unknown) => void) | undefined;
  apiErrorFields?: readonly string[] | undefined;
  warnUnsavedChanges?: boolean | undefined;
  mode?: RHFFormMode | undefined;
  fieldDefaults?: IRHFFieldDefaults | undefined;
  draft?: IRHFFormDraftOptions | undefined;
  children: ReactNode;
}
```

**Description** : props de `RHFFormProvider`.

**Paramètres** (props)

- `form` : formulaire créé par `useForm` (avec `standardSchemaResolver` le plus souvent).
- `onSubmit` (optionnel) : appelé avec les valeurs validées. Une promesse rejetée par une `ApiRequestError` est reportée sur les champs (voir `applyApiErrorToForm`).
- `onSuccess` (optionnel) : appelé après une soumission réussie, avec le résultat de `onSubmit` et les valeurs.
- `onError` (optionnel) : appelé avec toute erreur de `onSubmit` (après son report sur le formulaire).
- `apiErrorFields` (optionnel) : chemins des champs affichés, pour que les problèmes d'API sur d'autres chemins rejoignent l'erreur globale. Par défaut : tout chemin est posé sur son champ.
- `warnUnsavedChanges` (optionnel) : demande confirmation avant de quitter la page tant qu'il reste des modifications.
- `mode` (optionnel) : `edit` (par défaut) ou `view` : en consultation, les champs sont en lecture seule, les boutons d'envoi et de réinitialisation sont masqués et rien n'est soumis.
- `fieldDefaults` (optionnel) : valeurs par défaut des champs (taille, variante, largeur, désactivation, lecture seule).
- `draft` (optionnel) : brouillon auto-sauvegardé dans le stockage du navigateur (voir `RHFDraftAlert`).
- `children` : champs, sections et boutons du formulaire.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFFormProviderProps } from "@etiennea20/adr-react/form";

const props: IRHFFormProviderProps<IBookForm> = { form, onSubmit: createBook, children: null };
```

### `RHFFormMode`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `form-core`                                           |
| Point d'entrée | `@etiennea20/adr-react/form`                          |
| Statut         | stable                                                |
| Depuis         | 0.3.0                                                 |
| Source         | `src/form-core/rhf-form-types/rhf-form-types.ts`      |
| Tests          | `src/form-core/rhf-form-types/rhf-form-types.test.ts` |

**Signature**

```ts
type RHFFormMode = "edit" | "view";
```

**Description** : mode d'un formulaire : `edit` (saisie) ou `view` (consultation : tous les champs en lecture seule, boutons d'envoi et de réinitialisation masqués).

**Paramètres** : aucun.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFForm } from "@etiennea20/adr-react/form";
import type { RHFFormMode } from "@etiennea20/adr-react/form";

const mode: RHFFormMode = canEdit ? "edit" : "view";
<RHFForm form={form} onSubmit={save} mode={mode}>
  …
</RHFForm>;
```

### `IRHFFieldDefaults`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `form-core`                                           |
| Point d'entrée | `@etiennea20/adr-react/form`                          |
| Statut         | stable                                                |
| Depuis         | 0.3.0                                                 |
| Source         | `src/form-core/rhf-form-types/rhf-form-types.ts`      |
| Tests          | `src/form-core/rhf-form-types/rhf-form-types.test.ts` |

**Signature**

```ts
interface IRHFFieldDefaults {
  size?: "small" | "medium" | undefined;
  variant?: "outlined" | "filled" | "standard" | undefined;
  fullWidth?: boolean | undefined;
  disabled?: boolean | undefined;
  readOnly?: boolean | undefined;
}
```

**Description** : valeurs par défaut appliquées à tous les champs d'un `RHFFormProvider` ou d'un `RHFForm`. Une prop passée à un champ l'emporte toujours sur la valeur par défaut.

**Paramètres** (membres)

- `size` (optionnel) : taille MUI des champs.
- `variant` (optionnel) : variante MUI des champs de saisie (texte, listes, dates).
- `fullWidth` (optionnel) : occupe toute la largeur disponible. Par défaut `true`.
- `disabled` (optionnel) : désactive tous les champs (leurs valeurs ne sont plus soumises).
- `readOnly` (optionnel) : rend tous les champs non modifiables (le mode `view` le fait aussi).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFForm } from "@etiennea20/adr-react/form";
import type { IRHFFieldDefaults } from "@etiennea20/adr-react/form";

<RHFForm form={form} onSubmit={save} fieldDefaults={{ size: "small", variant: "filled" }}>
  …
</RHFForm>;
```

### `IRHFFormDraftOptions`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `form-core`                                           |
| Point d'entrée | `@etiennea20/adr-react/form`                          |
| Statut         | stable                                                |
| Depuis         | 0.3.0                                                 |
| Source         | `src/form-core/rhf-form-types/rhf-form-types.ts`      |
| Tests          | `src/form-core/rhf-form-types/rhf-form-types.test.ts` |

**Signature**

```ts
interface IRHFFormDraftOptions {
  key: string;
  restore?: "prompt" | "auto" | undefined;
  debounceMs?: number | undefined;
  storage?: Storage | undefined;
}
```

**Description** : options du brouillon auto-sauvegardé d'un formulaire : les valeurs saisies sont gardées dans le stockage du navigateur pendant la saisie, proposées à la restauration au retour sur la page (`RHFDraftAlert`) et effacées après un envoi réussi.

**Paramètres** (membres)

- `key` : clé du brouillon, unique dans l'application (`"livre-42"`). Préfixée par `adr-draft:`.
- `restore` (optionnel) : `prompt` (par défaut) : le brouillon retrouvé attend que l'utilisateur choisisse de le restaurer ; `auto` : il est restauré dès l'affichage du formulaire.
- `debounceMs` (optionnel) : délai d'attente après la dernière saisie avant l'enregistrement, en millisecondes. Par défaut 500.
- `storage` (optionnel) : stockage utilisé. Par défaut `window.localStorage` (`sessionStorage` pour un onglet).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFDraftAlert, RHFForm } from "@etiennea20/adr-react/form";
import type { IRHFFormDraftOptions } from "@etiennea20/adr-react/form";

<RHFForm form={form} onSubmit={save} draft={{ key: "nouveau-livre" }}>
  <RHFDraftAlert />…
</RHFForm>;
```

### `IRHFPendingDraft`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `form-core`                                           |
| Point d'entrée | `@etiennea20/adr-react/form`                          |
| Statut         | stable                                                |
| Depuis         | 0.3.0                                                 |
| Source         | `src/form-core/rhf-form-types/rhf-form-types.ts`      |
| Tests          | `src/form-core/rhf-form-types/rhf-form-types.test.ts` |

**Signature**

```ts
interface IRHFPendingDraft {
  savedAt: string;
  restore: () => void;
  discard: () => void;
}
```

**Description** : brouillon retrouvé dans le stockage, en attente d'une décision de l'utilisateur.

**Paramètres** (membres)

- `savedAt` : date de l'enregistrement du brouillon (ISO 8601).
- `restore` : remplace les valeurs du formulaire par celles du brouillon.
- `discard` : supprime le brouillon sans le restaurer.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import { useRHFFormContext } from "@etiennea20/adr-react/form";
import type { IRHFPendingDraft } from "@etiennea20/adr-react/form";

const { pendingDraft } = useRHFFormContext();
pendingDraft?.restore();
```

### `IRHFFormContext`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `form-core`                                           |
| Point d'entrée | `@etiennea20/adr-react/form`                          |
| Statut         | stable                                                |
| Depuis         | 0.3.0                                                 |
| Source         | `src/form-core/rhf-form-types/rhf-form-types.ts`      |
| Tests          | `src/form-core/rhf-form-types/rhf-form-types.test.ts` |

**Signature**

```ts
interface IRHFFormContext {
  mode: RHFFormMode;
  fieldDefaults: IRHFFieldDefaults;
  pendingDraft: IRHFPendingDraft | undefined;
  submit: (event?: BaseSyntheticEvent) => Promise<void>;
  registerField: (name: string, label: string) => () => void;
  fieldLabel: (name: string) => string | undefined;
}
```

**Description** : contexte d'un `RHFFormProvider`, lu par les champs, les boutons, `RHFError` et `RHFDraftAlert` avec `useRHFFormContext`.

**Paramètres** (membres)

- `mode` : mode du formulaire. `edit` hors d'un `RHFFormProvider`.
- `fieldDefaults` : valeurs par défaut des champs.
- `pendingDraft` : brouillon retrouvé, en attente de restauration ; `undefined` sinon.
- `submit` : valide puis soumet le formulaire (comme le bouton d'envoi), par exemple depuis un bouton placé hors de l'élément `<form>`. Sans effet hors d'un `RHFFormProvider`.
- `registerField` : enregistre le libellé d'un champ (utilisé par `RHFError`). Appelé par `useFormField`.
- `fieldLabel` : libellé enregistré pour un chemin de champ, s'il y en a un.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import { useRHFFormContext } from "@etiennea20/adr-react/form";
import type { IRHFFormContext } from "@etiennea20/adr-react/form";

const { mode, submit } = useRHFFormContext();
<Button onClick={() => void submit()} disabled={mode === "view"}>
  Enregistrer
</Button>;
```

### `useRHFFieldProps`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `form-core`                                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                                     |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/form-core/use-rhf-field-props/use-rhf-field-props.ts`       |
| Tests          | `src/form-core/use-rhf-field-props/use-rhf-field-props.test.tsx` |

**Signature**

```ts
function useRHFFieldProps<TProps extends IRHFFieldDefaults>(props: TProps): TProps;
```

**Description** : applique aux props d'un champ les valeurs par défaut et le mode du formulaire englobant : une prop passée au champ l'emporte sur la valeur par défaut, et le mode `view` rend le champ non modifiable quelles que soient ses props. À appeler en premier dans un champ personnalisé, avant `useFormField`, pour qu'il suive `fieldDefaults` et le mode comme les champs du package.

**Paramètres**

- `TProps` (générique) : props du champ.
- `props` : voir [`IuseRHFFieldPropsProps`](#iuserhffieldpropsprops).

**Retour** : une copie des props, complétée.

**Erreurs** : aucune.

**Exemple**

```tsx
import { useFormField, useRHFFieldProps } from "@etiennea20/adr-react/form";
import type { IFieldBaseProps } from "@etiennea20/adr-react/form";

function IsbnField(rawProps: IFieldBaseProps<IBookForm, "isbn">) {
  const props = useRHFFieldProps(rawProps);
  const state = useFormField(props);
  return (
    <TextField
      {...state.field}
      label={props.label}
      size={props.size}
      slotProps={{ htmlInput: { readOnly: props.readOnly } }}
    />
  );
}
```

### `useRHFFormContext`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `form-core`                                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                                       |
| Statut         | stable                                                             |
| Depuis         | 0.3.0                                                              |
| Source         | `src/form-core/use-rhf-form-context/use-rhf-form-context.ts`       |
| Tests          | `src/form-core/use-rhf-form-context/use-rhf-form-context.test.tsx` |

**Signature**

```ts
function useRHFFormContext(): IRHFFormContext;
```

**Description** : lit le contexte du `RHFFormProvider` (ou du `RHFForm`) englobant : mode, valeurs par défaut des champs, brouillon en attente et soumission. À utiliser dans un composant personnalisé placé dans le formulaire (bouton d'envoi d'une fenêtre, bascule consultation / édition). Hors d'un provider, renvoie un contexte neutre (mode `edit`, aucun défaut, `submit` sans effet) : aucun champ ne casse.

**Paramètres** : aucun.

**Retour** : le contexte du formulaire.

**Erreurs** : aucune.

**Exemple**

```tsx
import { useRHFFormContext } from "@etiennea20/adr-react/form";

function SaveButton() {
  const { mode, submit } = useRHFFormContext();
  if (mode === "view") return null;
  return <Button onClick={() => void submit()}>Enregistrer</Button>;
}
```

## form-choice

Point d'entrée `@etiennea20/adr-react/form` : champs de choix reliés à react-hook-form (liste, cases, boutons radio, curseurs, autocomplétion, étiquettes). Les options suivent [`IFieldOption`](#ifieldoption) ; la valeur enregistrée garde le type de l'option (texte ou nombre).

### `RHFAsyncAutocompleteField`

| Champ          | Valeur                                                                               |
| -------------- | ------------------------------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                                                         |
| Statut         | stable                                                                               |
| Depuis         | 0.3.0                                                                                |
| Source         | `src/form-choice/rhf-async-autocomplete-field/rhf-async-autocomplete-field.tsx`      |
| Tests          | `src/form-choice/rhf-async-autocomplete-field/rhf-async-autocomplete-field.test.tsx` |

**Signature**

```ts
function RHFAsyncAutocompleteField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IRHFAsyncAutocompleteFieldProps<TValues, TName, TValue>): ReactElement;
```

**Description** : champ de choix dont les options sont cherchées sur le serveur au fil de la frappe (anti-rebond, annulation de la requête précédente, indicateur de chargement, message en cas d'échec). La valeur du formulaire est l'option choisie entière (`{ value, label }`), pour afficher son libellé sans recharger. À utiliser pour choisir une ressource parmi beaucoup (livre, adhérent) avec la recherche `q` du contrat de liste. Indépendant du client HTTP : `loadOptions` reçoit la recherche et un `AbortSignal`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `TValue` (générique) : type des valeurs des options.
- `props` : voir [`IRHFAsyncAutocompleteFieldProps`](#irhfasyncautocompletefieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFAsyncAutocompleteField } from "@etiennea20/adr-react/form";

<RHFAsyncAutocompleteField
  name="book"
  label="Livre"
  loadOptions={(q, signal) =>
    searchBooks(q, signal).then((books) => books.map((b) => ({ value: b.id, label: b.title })))
  }
/>;
```

### `OptionsLoader`

| Champ          | Valeur                                                                               |
| -------------- | ------------------------------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                                                         |
| Statut         | stable                                                                               |
| Depuis         | 0.3.0                                                                                |
| Source         | `src/form-choice/rhf-async-autocomplete-field/rhf-async-autocomplete-field.tsx`      |
| Tests          | `src/form-choice/rhf-async-autocomplete-field/rhf-async-autocomplete-field.test.tsx` |

**Signature**

```ts
type OptionsLoader<TValue extends string | number = string | number> = (
  query: string,
  signal: AbortSignal,
) => Promise<IFieldOption<TValue>[]>;
```

**Description** : charge les options correspondant à une recherche.

**Paramètres**

- `TValue` (générique) : type des valeurs des options.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { OptionsLoader } from "@etiennea20/adr-react/form";

const loadAuthors: OptionsLoader = (query, signal) =>
  api.get("/authors", { params: { q: query }, signal }).then((r) => r.data.items.map(toOption));
```

### `IRHFAsyncAutocompleteFieldProps`

| Champ          | Valeur                                                                               |
| -------------- | ------------------------------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                                                         |
| Statut         | stable                                                                               |
| Depuis         | 0.3.0                                                                                |
| Source         | `src/form-choice/rhf-async-autocomplete-field/rhf-async-autocomplete-field.tsx`      |
| Tests          | `src/form-choice/rhf-async-autocomplete-field/rhf-async-autocomplete-field.test.tsx` |

**Signature**

```ts
interface IRHFAsyncAutocompleteFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  loadOptions: OptionsLoader<TValue>;
  debounceMs?: number | undefined;
  minQueryLength?: number | undefined;
  noOptionsText?: string | undefined;
}
```

**Description** : props de `RHFAsyncAutocompleteField`.

**Paramètres** (props)

- `loadOptions` : charge les options d'une recherche ; `signal` annule la requête devenue inutile.
- `debounceMs` (optionnel) : délai sans frappe avant le chargement, en millisecondes. Par défaut 300.
- `minQueryLength` (optionnel) : nombre minimal de caractères avant de chercher. Par défaut 1.
- `noOptionsText` (optionnel) : texte affiché quand la recherche ne trouve rien. Par défaut : « Aucun résultat ».
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFAsyncAutocompleteFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFAsyncAutocompleteFieldProps<ILoanForm> = {
  name: "book",
  label: "Livre",
  loadOptions,
};
```

### `RHFAutocompleteField`

| Champ          | Valeur                                                                   |
| -------------- | ------------------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                                             |
| Statut         | stable                                                                   |
| Depuis         | 0.3.0                                                                    |
| Source         | `src/form-choice/rhf-autocomplete-field/rhf-autocomplete-field.tsx`      |
| Tests          | `src/form-choice/rhf-autocomplete-field/rhf-autocomplete-field.test.tsx` |

**Signature**

```ts
function RHFAutocompleteField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IRHFAutocompleteFieldProps<TValues, TName, TValue>): ReactElement;
```

**Description** : champ de choix avec recherche dans une liste connue d'options : la liste se filtre au fil de la frappe ; la valeur du formulaire est celle de l'option choisie (`null` sans choix). À utiliser pour une longue liste d'options déjà chargées (pays, catégories). Options à chercher sur le serveur : `RHFAsyncAutocompleteField` ; valeurs libres : `RHFTagsField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `TValue` (générique) : type des valeurs des options.
- `props` : voir [`IRHFAutocompleteFieldProps`](#irhfautocompletefieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFAutocompleteField } from "@etiennea20/adr-react/form";

<RHFAutocompleteField name="countryCode" label="Pays" options={countryOptions} />;
```

### `IRHFAutocompleteFieldProps`

| Champ          | Valeur                                                                   |
| -------------- | ------------------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                                             |
| Statut         | stable                                                                   |
| Depuis         | 0.3.0                                                                    |
| Source         | `src/form-choice/rhf-autocomplete-field/rhf-autocomplete-field.tsx`      |
| Tests          | `src/form-choice/rhf-autocomplete-field/rhf-autocomplete-field.test.tsx` |

**Signature**

```ts
interface IRHFAutocompleteFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  options: readonly IFieldOption<TValue>[];
  noOptionsText?: string | undefined;
}
```

**Description** : props de `RHFAutocompleteField`.

**Paramètres** (props)

- `options` : options proposées, filtrées au fil de la frappe.
- `noOptionsText` (optionnel) : texte affiché quand aucune option ne correspond. Par défaut : « Aucun résultat ».
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFAutocompleteFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFAutocompleteFieldProps<IBookForm> = {
  name: "countryCode",
  label: "Pays",
  options: [],
};
```

### `RHFCheckboxField`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                                     |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/form-choice/rhf-checkbox-field/rhf-checkbox-field.tsx`      |
| Tests          | `src/form-choice/rhf-checkbox-field/rhf-checkbox-field.test.tsx` |

**Signature**

```ts
function RHFCheckboxField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFCheckboxFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : case à cocher unique dont la valeur est un booléen, avec son libellé cliquable et son texte d'aide (remplacé par l'erreur). À utiliser pour une acceptation ou une option à cocher, en particulier quand la case doit être cochée pour envoyer (règle `z.literal(true)` dans le schéma). Pour un réglage appliqué immédiatement : `RHFSwitchField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFCheckboxFieldProps`](#irhfcheckboxfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFCheckboxField } from "@etiennea20/adr-react/form";

<RHFCheckboxField name="terms" label="J'accepte le règlement de la bibliothèque" required />;
```

### `IRHFCheckboxFieldProps`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                                     |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/form-choice/rhf-checkbox-field/rhf-checkbox-field.tsx`      |
| Tests          | `src/form-choice/rhf-checkbox-field/rhf-checkbox-field.test.tsx` |

**Signature**

```ts
type IRHFCheckboxFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;
```

**Description** : props de `RHFCheckboxField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFCheckboxFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFCheckboxFieldProps<ISignUpForm> = {
  name: "terms",
  label: "J'accepte le règlement",
};
```

### `RHFCheckboxGroupField`

| Champ          | Valeur                                                                       |
| -------------- | ---------------------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                                                 |
| Statut         | stable                                                                       |
| Depuis         | 0.3.0                                                                        |
| Source         | `src/form-choice/rhf-checkbox-group-field/rhf-checkbox-group-field.tsx`      |
| Tests          | `src/form-choice/rhf-checkbox-group-field/rhf-checkbox-group-field.test.tsx` |

**Signature**

```ts
function RHFCheckboxGroupField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IRHFCheckboxGroupFieldProps<TValues, TName, TValue>): ReactElement;
```

**Description** : groupe de cases à cocher (`fieldset` nommé par le libellé) dont la valeur est le tableau des options cochées, dans l'ordre des options. À utiliser pour plusieurs choix parmi peu d'options (jusqu'à 7 environ), toutes visibles. Plus d'options : `RHFMultiSelectField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `TValue` (générique) : type des valeurs des options.
- `props` : voir [`IRHFCheckboxGroupFieldProps`](#irhfcheckboxgroupfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFCheckboxGroupField } from "@etiennea20/adr-react/form";

<RHFCheckboxGroupField name="channels" label="Prévenir par" options={channelOptions} row />;
```

### `IRHFCheckboxGroupFieldProps`

| Champ          | Valeur                                                                       |
| -------------- | ---------------------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                                                 |
| Statut         | stable                                                                       |
| Depuis         | 0.3.0                                                                        |
| Source         | `src/form-choice/rhf-checkbox-group-field/rhf-checkbox-group-field.tsx`      |
| Tests          | `src/form-choice/rhf-checkbox-group-field/rhf-checkbox-group-field.test.tsx` |

**Signature**

```ts
interface IRHFCheckboxGroupFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  options: readonly IFieldOption<TValue>[];
  row?: boolean | undefined;
}
```

**Description** : props de `RHFCheckboxGroupField`.

**Paramètres** (props)

- `options` : options proposées, une case chacune.
- `row` (optionnel) : cases sur une ligne plutôt qu'en colonne.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFCheckboxGroupFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFCheckboxGroupFieldProps<IMemberForm> = {
  name: "channels",
  label: "Canaux",
  options: [],
};
```

### `IFieldOption`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `form-choice`                                       |
| Point d'entrée | `@etiennea20/adr-react/form`                        |
| Statut         | stable                                              |
| Depuis         | 0.3.0                                               |
| Source         | `src/form-choice/field-option/field-option.ts`      |
| Tests          | `src/form-choice/field-option/field-option.test.ts` |

**Signature**

```ts
interface IFieldOption<TValue extends string | number = string> {
  value: TValue;
  label: string;
  disabled?: boolean | undefined;
  description?: string | undefined;
}
```

**Description** : option d'un champ de choix (`RHFSelectField`, `RHFRadioGroupField`, `RHFAutocompleteField`…).

**Paramètres** (membres)

- `value` : valeur enregistrée dans le formulaire.
- `label` : libellé affiché, aussi utilisé comme nom accessible.
- `disabled` (optionnel) : option visible mais non sélectionnable.
- `description` (optionnel) : précision affichée sous le libellé (cases et boutons radio).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IFieldOption } from "@etiennea20/adr-react/form";

const options: IFieldOption[] = [
  { value: "available", label: "Disponible" },
  { value: "loaned", label: "Emprunté", description: "Hors du rayon" },
];
```

### `RHFMultiSelectField`

| Champ          | Valeur                                                                   |
| -------------- | ------------------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                                             |
| Statut         | stable                                                                   |
| Depuis         | 0.3.0                                                                    |
| Source         | `src/form-choice/rhf-multi-select-field/rhf-multi-select-field.tsx`      |
| Tests          | `src/form-choice/rhf-multi-select-field/rhf-multi-select-field.test.tsx` |

**Signature**

```ts
function RHFMultiSelectField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IRHFMultiSelectFieldProps<TValues, TName, TValue>): ReactElement;
```

**Description** : liste déroulante à choix multiple, valeurs choisies affichées en pastilles ; la valeur du formulaire est un tableau (vide si rien n'est choisi), dans l'ordre des options. À utiliser pour plusieurs valeurs parmi une dizaine d'options connues. Moins : `RHFCheckboxGroupField` (toutes visibles) ; valeurs libres : `RHFTagsField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `TValue` (générique) : type des valeurs des options.
- `props` : voir [`IRHFMultiSelectFieldProps`](#irhfmultiselectfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFMultiSelectField } from "@etiennea20/adr-react/form";

<RHFMultiSelectField name="genres" label="Genres" options={genreOptions} />;
```

### `IRHFMultiSelectFieldProps`

| Champ          | Valeur                                                                   |
| -------------- | ------------------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                                             |
| Statut         | stable                                                                   |
| Depuis         | 0.3.0                                                                    |
| Source         | `src/form-choice/rhf-multi-select-field/rhf-multi-select-field.tsx`      |
| Tests          | `src/form-choice/rhf-multi-select-field/rhf-multi-select-field.test.tsx` |

**Signature**

```ts
interface IRHFMultiSelectFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  options: readonly IFieldOption<TValue>[];
}
```

**Description** : props de `RHFMultiSelectField`.

**Paramètres** (props)

- `options` : options proposées.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFMultiSelectFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFMultiSelectFieldProps<IBookForm> = {
  name: "genres",
  label: "Genres",
  options: [],
};
```

### `RHFRadioGroupField`

| Champ          | Valeur                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                          |
| Point d'entrée | `@etiennea20/adr-react/form`                                           |
| Statut         | stable                                                                 |
| Depuis         | 0.3.0                                                                  |
| Source         | `src/form-choice/rhf-radio-group-field/rhf-radio-group-field.tsx`      |
| Tests          | `src/form-choice/rhf-radio-group-field/rhf-radio-group-field.test.tsx` |

**Signature**

```ts
function RHFRadioGroupField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IRHFRadioGroupFieldProps<TValues, TName, TValue>): ReactElement;
```

**Description** : groupe de boutons radio (`fieldset` nommé par le libellé, navigation aux flèches) dont la valeur est celle de l'option choisie (type texte ou nombre conservé), `null` sans choix. À utiliser pour un choix parmi peu d'options (2 à 6) qu'il faut voir toutes, avec une précision éventuelle sous chacune. Plus d'options : `RHFSelectField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `TValue` (générique) : type des valeurs des options.
- `props` : voir [`IRHFRadioGroupFieldProps`](#irhfradiogroupfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFRadioGroupField } from "@etiennea20/adr-react/form";

<RHFRadioGroupField
  name="duration"
  label="Durée du prêt"
  options={[
    { value: 14, label: "2 semaines" },
    { value: 28, label: "4 semaines" },
  ]}
/>;
```

### `IRHFRadioGroupFieldProps`

| Champ          | Valeur                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                          |
| Point d'entrée | `@etiennea20/adr-react/form`                                           |
| Statut         | stable                                                                 |
| Depuis         | 0.3.0                                                                  |
| Source         | `src/form-choice/rhf-radio-group-field/rhf-radio-group-field.tsx`      |
| Tests          | `src/form-choice/rhf-radio-group-field/rhf-radio-group-field.test.tsx` |

**Signature**

```ts
interface IRHFRadioGroupFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  options: readonly IFieldOption<TValue>[];
  row?: boolean | undefined;
}
```

**Description** : props de `RHFRadioGroupField`.

**Paramètres** (props)

- `options` : options proposées, un bouton radio chacune.
- `row` (optionnel) : boutons sur une ligne plutôt qu'en colonne.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFRadioGroupFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFRadioGroupFieldProps<ILoanForm> = {
  name: "duration",
  label: "Durée",
  options: [],
};
```

### `RHFRangeSliderField`

| Champ          | Valeur                                                                   |
| -------------- | ------------------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                                             |
| Statut         | stable                                                                   |
| Depuis         | 0.3.0                                                                    |
| Source         | `src/form-choice/rhf-range-slider-field/rhf-range-slider-field.tsx`      |
| Tests          | `src/form-choice/rhf-range-slider-field/rhf-range-slider-field.test.tsx` |

**Signature**

```ts
function RHFRangeSliderField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFRangeSliderFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : curseur à deux poignées dont la valeur est un intervalle `[minimum, maximum]` (les poignées ne se croisent pas, avec un écart minimal facultatif), chaque poignée ayant son nom accessible. À utiliser pour un filtre d'intervalle aux bornes connues (prix, années, pages).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFRangeSliderFieldProps`](#irhfrangesliderfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFRangeSliderField } from "@etiennea20/adr-react/form";

<RHFRangeSliderField
  name="years"
  label="Années de parution"
  min={1800}
  max={2026}
  minDistance={10}
/>;
```

### `IRHFRangeSliderFieldProps`

| Champ          | Valeur                                                                   |
| -------------- | ------------------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                                             |
| Statut         | stable                                                                   |
| Depuis         | 0.3.0                                                                    |
| Source         | `src/form-choice/rhf-range-slider-field/rhf-range-slider-field.tsx`      |
| Tests          | `src/form-choice/rhf-range-slider-field/rhf-range-slider-field.test.tsx` |

**Signature**

```ts
interface IRHFRangeSliderFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
  minDistance?: number | undefined;
  formatValue?: ((value: number) => string) | undefined;
  thumbLabels?: readonly [string, string] | undefined;
}
```

**Description** : props de `RHFRangeSliderField`.

**Paramètres** (props)

- `min` (optionnel) : valeur minimale. Par défaut 0.
- `max` (optionnel) : valeur maximale. Par défaut 100.
- `step` (optionnel) : pas entre deux valeurs. Par défaut 1.
- `minDistance` (optionnel) : écart minimal entre les deux bornes choisies. Par défaut 0.
- `formatValue` (optionnel) : texte d'une valeur (bulle et lecteurs d'écran). Par défaut : le nombre.
- `thumbLabels` (optionnel) : noms accessibles des deux poignées. Par défaut : « Minimum » et « Maximum ».
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFRangeSliderFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFRangeSliderFieldProps<IFilters> = {
  name: "years",
  label: "Parution",
  min: 1800,
  max: 2026,
};
```

### `RHFRatingField`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-choice/rhf-rating-field/rhf-rating-field.tsx`      |
| Tests          | `src/form-choice/rhf-rating-field/rhf-rating-field.test.tsx` |

**Signature**

```ts
function RHFRatingField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFRatingFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : note par étoiles dont la valeur est un nombre (`null` sans note) : chaque étoile est un bouton radio nommé (« 3 étoiles »), au clavier comme à la souris. À utiliser pour un avis ou une évaluation sur une échelle courte.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFRatingFieldProps`](#irhfratingfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFRatingField } from "@etiennea20/adr-react/form";

<RHFRatingField name="stars" label="Votre note" precision={0.5} />;
```

### `IRHFRatingFieldProps`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-choice/rhf-rating-field/rhf-rating-field.tsx`      |
| Tests          | `src/form-choice/rhf-rating-field/rhf-rating-field.test.tsx` |

**Signature**

```ts
interface IRHFRatingFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  max?: number | undefined;
  precision?: number | undefined;
}
```

**Description** : props de `RHFRatingField`.

**Paramètres** (props)

- `max` (optionnel) : note maximale (nombre d'étoiles). Par défaut 5.
- `precision` (optionnel) : précision de la note (`0.5` pour des demi-étoiles). Par défaut 1.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFRatingFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFRatingFieldProps<IReviewForm> = { name: "stars", label: "Note" };
```

### `RHFSelectField`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-choice/rhf-select-field/rhf-select-field.tsx`      |
| Tests          | `src/form-choice/rhf-select-field/rhf-select-field.test.tsx` |

**Signature**

```ts
function RHFSelectField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IRHFSelectFieldProps<TValues, TName, TValue>): ReactElement;
```

**Description** : liste déroulante d'une valeur parmi des options connues (texte ou nombre, type conservé), reliée à react-hook-form ; `null` quand rien n'est choisi. À utiliser pour 5 à 15 options. Moins : `RHFRadioGroupField` (toutes visibles) ; davantage ou avec recherche : `RHFAutocompleteField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `TValue` (générique) : type des valeurs des options.
- `props` : voir [`IRHFSelectFieldProps`](#irhfselectfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFSelectField } from "@etiennea20/adr-react/form";

<RHFSelectField
  name="status"
  label="Statut"
  emptyLabel="Tous"
  options={[
    { value: "available", label: "Disponible" },
    { value: "loaned", label: "Emprunté" },
  ]}
/>;
```

### `IRHFSelectFieldProps`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-choice/rhf-select-field/rhf-select-field.tsx`      |
| Tests          | `src/form-choice/rhf-select-field/rhf-select-field.test.tsx` |

**Signature**

```ts
interface IRHFSelectFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  options: readonly IFieldOption<TValue>[];
  emptyLabel?: string | undefined;
}
```

**Description** : props de `RHFSelectField`.

**Paramètres** (props)

- `options` : options proposées.
- `emptyLabel` (optionnel) : libellé d'une première option vide, qui enregistre `null` (« Aucun »). Sans elle, pas de retour à vide.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFSelectFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFSelectFieldProps<IBookForm> = { name: "status", label: "Statut", options: [] };
```

### `RHFSliderField`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-choice/rhf-slider-field/rhf-slider-field.tsx`      |
| Tests          | `src/form-choice/rhf-slider-field/rhf-slider-field.test.tsx` |

**Signature**

```ts
function RHFSliderField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFSliderFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : curseur d'une valeur numérique entre deux bornes, avec la valeur affichée dans une bulle et annoncée en texte (`aria-valuetext`), relié à react-hook-form. À utiliser quand une valeur approximative suffit et que les bornes sont connues (note, volume, seuil). Pour une valeur précise : `RHFNumberField` ; pour un intervalle : `RHFRangeSliderField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFSliderFieldProps`](#irhfsliderfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFSliderField } from "@etiennea20/adr-react/form";

<RHFSliderField
  name="maxPages"
  label="Pages au plus"
  max={1000}
  step={50}
  formatValue={(v) => `${v} pages`}
/>;
```

### `IRHFSliderFieldProps`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-choice/rhf-slider-field/rhf-slider-field.tsx`      |
| Tests          | `src/form-choice/rhf-slider-field/rhf-slider-field.test.tsx` |

**Signature**

```ts
interface IRHFSliderFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
  marks?: boolean | readonly { value: number; label?: string }[] | undefined;
  formatValue?: ((value: number) => string) | undefined;
}
```

**Description** : props de `RHFSliderField`.

**Paramètres** (props)

- `min` (optionnel) : valeur minimale. Par défaut 0.
- `max` (optionnel) : valeur maximale. Par défaut 100.
- `step` (optionnel) : pas entre deux valeurs. Par défaut 1.
- `marks` (optionnel) : graduations : `true` pour une par pas, ou une liste de valeurs avec un libellé facultatif.
- `formatValue` (optionnel) : texte d'une valeur, affiché dans la bulle et lu par les lecteurs d'écran (« 300 pages »). Par défaut : le nombre.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFSliderFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFSliderFieldProps<IFilters> = {
  name: "maxPages",
  label: "Pages au plus",
  min: 0,
  max: 1000,
};
```

### `RHFSwitchField`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-choice/rhf-switch-field/rhf-switch-field.tsx`      |
| Tests          | `src/form-choice/rhf-switch-field/rhf-switch-field.test.tsx` |

**Signature**

```ts
function RHFSwitchField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFSwitchFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : interrupteur dont la valeur est un booléen, avec son libellé cliquable et son texte d'aide. À utiliser pour activer ou désactiver un réglage (« Recevoir les rappels par e-mail »). Pour une acceptation qui conditionne l'envoi : `RHFCheckboxField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFSwitchFieldProps`](#irhfswitchfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFSwitchField } from "@etiennea20/adr-react/form";

<RHFSwitchField name="reminders" label="Recevoir les rappels par e-mail" />;
```

### `IRHFSwitchFieldProps`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-choice/rhf-switch-field/rhf-switch-field.tsx`      |
| Tests          | `src/form-choice/rhf-switch-field/rhf-switch-field.test.tsx` |

**Signature**

```ts
type IRHFSwitchFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;
```

**Description** : props de `RHFSwitchField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFSwitchFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFSwitchFieldProps<IMemberForm> = { name: "reminders", label: "Rappels par e-mail" };
```

### `RHFTagsField`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-choice`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-choice/rhf-tags-field/rhf-tags-field.tsx`      |
| Tests          | `src/form-choice/rhf-tags-field/rhf-tags-field.test.tsx` |

**Signature**

```ts
function RHFTagsField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFTagsFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : saisie d'étiquettes libres (mots-clés) affichées en pastilles, avec suggestions facultatives : Entrée valide une étiquette, Retour arrière supprime la dernière. La valeur du formulaire est un tableau de textes, sans doublon. À utiliser pour des valeurs libres multiples. Choix parmi une liste fermée : `RHFMultiSelectField` ou `RHFCheckboxGroupField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFTagsFieldProps`](#irhftagsfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFTagsField } from "@etiennea20/adr-react/form";

<RHFTagsField
  name="keywords"
  label="Mots-clés"
  suggestions={["roman", "science-fiction"]}
  maxTags={5}
/>;
```

### `IRHFTagsFieldProps`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-choice`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-choice/rhf-tags-field/rhf-tags-field.tsx`      |
| Tests          | `src/form-choice/rhf-tags-field/rhf-tags-field.test.tsx` |

**Signature**

```ts
interface IRHFTagsFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  suggestions?: readonly string[] | undefined;
  maxTags?: number | undefined;
}
```

**Description** : props de `RHFTagsField`.

**Paramètres** (props)

- `suggestions` (optionnel) : valeurs proposées en complément de la saisie libre.
- `maxTags` (optionnel) : nombre maximal d'étiquettes : la saisie est bloquée au-delà.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFTagsFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFTagsFieldProps<IBookForm> = {
  name: "keywords",
  label: "Mots-clés",
  suggestions: [],
};
```

### `RHFToggleButtonField`

| Champ          | Valeur                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                                               |
| Statut         | stable                                                                     |
| Depuis         | 0.3.0                                                                      |
| Source         | `src/form-choice/rhf-toggle-button-field/rhf-toggle-button-field.tsx`      |
| Tests          | `src/form-choice/rhf-toggle-button-field/rhf-toggle-button-field.test.tsx` |

**Signature**

```ts
function RHFToggleButtonField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IRHFToggleButtonFieldProps<TValues, TName, TValue>): ReactElement;
```

**Description** : groupe de boutons à bascule (contrôle segmenté) : choix unique ou multiple parmi quelques options courtes, chaque bouton annonçant son état (`aria-pressed`). À utiliser pour un réglage d'affichage ou un filtre rapide (format, période). Pour un choix de saisie classique : `RHFRadioGroupField` ou `RHFCheckboxGroupField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `TValue` (générique) : type des valeurs des options.
- `props` : voir [`IRHFToggleButtonFieldProps`](#irhftogglebuttonfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFToggleButtonField } from "@etiennea20/adr-react/form";

<RHFToggleButtonField
  name="format"
  label="Format"
  required
  options={[
    { value: "paper", label: "Papier" },
    { value: "ebook", label: "Numérique" },
  ]}
/>;
```

### `IRHFToggleButtonFieldProps`

| Champ          | Valeur                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                                               |
| Statut         | stable                                                                     |
| Depuis         | 0.3.0                                                                      |
| Source         | `src/form-choice/rhf-toggle-button-field/rhf-toggle-button-field.tsx`      |
| Tests          | `src/form-choice/rhf-toggle-button-field/rhf-toggle-button-field.test.tsx` |

**Signature**

```ts
interface IRHFToggleButtonFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  options: readonly IFieldOption<TValue>[];
  multiple?: boolean | undefined;
  required?: boolean | undefined;
}
```

**Description** : props de `RHFToggleButtonField`.

**Paramètres** (props)

- `options` : options proposées, un bouton chacune.
- `multiple` (optionnel) : plusieurs boutons actifs à la fois : la valeur est alors un tableau. Par défaut `false`.
- `required` (optionnel) : empêche de désactiver le bouton actif (un choix reste toujours fait). Par défaut `false`.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).
- note : `required` empêche ici de désactiver le bouton actif (un choix reste toujours fait).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFToggleButtonFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFToggleButtonFieldProps<IFilters> = {
  name: "format",
  label: "Format",
  options: [],
};
```

## form-date

Point d'entrée `@etiennea20/adr-react/form-date` (en plus : `@mui/x-date-pickers` ≥ 9 et `dayjs`) : champs de date et d'heure en français. Valeurs en texte : `AAAA-MM-JJ` (date), `HH:mm` (heure), ISO 8601 avec décalage (date-heure), comme le contrat de liste.

### `createRHFDateFields`

| Champ          | Valeur                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| Catégorie      | `form-date`                                                            |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                      |
| Statut         | stable                                                                 |
| Depuis         | 0.4.0                                                                  |
| Source         | `src/form-date/create-rhf-date-fields/create-rhf-date-fields.ts`       |
| Tests          | `src/form-date/create-rhf-date-fields/create-rhf-date-fields.test.tsx` |

**Signature**

```ts
function createRHFDateFields<TValues extends FieldValues>(): <TPicked extends object>(
  fields: RHFFieldSelection<IRHFDateFieldComponents<FieldValues>, TPicked>,
) => Pick<IRHFDateFieldComponents<TValues>, keyof TPicked & keyof IRHFDateFieldComponents<TValues>>;
```

**Description** : crée des champs de date typés une seule fois par les valeurs du formulaire : équivalent de `createRHFFields` (sous-chemin `/form`) pour les champs de `/form-date`. À utiliser à côté de `createRHFFields` dans un module de formulaire qui contient des dates ; on passe seulement les champs utilisés, renvoyés tels quels avec un type où `name` n'accepte que les chemins du formulaire.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.

**Retour** : une fonction qui reçoit les champs de date à typer et les renvoie typés.

**Erreurs** : aucune.

**Exemple**

```tsx
import { createRHFDateFields, RHFDatePickerField } from "@etiennea20/adr-react/form-date";

const { RHFDatePickerField: DateField } = createRHFDateFields<ITodoFormValues>()({
  RHFDatePickerField,
});

<DateField name="dueDate" label="Échéance" />;
```

### `IRHFDateFieldComponents`

| Champ          | Valeur                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| Catégorie      | `form-date`                                                            |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                      |
| Statut         | stable                                                                 |
| Depuis         | 0.4.0                                                                  |
| Source         | `src/form-date/create-rhf-date-fields/create-rhf-date-fields.ts`       |
| Tests          | `src/form-date/create-rhf-date-fields/create-rhf-date-fields.test.tsx` |

**Signature**

```ts
interface IRHFDateFieldComponents<TValues extends FieldValues> {
  RHFDatePickerField: <TName extends FieldPath<TValues>>(
    props: IRHFDatePickerFieldProps<TValues, TName>,
  ) => ReactElement;
  // … de même pour RHFDateRangePickerField, RHFDateTimePickerField et RHFTimePickerField.
}
```

**Description** : champs de date du sous-chemin `@etiennea20/adr-react/form-date`, typés par les valeurs d'un formulaire : `name` n'accepte que les chemins de `TValues`. Type de retour de `createRHFDateFields`.

**Paramètres** (membres)

- `RHFDatePickerField`, `RHFDateRangePickerField`, `RHFDateTimePickerField`, `RHFTimePickerField` : le champ du même nom, typé par le formulaire.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IRHFDateFieldComponents } from "@etiennea20/adr-react/form-date";

type DueDateField = IRHFDateFieldComponents<ITodoFormValues>["RHFDatePickerField"];
```

### `DateLocalizationProvider`

| Champ          | Valeur                                                                         |
| -------------- | ------------------------------------------------------------------------------ |
| Catégorie      | `form-date`                                                                    |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                              |
| Statut         | stable                                                                         |
| Depuis         | 0.3.0                                                                          |
| Source         | `src/form-date/date-localization-provider/date-localization-provider.tsx`      |
| Tests          | `src/form-date/date-localization-provider/date-localization-provider.test.tsx` |

**Signature**

```ts
function DateLocalizationProvider(props: IDateLocalizationProviderProps): ReactElement;
```

**Description** : configure les sélecteurs de date de MUI X en français avec dayjs : format JJ/MM/AAAA, semaine commençant le lundi, 24 heures, textes et annonces des lecteurs d'écran en français. Les champs de date du package (`RHFDatePickerField`…) l'incluent déjà : ce fournisseur ne sert qu'à utiliser directement les composants de `@mui/x-date-pickers` (calendrier, horloge) avec les mêmes réglages. À placer une fois, autour de l'application ou de la page.

**Paramètres** : `props`, voir [`IDateLocalizationProviderProps`](#idatelocalizationproviderprops).

**Retour** : les enfants, avec la localisation des dates.

**Erreurs** : aucune.

**Exemple**

```tsx
import { DateLocalizationProvider } from "@etiennea20/adr-react/form-date";

<DateLocalizationProvider>
  <DateCalendar />
</DateLocalizationProvider>;
```

### `IDateLocalizationProviderProps`

| Champ          | Valeur                                                                         |
| -------------- | ------------------------------------------------------------------------------ |
| Catégorie      | `form-date`                                                                    |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                              |
| Statut         | stable                                                                         |
| Depuis         | 0.3.0                                                                          |
| Source         | `src/form-date/date-localization-provider/date-localization-provider.tsx`      |
| Tests          | `src/form-date/date-localization-provider/date-localization-provider.test.tsx` |

**Signature**

```ts
interface IDateLocalizationProviderProps {
  children: ReactNode;
}
```

**Description** : props de `DateLocalizationProvider`.

**Paramètres** (props)

- `children` : composants qui utilisent les sélecteurs de date de MUI.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IDateLocalizationProviderProps } from "@etiennea20/adr-react/form-date";

const props: IDateLocalizationProviderProps = { children: <App /> };
```

### `RHFDatePickerField`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `form-date`                                                          |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                    |
| Statut         | stable                                                               |
| Depuis         | 0.3.0                                                                |
| Source         | `src/form-date/rhf-date-picker-field/rhf-date-picker-field.tsx`      |
| Tests          | `src/form-date/rhf-date-picker-field/rhf-date-picker-field.test.tsx` |

**Signature**

```ts
function RHFDatePickerField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFDatePickerFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de date (saisie JJ/MM/AAAA au clavier ou calendrier) dont la valeur est le texte ISO `AAAA-MM-JJ` du contrat de liste, ou `null` si vide ou incomplet. Les dates hors bornes ou invalides sont signalées sous le champ pendant la saisie. À utiliser pour toute date sans heure (parution, naissance, échéance). En français, semaine commençant le lundi, sans configuration (localisation incluse).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFDatePickerFieldProps`](#irhfdatepickerfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFDatePickerField } from "@etiennea20/adr-react/form-date";

<RHFDatePickerField name="publishedAt" label="Date de parution" disableFuture required />;
```

### `IRHFDatePickerFieldProps`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `form-date`                                                          |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                    |
| Statut         | stable                                                               |
| Depuis         | 0.3.0                                                                |
| Source         | `src/form-date/rhf-date-picker-field/rhf-date-picker-field.tsx`      |
| Tests          | `src/form-date/rhf-date-picker-field/rhf-date-picker-field.test.tsx` |

**Signature**

```ts
interface IRHFDatePickerFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  minDate?: string | undefined;
  maxDate?: string | undefined;
  disablePast?: boolean | undefined;
  disableFuture?: boolean | undefined;
  views?: readonly ("year" | "month" | "day")[] | undefined;
}
```

**Description** : props de `RHFDatePickerField`.

**Paramètres** (props)

- `minDate` (optionnel) : date minimale (`AAAA-MM-JJ`).
- `maxDate` (optionnel) : date maximale (`AAAA-MM-JJ`).
- `disablePast` (optionnel) : interdit les dates passées.
- `disableFuture` (optionnel) : interdit les dates futures (date de naissance, de parution).
- `views` (optionnel) : vues du calendrier : `["year"]` pour une année, `["year", "month"]` pour un mois.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFDatePickerFieldProps } from "@etiennea20/adr-react/form-date";

const props: IRHFDatePickerFieldProps<IBookForm> = {
  name: "publishedAt",
  label: "Parution",
  disableFuture: true,
};
```

### `RHFDateRangePickerField`

| Champ          | Valeur                                                                           |
| -------------- | -------------------------------------------------------------------------------- |
| Catégorie      | `form-date`                                                                      |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                                |
| Statut         | stable                                                                           |
| Depuis         | 0.3.0                                                                            |
| Source         | `src/form-date/rhf-date-range-picker-field/rhf-date-range-picker-field.tsx`      |
| Tests          | `src/form-date/rhf-date-range-picker-field/rhf-date-range-picker-field.test.tsx` |

**Signature**

```ts
function RHFDateRangePickerField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFDateRangePickerFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : intervalle de deux dates (groupe « Du … Au … ») dont la valeur est `{ start, end }` au format `AAAA-MM-JJ` : la fin ne peut pas précéder le début. Construit avec deux sélecteurs de date (le sélecteur d'intervalle de MUI X est sous licence payante). À utiliser pour une période (filtre de liste « parus entre », congés, réservation). La conversion vers l'opérateur `between` du contrat de liste se fait à la soumission.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFDateRangePickerFieldProps`](#irhfdaterangepickerfieldprops).

**Retour** : le groupe de deux champs.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFDateRangePickerField } from "@etiennea20/adr-react/form-date";

<RHFDateRangePickerField
  name="period"
  label="Période de prêt"
  startLabel="Emprunté le"
  endLabel="Rendu le"
/>;
```

### `IDateRange`

| Champ          | Valeur                                                                           |
| -------------- | -------------------------------------------------------------------------------- |
| Catégorie      | `form-date`                                                                      |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                                |
| Statut         | stable                                                                           |
| Depuis         | 0.3.0                                                                            |
| Source         | `src/form-date/rhf-date-range-picker-field/rhf-date-range-picker-field.tsx`      |
| Tests          | `src/form-date/rhf-date-range-picker-field/rhf-date-range-picker-field.test.tsx` |

**Signature**

```ts
interface IDateRange {
  start: string | null;
  end: string | null;
}
```

**Description** : intervalle de dates d'un `RHFDateRangePickerField` (texte `AAAA-MM-JJ` ou `null`).

**Paramètres** (membres)

- `start` : date de début, incluse.
- `end` : date de fin, incluse.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IDateRange } from "@etiennea20/adr-react/form-date";

const period: IDateRange = { start: "2026-07-01", end: "2026-08-31" };
```

### `IRHFDateRangePickerFieldProps`

| Champ          | Valeur                                                                           |
| -------------- | -------------------------------------------------------------------------------- |
| Catégorie      | `form-date`                                                                      |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                                |
| Statut         | stable                                                                           |
| Depuis         | 0.3.0                                                                            |
| Source         | `src/form-date/rhf-date-range-picker-field/rhf-date-range-picker-field.tsx`      |
| Tests          | `src/form-date/rhf-date-range-picker-field/rhf-date-range-picker-field.test.tsx` |

**Signature**

```ts
interface IRHFDateRangePickerFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  startLabel?: string | undefined;
  endLabel?: string | undefined;
  minDate?: string | undefined;
  maxDate?: string | undefined;
}
```

**Description** : props de `RHFDateRangePickerField`.

**Paramètres** (props)

- `startLabel` (optionnel) : libellé de la date de début. Par défaut : « Du ».
- `endLabel` (optionnel) : libellé de la date de fin. Par défaut : « Au ».
- `minDate` (optionnel) : date minimale (`AAAA-MM-JJ`).
- `maxDate` (optionnel) : date maximale (`AAAA-MM-JJ`).
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFDateRangePickerFieldProps } from "@etiennea20/adr-react/form-date";

const props: IRHFDateRangePickerFieldProps<IFilters> = { name: "period", label: "Période" };
```

### `RHFDateTimePickerField`

| Champ          | Valeur                                                                         |
| -------------- | ------------------------------------------------------------------------------ |
| Catégorie      | `form-date`                                                                    |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                              |
| Statut         | stable                                                                         |
| Depuis         | 0.3.0                                                                          |
| Source         | `src/form-date/rhf-date-time-picker-field/rhf-date-time-picker-field.tsx`      |
| Tests          | `src/form-date/rhf-date-time-picker-field/rhf-date-time-picker-field.test.tsx` |

**Signature**

```ts
function RHFDateTimePickerField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFDateTimePickerFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de date et heure (fuseau du navigateur) dont la valeur est le texte ISO 8601 avec décalage horaire (`2026-01-31T10:00:00+01:00`), accepté par le contrat de liste ; `null` si vide ou incomplet. À utiliser pour un instant précis (début d'un évènement, rendez-vous). Pour une date seule : `RHFDatePickerField` (pas de décalage de jour selon le fuseau).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFDateTimePickerFieldProps`](#irhfdatetimepickerfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFDateTimePickerField } from "@etiennea20/adr-react/form-date";

<RHFDateTimePickerField
  name="startsAt"
  label="Début de la lecture publique"
  disablePast
  minutesStep={15}
/>;
```

### `IRHFDateTimePickerFieldProps`

| Champ          | Valeur                                                                         |
| -------------- | ------------------------------------------------------------------------------ |
| Catégorie      | `form-date`                                                                    |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                              |
| Statut         | stable                                                                         |
| Depuis         | 0.3.0                                                                          |
| Source         | `src/form-date/rhf-date-time-picker-field/rhf-date-time-picker-field.tsx`      |
| Tests          | `src/form-date/rhf-date-time-picker-field/rhf-date-time-picker-field.test.tsx` |

**Signature**

```ts
interface IRHFDateTimePickerFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  minDateTime?: string | undefined;
  maxDateTime?: string | undefined;
  disablePast?: boolean | undefined;
  disableFuture?: boolean | undefined;
  minutesStep?: number | undefined;
}
```

**Description** : props de `RHFDateTimePickerField`.

**Paramètres** (props)

- `minDateTime` (optionnel) : date et heure minimales (ISO 8601).
- `maxDateTime` (optionnel) : date et heure maximales (ISO 8601).
- `disablePast` (optionnel) : interdit les instants passés.
- `disableFuture` (optionnel) : interdit les instants futurs.
- `minutesStep` (optionnel) : pas des minutes proposées. Par défaut 1.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFDateTimePickerFieldProps } from "@etiennea20/adr-react/form-date";

const props: IRHFDateTimePickerFieldProps<IEventForm> = {
  name: "startsAt",
  label: "Début",
  disablePast: true,
};
```

### `RHFTimePickerField`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `form-date`                                                          |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                    |
| Statut         | stable                                                               |
| Depuis         | 0.3.0                                                                |
| Source         | `src/form-date/rhf-time-picker-field/rhf-time-picker-field.tsx`      |
| Tests          | `src/form-date/rhf-time-picker-field/rhf-time-picker-field.test.tsx` |

**Signature**

```ts
function RHFTimePickerField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFTimePickerFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ d'heure sur 24 heures (saisie au clavier ou liste) dont la valeur est le texte `HH:mm`, ou `null` si vide ou incomplet. À utiliser pour une heure sans date (horaire d'ouverture, créneau quotidien).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFTimePickerFieldProps`](#irhftimepickerfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFTimePickerField } from "@etiennea20/adr-react/form-date";

<RHFTimePickerField
  name="opensAt"
  label="Ouverture"
  minTime="08:00"
  maxTime="20:00"
  minutesStep={15}
/>;
```

### `IRHFTimePickerFieldProps`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `form-date`                                                          |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                    |
| Statut         | stable                                                               |
| Depuis         | 0.3.0                                                                |
| Source         | `src/form-date/rhf-time-picker-field/rhf-time-picker-field.tsx`      |
| Tests          | `src/form-date/rhf-time-picker-field/rhf-time-picker-field.test.tsx` |

**Signature**

```ts
interface IRHFTimePickerFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  minTime?: string | undefined;
  maxTime?: string | undefined;
  minutesStep?: number | undefined;
}
```

**Description** : props de `RHFTimePickerField`.

**Paramètres** (props)

- `minTime` (optionnel) : heure minimale (`HH:mm`).
- `maxTime` (optionnel) : heure maximale (`HH:mm`).
- `minutesStep` (optionnel) : pas des minutes proposées (`15` : 00, 15, 30, 45). Par défaut 1.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFTimePickerFieldProps } from "@etiennea20/adr-react/form-date";

const props: IRHFTimePickerFieldProps<IOpeningForm> = {
  name: "opensAt",
  label: "Ouverture",
  minutesStep: 15,
};
```

## form-file

Point d'entrée `@etiennea20/adr-react/form` : champs de fichier (sélection, glisser-déposer, image avec aperçu). Valeurs : `File`, `File | null` ou `File[]` ; type et taille vérifiés au moment du choix, envoi à la soumission (`FormData`).

### `RHFFileDropzoneField`

| Champ          | Valeur                                                                   |
| -------------- | ------------------------------------------------------------------------ |
| Catégorie      | `form-file`                                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                                             |
| Statut         | stable                                                                   |
| Depuis         | 0.3.0                                                                    |
| Source         | `src/form-file/rhf-file-dropzone-field/rhf-file-dropzone-field.tsx`      |
| Tests          | `src/form-file/rhf-file-dropzone-field/rhf-file-dropzone-field.test.tsx` |

**Signature**

```ts
function RHFFileDropzoneField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFFileDropzoneFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : zone de dépôt de fichiers : glisser-déposer, ou clic / Entrée / Espace pour ouvrir le sélecteur du système ; contraintes rappelées dans la zone, refus immédiat des fichiers non acceptés, liste des fichiers retenus avec un bouton pour les retirer. La valeur est `File[]`. À utiliser pour joindre plusieurs fichiers ou importer des données (CSV). Pour une pièce jointe dans un formulaire compact : `RHFFileField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFFileDropzoneFieldProps`](#irhffiledropzonefieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFFileDropzoneField } from "@etiennea20/adr-react/form";

<RHFFileDropzoneField
  name="covers"
  label="Couvertures"
  accept="image/*"
  maxSize={2_000_000}
  maxFiles={10}
/>;
```

### `IRHFFileDropzoneFieldProps`

| Champ          | Valeur                                                                   |
| -------------- | ------------------------------------------------------------------------ |
| Catégorie      | `form-file`                                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                                             |
| Statut         | stable                                                                   |
| Depuis         | 0.3.0                                                                    |
| Source         | `src/form-file/rhf-file-dropzone-field/rhf-file-dropzone-field.tsx`      |
| Tests          | `src/form-file/rhf-file-dropzone-field/rhf-file-dropzone-field.test.tsx` |

**Signature**

```ts
interface IRHFFileDropzoneFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  accept?: string | undefined;
  maxSize?: number | undefined;
  maxFiles?: number | undefined;
  prompt?: string | undefined;
}
```

**Description** : props de `RHFFileDropzoneField`.

**Paramètres** (props)

- `accept` (optionnel) : types acceptés, comme l'attribut `accept` (`.csv,.xlsx`).
- `maxSize` (optionnel) : taille maximale d'un fichier, en octets.
- `maxFiles` (optionnel) : nombre maximal de fichiers.
- `prompt` (optionnel) : texte de la zone. Par défaut : « Glissez-déposez vos fichiers ici, ou cliquez pour les choisir ».
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFFileDropzoneFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFFileDropzoneFieldProps<IImportForm> = {
  name: "files",
  label: "Fichiers",
  maxFiles: 5,
};
```

### `RHFFileField`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `form-file`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                           |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/form-file/rhf-file-field/rhf-file-field.tsx`      |
| Tests          | `src/form-file/rhf-file-field/rhf-file-field.test.tsx` |

**Signature**

```ts
function RHFFileField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFFileFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de fichier : bouton qui ouvre le sélecteur du système, liste des fichiers choisis (nom, taille, bouton pour retirer) et refus immédiat d'un fichier d'un type non accepté ou trop lourd, avec un message sous le champ. La valeur est `File | null`, ou `File[]` en multiple. À utiliser dans un formulaire compact (pièce jointe, justificatif). Pour une zone de dépôt visible : `RHFFileDropzoneField` ; pour une image avec aperçu : `RHFImageField`. L'envoi se fait à la soumission (`FormData`).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFFileFieldProps`](#irhffilefieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFFileField } from "@etiennea20/adr-react/form";

<RHFFileField
  name="proof"
  label="Justificatif de domicile"
  accept=".pdf,image/*"
  maxSize={5 * 1024 * 1024}
/>;
```

### `IRHFFileFieldProps`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `form-file`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                           |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/form-file/rhf-file-field/rhf-file-field.tsx`      |
| Tests          | `src/form-file/rhf-file-field/rhf-file-field.test.tsx` |

**Signature**

```ts
interface IRHFFileFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  accept?: string | undefined;
  maxSize?: number | undefined;
  multiple?: boolean | undefined;
  maxFiles?: number | undefined;
  buttonLabel?: string | undefined;
}
```

**Description** : props de `RHFFileField`.

**Paramètres** (props)

- `accept` (optionnel) : types acceptés, comme l'attribut `accept` (`.pdf,image/*`).
- `maxSize` (optionnel) : taille maximale d'un fichier, en octets.
- `multiple` (optionnel) : plusieurs fichiers : la valeur est alors `File[]` (sinon `File | null`).
- `maxFiles` (optionnel) : nombre maximal de fichiers (mode multiple).
- `buttonLabel` (optionnel) : libellé du bouton. Par défaut : « Choisir un fichier » (« Ajouter des fichiers » en multiple).
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFFileFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFFileFieldProps<ILoanForm> = {
  name: "proof",
  label: "Justificatif",
  accept: ".pdf",
};
```

### `RHFImageField`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-file`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-file/rhf-image-field/rhf-image-field.tsx`      |
| Tests          | `src/form-file/rhf-image-field/rhf-image-field.test.tsx` |

**Signature**

```ts
function RHFImageField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFImageFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ d'image avec aperçu : choix d'un fichier image (type et taille vérifiés), aperçu immédiat, boutons pour remplacer ou retirer l'image ; l'image déjà enregistrée (`currentUrl`) est affichée tant qu'aucun fichier n'est choisi. La valeur est `File | null`. À utiliser pour une image unique (couverture, photo de profil, logo).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFImageFieldProps`](#irhfimagefieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFImageField } from "@etiennea20/adr-react/form";

<RHFImageField
  name="cover"
  label="Couverture"
  alt="Couverture du livre"
  currentUrl={book.coverUrl}
  maxSize={2_000_000}
/>;
```

### `IRHFImageFieldProps`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-file`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-file/rhf-image-field/rhf-image-field.tsx`      |
| Tests          | `src/form-file/rhf-image-field/rhf-image-field.test.tsx` |

**Signature**

```ts
interface IRHFImageFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  alt: string;
  currentUrl?: string | undefined;
  accept?: string | undefined;
  maxSize?: number | undefined;
  previewHeight?: number | undefined;
}
```

**Description** : props de `RHFImageField`.

**Paramètres** (props)

- `alt` : texte alternatif de l'aperçu.
- `currentUrl` (optionnel) : adresse de l'image actuelle (déjà enregistrée), affichée tant qu'aucun fichier n'est choisi.
- `accept` (optionnel) : types acceptés. Par défaut : `image/*`.
- `maxSize` (optionnel) : taille maximale, en octets.
- `previewHeight` (optionnel) : hauteur de l'aperçu, en pixels. Par défaut 160.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFImageFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFImageFieldProps<IBookForm> = {
  name: "cover",
  label: "Couverture",
  alt: "Couverture du livre",
};
```

## form-text

Point d'entrée `@etiennea20/adr-react/form` : champs de saisie de texte et de nombres reliés à react-hook-form. Tous acceptent les props communes de [`IFieldBaseProps`](#ifieldbaseprops) ; la règle de validation vient du schéma (`standardSchemaResolver`), le champ gère la saisie et la présentation.

### `RHFColorField`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-text`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-text/rhf-color-field/rhf-color-field.tsx`      |
| Tests          | `src/form-text/rhf-color-field/rhf-color-field.test.tsx` |

**Signature**

```ts
function RHFColorField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFColorFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de couleur hexadécimale (`#rrggbb`) : saisie au clavier, ou choix avec le sélecteur natif du navigateur placé au début du champ (qui sert aussi d'aperçu). La saisie est normalisée à la sortie du champ (« E8735A » devient « #e8735a »). À utiliser pour une couleur d'étiquette ou de catégorie ; la validation reste celle du schéma (`isHexColor` d'adr-misc).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFColorFieldProps`](#irhfcolorfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFColorField } from "@etiennea20/adr-react/form";

<RHFColorField name="color" label="Couleur de la catégorie" />;
```

### `IRHFColorFieldProps`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-text`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-text/rhf-color-field/rhf-color-field.tsx`      |
| Tests          | `src/form-text/rhf-color-field/rhf-color-field.test.tsx` |

**Signature**

```ts
interface IRHFColorFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  pickerLabel?: string | undefined;
}
```

**Description** : props de `RHFColorField`.

**Paramètres** (props)

- `pickerLabel` (optionnel) : nom accessible du sélecteur de couleur natif. Par défaut : « Choisir la couleur ».
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFColorFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFColorFieldProps<ICategoryForm> = { name: "color", label: "Couleur" };
```

### `RHFCurrencyField`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `form-text`                                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                                   |
| Statut         | stable                                                         |
| Depuis         | 0.3.0                                                          |
| Source         | `src/form-text/rhf-currency-field/rhf-currency-field.tsx`      |
| Tests          | `src/form-text/rhf-currency-field/rhf-currency-field.test.tsx` |

**Signature**

```ts
function RHFCurrencyField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFCurrencyFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de montant : `RHFNumberField` avec le symbole de la monnaie, deux décimales et un minimum de 0 par défaut. La valeur du formulaire est un `number` en unités (12,5 pour 12,50 €). À utiliser pour un prix, une caution, un plafond.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFCurrencyFieldProps`](#irhfcurrencyfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFCurrencyField } from "@etiennea20/adr-react/form";

<RHFCurrencyField name="deposit" label="Caution" helperText="Rendue au retour du livre" />;
```

### `IRHFCurrencyFieldProps`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `form-text`                                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                                   |
| Statut         | stable                                                         |
| Depuis         | 0.3.0                                                          |
| Source         | `src/form-text/rhf-currency-field/rhf-currency-field.tsx`      |
| Tests          | `src/form-text/rhf-currency-field/rhf-currency-field.test.tsx` |

**Signature**

```ts
interface IRHFCurrencyFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends Omit<IRHFNumberFieldProps<TValues, TName>, "unit" | "decimals"> {
  symbol?: string | undefined;
  decimals?: number | undefined;
}
```

**Description** : props de `RHFCurrencyField`.

**Paramètres** (props)

- `symbol` (optionnel) : symbole de la monnaie, affiché à la fin du champ. Par défaut : « € ».
- `decimals` (optionnel) : nombre de décimales (arrondi à la sortie du champ). Par défaut 2.
- et les props de [`IRHFNumberFieldProps`](#irhfnumberfieldprops) (sauf celles redéfinies ou retirées ici).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFCurrencyFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFCurrencyFieldProps<ILoanForm> = { name: "deposit", label: "Caution" };
```

### `RHFEmailField`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-text`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-text/rhf-email-field/rhf-email-field.tsx`      |
| Tests          | `src/form-text/rhf-email-field/rhf-email-field.test.tsx` |

**Signature**

```ts
function RHFEmailField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFEmailFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ d'adresse e-mail : clavier adapté sur mobile, saisie automatique, sans correction orthographique, espaces retirés en début et fin à la sortie du champ. À utiliser pour toute adresse e-mail ; la validation reste celle du schéma (`z.email()`, ou `isEmail` d'adr-misc).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFEmailFieldProps`](#irhfemailfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFEmailField } from "@etiennea20/adr-react/form";

<RHFEmailField name="email" label="Adresse e-mail" required />;
```

### `IRHFEmailFieldProps`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-text`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-text/rhf-email-field/rhf-email-field.tsx`      |
| Tests          | `src/form-text/rhf-email-field/rhf-email-field.test.tsx` |

**Signature**

```ts
interface IRHFEmailFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  autoComplete?: string | undefined;
}
```

**Description** : props de `RHFEmailField`.

**Paramètres** (props)

- `autoComplete` (optionnel) : indice de saisie automatique. Par défaut : `email` (`username` pour un identifiant).
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFEmailFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFEmailFieldProps<IMemberForm> = { name: "email", label: "Adresse e-mail" };
```

### `RHFFormattedTextField`

| Champ          | Valeur                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Catégorie      | `form-text`                                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                                               |
| Statut         | stable                                                                     |
| Depuis         | 0.3.0                                                                      |
| Source         | `src/form-text/rhf-formatted-text-field/rhf-formatted-text-field.tsx`      |
| Tests          | `src/form-text/rhf-formatted-text-field/rhf-formatted-text-field.test.tsx` |

**Signature**

```ts
function RHFFormattedTextField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFFormattedTextFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ dont la valeur enregistrée diffère du texte affiché : la saisie est libre (pas de saut du curseur), la valeur est extraite à chaque frappe par `parse`, et le texte est remis en forme par `format` à la sortie du champ. À utiliser pour un identifiant à présentation fixe (ISBN, numéro de dossier, plaque) ; `RHFSiretField`, `RHFIbanField` et `RHFPostalCodeField` en sont des exemples prêts à l'emploi.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFFormattedTextFieldProps`](#irhfformattedtextfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFFormattedTextField } from "@etiennea20/adr-react/form";

<RHFFormattedTextField
  name="reference"
  label="Référence"
  parse={(text) => text.replace(/\W/g, "").toUpperCase()}
  format={(value) => value.replace(/(.{4})(?=.)/g, "$1-")}
/>;
```

### `IRHFFormattedTextFieldProps`

| Champ          | Valeur                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Catégorie      | `form-text`                                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                                               |
| Statut         | stable                                                                     |
| Depuis         | 0.3.0                                                                      |
| Source         | `src/form-text/rhf-formatted-text-field/rhf-formatted-text-field.tsx`      |
| Tests          | `src/form-text/rhf-formatted-text-field/rhf-formatted-text-field.test.tsx` |

**Signature**

```ts
interface IRHFFormattedTextFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  parse: (text: string) => string;
  format: (value: string) => string;
  inputMode?: "text" | "numeric" | "decimal" | "tel" | undefined;
  autoComplete?: string | undefined;
  maxLength?: number | undefined;
}
```

**Description** : props de `RHFFormattedTextField`.

**Paramètres** (props)

- `parse` : valeur enregistrée pour un texte saisi (sans les espaces de présentation, en majuscules…).
- `format` : texte affiché pour une valeur enregistrée, appliqué à la sortie du champ.
- `inputMode` (optionnel) : clavier virtuel proposé sur mobile.
- `autoComplete` (optionnel) : indice de saisie automatique du navigateur.
- `maxLength` (optionnel) : nombre maximal de caractères du texte affiché.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFFormattedTextFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFFormattedTextFieldProps<IForm> = {
  name: "isbn",
  label: "ISBN",
  parse: (text) => text.replace(/[^\dX]/gi, ""),
  format: (value) => value,
};
```

### `RHFIbanField`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `form-text`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                           |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/form-text/rhf-iban-field/rhf-iban-field.tsx`      |
| Tests          | `src/form-text/rhf-iban-field/rhf-iban-field.test.tsx` |

**Signature**

```ts
function RHFIbanField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFIbanFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ d'IBAN : valeur enregistrée compacte en majuscules, présentation par groupes de quatre caractères à la sortie du champ (`formatIban` d'adr-misc). À utiliser pour des coordonnées bancaires ; la validation (clé de contrôle) reste celle du schéma : `z.string().refine(isIban, "IBAN invalide")` avec `isIban` d'adr-misc.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFIbanFieldProps`](#irhfibanfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFIbanField } from "@etiennea20/adr-react/form";

<RHFIbanField name="iban" label="IBAN" required />;
```

### `IRHFIbanFieldProps`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `form-text`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                           |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/form-text/rhf-iban-field/rhf-iban-field.tsx`      |
| Tests          | `src/form-text/rhf-iban-field/rhf-iban-field.test.tsx` |

**Signature**

```ts
type IRHFIbanFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;
```

**Description** : props de `RHFIbanField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFIbanFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFIbanFieldProps<IPaymentForm> = { name: "iban", label: "IBAN" };
```

### `RHFNumberField`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `form-text`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                               |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/form-text/rhf-number-field/rhf-number-field.tsx`      |
| Tests          | `src/form-text/rhf-number-field/rhf-number-field.test.tsx` |

**Signature**

```ts
function RHFNumberField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFNumberFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ numérique dont la valeur de formulaire est un `number` (ou `null` si vide) : saisie à la française (virgule ou point, espaces ignorés), clavier décimal sur mobile, bornes et arrondi appliqués à la sortie du champ, unité affichée. À utiliser pour une quantité, une mesure ou un montant (voir aussi `RHFCurrencyField`, `RHFPercentField`). Le champ n'utilise pas `type="number"` : il accepte la virgule et ne change pas la valeur à la molette de la souris.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFNumberFieldProps`](#irhfnumberfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFNumberField } from "@etiennea20/adr-react/form";

<RHFNumberField name="weight" label="Poids" unit="kg" min={0} decimals={2} />;
```

### `IRHFNumberFieldProps`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `form-text`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                               |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/form-text/rhf-number-field/rhf-number-field.tsx`      |
| Tests          | `src/form-text/rhf-number-field/rhf-number-field.test.tsx` |

**Signature**

```ts
interface IRHFNumberFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  min?: number | undefined;
  max?: number | undefined;
  decimals?: number | undefined;
  unit?: ReactNode;
}
```

**Description** : props de `RHFNumberField`.

**Paramètres** (props)

- `min` (optionnel) : valeur minimale : une saisie inférieure est ramenée à ce minimum à la sortie du champ.
- `max` (optionnel) : valeur maximale : une saisie supérieure est ramenée à ce maximum à la sortie du champ.
- `decimals` (optionnel) : nombre maximal de décimales : la valeur est arrondie à la sortie du champ.
- `unit` (optionnel) : unité affichée à la fin du champ (« € », « % », « kg »).
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFNumberFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFNumberFieldProps<IBookForm> = {
  name: "pageCount",
  label: "Pages",
  min: 1,
  decimals: 0,
};
```

### `RHFOtpField`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-text`                                          |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-text/rhf-otp-field/rhf-otp-field.tsx`      |
| Tests          | `src/form-text/rhf-otp-field/rhf-otp-field.test.tsx` |

**Signature**

```ts
function RHFOtpField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFOtpFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de code à usage unique (validation par SMS ou e-mail) : une case par caractère, passage automatique à la case suivante, retour arrière vers la précédente, et collage du code entier depuis n'importe quelle case. La valeur du formulaire est le code complet (texte). À utiliser pour un code de vérification court. Chaque case a un nom accessible (« Caractère 2 sur 6 ») et la première accepte la saisie automatique `one-time-code`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFOtpFieldProps`](#irhfotpfieldprops).

**Retour** : le groupe de cases.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFOtpField } from "@etiennea20/adr-react/form";

<RHFOtpField name="code" label="Code reçu par SMS" length={6} required />;
```

### `IRHFOtpFieldProps`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-text`                                          |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-text/rhf-otp-field/rhf-otp-field.tsx`      |
| Tests          | `src/form-text/rhf-otp-field/rhf-otp-field.test.tsx` |

**Signature**

```ts
interface IRHFOtpFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  length?: number | undefined;
  numeric?: boolean | undefined;
}
```

**Description** : props de `RHFOtpField`.

**Paramètres** (props)

- `length` (optionnel) : nombre de caractères du code. Par défaut 6.
- `numeric` (optionnel) : N'accepte que des chiffres (clavier numérique). Par défaut `true`.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFOtpFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFOtpFieldProps<IVerifyForm> = {
  name: "code",
  label: "Code reçu par SMS",
  length: 6,
};
```

### `PasswordStrengthLevels`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `form-text`                                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                                   |
| Statut         | stable                                                         |
| Depuis         | 0.4.0                                                          |
| Source         | `src/form-text/rhf-password-field/rhf-password-field.tsx`      |
| Tests          | `src/form-text/rhf-password-field/rhf-password-field.test.tsx` |

**Signature**

```ts
type PasswordStrengthLevels = readonly [string, string, string, string, string];
```

**Description** : libellés des cinq niveaux de robustesse d'un mot de passe, du score 0 (très faible) au score 4 (fort). Prop `strengthLevels` de `RHFPasswordField`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { PasswordStrengthLevels } from "@etiennea20/adr-react/form";

const levels: PasswordStrengthLevels = ["Very weak", "Weak", "Fair", "Good", "Strong"];
```

### `RHFPasswordField`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `form-text`                                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                                   |
| Statut         | stable                                                         |
| Depuis         | 0.3.0                                                          |
| Source         | `src/form-text/rhf-password-field/rhf-password-field.tsx`      |
| Tests          | `src/form-text/rhf-password-field/rhf-password-field.test.tsx` |

**Signature**

```ts
function RHFPasswordField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFPasswordFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de mot de passe avec un bouton pour afficher ou masquer la saisie (état annoncé par `aria-pressed`) et, en option, une jauge de robustesse. À utiliser pour la connexion (`autoComplete="current-password"`) et la création d'un mot de passe (`autoComplete="new-password"`, `showStrength`). La règle d'acceptation reste celle du schéma (`isStrongPassword` d'adr-misc).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFPasswordFieldProps`](#irhfpasswordfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFPasswordField } from "@etiennea20/adr-react/form";

<RHFPasswordField name="password" label="Mot de passe" autoComplete="new-password" showStrength />;
```

### `IRHFPasswordFieldProps`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `form-text`                                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                                   |
| Statut         | stable                                                         |
| Depuis         | 0.3.0                                                          |
| Source         | `src/form-text/rhf-password-field/rhf-password-field.tsx`      |
| Tests          | `src/form-text/rhf-password-field/rhf-password-field.test.tsx` |

**Signature**

```ts
interface IRHFPasswordFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  autoComplete?: "new-password" | "current-password" | undefined;
  showStrength?: boolean | IPasswordRules | undefined;
  toggleLabel?: string | undefined;
  strengthLabel?: string | undefined;
  strengthLevels?: PasswordStrengthLevels | undefined;
  formatStrength?: ((level: string) => string) | undefined;
}
```

**Description** : props de `RHFPasswordField`.

**Paramètres** (props)

- `autoComplete` (optionnel) : indice de saisie automatique : `new-password` (création, le gestionnaire de mots de passe en propose un) ou `current-password` (connexion). Par défaut : `current-password`.
- `showStrength` (optionnel) : affiche une jauge de robustesse (`getPasswordStrength` d'adr-misc) : `true` pour les règles par défaut, ou les règles à appliquer. Par défaut `false`.
- `toggleLabel` (optionnel, depuis 0.4.0) : nom accessible du bouton qui affiche ou masque la saisie (son état est annoncé par `aria-pressed`). Par défaut : « Afficher le mot de passe ».
- `strengthLabel` (optionnel, depuis 0.4.0) : nom accessible de la jauge. Par défaut : « Robustesse du mot de passe ».
- `strengthLevels` (optionnel, depuis 0.4.0) : libellés des cinq niveaux de robustesse (score 0 à 4 de `getPasswordStrength`). Par défaut : « Très faible », « Faible », « Moyenne », « Bonne », « Forte ».
- `formatStrength` (optionnel, depuis 0.4.0) : texte affiché sous la jauge, à partir du libellé du niveau. Par défaut : « Robustesse : » suivi du niveau en minuscules.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFPasswordFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFPasswordFieldProps<ISignUpForm> = {
  name: "password",
  label: "Mot de passe",
  showStrength: true,
};
```

### `RHFPercentField`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-text`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-text/rhf-percent-field/rhf-percent-field.tsx`      |
| Tests          | `src/form-text/rhf-percent-field/rhf-percent-field.test.tsx` |

**Signature**

```ts
function RHFPercentField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFPercentFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de pourcentage : `RHFNumberField` avec l'unité « % », borné entre 0 et 100 par défaut. La valeur du formulaire est le pourcentage lui-même (12,5 pour 12,5 %), pas une fraction. À utiliser pour un taux, une remise, une part.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFPercentFieldProps`](#irhfpercentfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFPercentField } from "@etiennea20/adr-react/form";

<RHFPercentField name="rate" label="Remise" decimals={1} />;
```

### `IRHFPercentFieldProps`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-text`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-text/rhf-percent-field/rhf-percent-field.tsx`      |
| Tests          | `src/form-text/rhf-percent-field/rhf-percent-field.test.tsx` |

**Signature**

```ts
type IRHFPercentFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = Omit<IRHFNumberFieldProps<TValues, TName>, "unit">;
```

**Description** : props de `RHFPercentField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFPercentFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFPercentFieldProps<IDiscountForm> = { name: "rate", label: "Remise" };
```

### `RHFPhoneField`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-text`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-text/rhf-phone-field/rhf-phone-field.tsx`      |
| Tests          | `src/form-text/rhf-phone-field/rhf-phone-field.test.tsx` |

**Signature**

```ts
function RHFPhoneField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFPhoneFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de numéro de téléphone : clavier numérique sur mobile, saisie automatique, et mise en forme française par paires à la sortie du champ (`formatPhoneNumber` d'adr-misc). À utiliser pour un numéro de téléphone ; la validation reste celle du schéma (par exemple `z.string().refine(isPhoneNumberFr)`).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFPhoneFieldProps`](#irhfphonefieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFPhoneField } from "@etiennea20/adr-react/form";

<RHFPhoneField name="phone" label="Téléphone" helperText="Portable ou fixe" />;
```

### `IRHFPhoneFieldProps`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-text`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-text/rhf-phone-field/rhf-phone-field.tsx`      |
| Tests          | `src/form-text/rhf-phone-field/rhf-phone-field.test.tsx` |

**Signature**

```ts
interface IRHFPhoneFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  formatOnBlur?: boolean | undefined;
}
```

**Description** : props de `RHFPhoneField`.

**Paramètres** (props)

- `formatOnBlur` (optionnel) : met en forme un numéro français à la sortie du champ (« 06 12 34 56 78 », « +33 6 12 34 56 78 ») ; un autre numéro est laissé tel quel. Par défaut `true`.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFPhoneFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFPhoneFieldProps<IMemberForm> = { name: "phone", label: "Téléphone" };
```

### `RHFPostalCodeField`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `form-text`                                                          |
| Point d'entrée | `@etiennea20/adr-react/form`                                         |
| Statut         | stable                                                               |
| Depuis         | 0.3.0                                                                |
| Source         | `src/form-text/rhf-postal-code-field/rhf-postal-code-field.tsx`      |
| Tests          | `src/form-text/rhf-postal-code-field/rhf-postal-code-field.test.tsx` |

**Signature**

```ts
function RHFPostalCodeField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFPostalCodeFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de code postal français : clavier numérique, saisie automatique `postal-code`, cinq chiffres au plus (les espaces et lettres tapés sont ignorés). À utiliser dans une adresse en France ; la validation reste celle du schéma (`isPostalCodeFr` d'adr-misc).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFPostalCodeFieldProps`](#irhfpostalcodefieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFPostalCodeField } from "@etiennea20/adr-react/form";

<RHFPostalCodeField name="postalCode" label="Code postal" required />;
```

### `IRHFPostalCodeFieldProps`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `form-text`                                                          |
| Point d'entrée | `@etiennea20/adr-react/form`                                         |
| Statut         | stable                                                               |
| Depuis         | 0.3.0                                                                |
| Source         | `src/form-text/rhf-postal-code-field/rhf-postal-code-field.tsx`      |
| Tests          | `src/form-text/rhf-postal-code-field/rhf-postal-code-field.test.tsx` |

**Signature**

```ts
type IRHFPostalCodeFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;
```

**Description** : props de `RHFPostalCodeField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFPostalCodeFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFPostalCodeFieldProps<IAddressForm> = { name: "postalCode", label: "Code postal" };
```

### `RHFSearchField`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `form-text`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                               |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/form-text/rhf-search-field/rhf-search-field.tsx`      |
| Tests          | `src/form-text/rhf-search-field/rhf-search-field.test.tsx` |

**Signature**

```ts
function RHFSearchField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFSearchFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de recherche : loupe décorative, bouton pour vider le champ, et `onSearch` appelé une fois la frappe terminée (anti-rebond), pour ne pas lancer une requête par caractère. À utiliser pour la recherche globale d'une liste (paramètre `q` du contrat de liste), dans un formulaire de filtres.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFSearchFieldProps`](#irhfsearchfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFSearchField } from "@etiennea20/adr-react/form";

<RHFSearchField
  name="q"
  label="Rechercher un livre"
  onSearch={(q) => navigate({ search: { q } })}
/>;
```

### `IRHFSearchFieldProps`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `form-text`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                               |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/form-text/rhf-search-field/rhf-search-field.tsx`      |
| Tests          | `src/form-text/rhf-search-field/rhf-search-field.test.tsx` |

**Signature**

```ts
interface IRHFSearchFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  onSearch?: ((value: string) => void) | undefined;
  debounceMs?: number | undefined;
  clearLabel?: string | undefined;
}
```

**Description** : props de `RHFSearchField`.

**Paramètres** (props)

- `onSearch` (optionnel) : appelé avec le texte recherché, une fois la frappe terminée (voir `debounceMs`).
- `debounceMs` (optionnel) : délai sans frappe avant d'appeler `onSearch`, en millisecondes. Par défaut 300.
- `clearLabel` (optionnel) : nom accessible du bouton qui vide le champ. Par défaut : « Effacer la recherche ».
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFSearchFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFSearchFieldProps<IFilters> = {
  name: "q",
  label: "Rechercher",
  onSearch: setQuery,
};
```

### `RHFSiretField`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-text`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-text/rhf-siret-field/rhf-siret-field.tsx`      |
| Tests          | `src/form-text/rhf-siret-field/rhf-siret-field.test.tsx` |

**Signature**

```ts
function RHFSiretField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFSiretFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de numéro SIRET : clavier numérique, valeur enregistrée sans espaces (14 chiffres au plus), présentation « 732 829 320 00074 » à la sortie du champ. À utiliser pour identifier un établissement ; la validation (clé de Luhn) reste celle du schéma : `z.string().refine(isSiret, "SIRET invalide")` avec `isSiret` d'adr-misc.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFSiretFieldProps`](#irhfsiretfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFSiretField } from "@etiennea20/adr-react/form";

<RHFSiretField name="siret" label="SIRET" required />;
```

### `IRHFSiretFieldProps`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-text`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-text/rhf-siret-field/rhf-siret-field.tsx`      |
| Tests          | `src/form-text/rhf-siret-field/rhf-siret-field.test.tsx` |

**Signature**

```ts
type IRHFSiretFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;
```

**Description** : props de `RHFSiretField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFSiretFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFSiretFieldProps<IPublisherForm> = { name: "siret", label: "SIRET" };
```

### `RHFTextAreaField`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `form-text`                                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                                     |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/form-text/rhf-text-area-field/rhf-text-area-field.tsx`      |
| Tests          | `src/form-text/rhf-text-area-field/rhf-text-area-field.test.tsx` |

**Signature**

```ts
function RHFTextAreaField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFTextAreaFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : zone de texte sur plusieurs lignes, qui grandit avec son contenu, reliée à react-hook-form, avec un compteur de caractères quand une longueur maximale est fixée. À utiliser pour un texte long (résumé, commentaire, motif). Pour une ligne : `RHFTextField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFTextAreaFieldProps`](#irhftextareafieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFTextAreaField } from "@etiennea20/adr-react/form";

<RHFTextAreaField name="summary" label="Résumé" maxLength={2000} minRows={4} maxRows={12} />;
```

### `IRHFTextAreaFieldProps`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `form-text`                                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                                     |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/form-text/rhf-text-area-field/rhf-text-area-field.tsx`      |
| Tests          | `src/form-text/rhf-text-area-field/rhf-text-area-field.test.tsx` |

**Signature**

```ts
interface IRHFTextAreaFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  minRows?: number | undefined;
  maxRows?: number | undefined;
  maxLength?: number | undefined;
  showCounter?: boolean | undefined;
}
```

**Description** : props de `RHFTextAreaField`.

**Paramètres** (props)

- `minRows` (optionnel) : nombre de lignes affichées au départ. Par défaut 3.
- `maxRows` (optionnel) : nombre de lignes au-delà duquel le champ défile au lieu de grandir.
- `maxLength` (optionnel) : nombre maximal de caractères (attribut `maxlength`).
- `showCounter` (optionnel) : affiche le compteur « n / maxLength » sous le champ (avec `maxLength`). Par défaut `true`.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFTextAreaFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFTextAreaFieldProps<IBookForm> = { name: "summary", label: "Résumé", minRows: 4 };
```

### `RHFTextField`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `form-text`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                           |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/form-text/rhf-text-field/rhf-text-field.tsx`      |
| Tests          | `src/form-text/rhf-text-field/rhf-text-field.test.tsx` |

**Signature**

```ts
function RHFTextField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFTextFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de texte sur une ligne relié à react-hook-form : libellé, texte d'aide remplacé par l'erreur (du schéma ou du serveur), obligatoire, lecture seule, compteur de caractères. À utiliser pour toute saisie libre courte (titre, nom, référence). Pour un texte long : `RHFTextAreaField` ; pour un format précis : `RHFEmailField`, `RHFPhoneField`, `RHFFormattedTextField`….

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFTextFieldProps`](#irhftextfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFTextField } from "@etiennea20/adr-react/form";

<RHFTextField name="title" label="Titre" required maxLength={200} showCounter />;
```

### `IRHFTextFieldProps`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `form-text`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                           |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/form-text/rhf-text-field/rhf-text-field.tsx`      |
| Tests          | `src/form-text/rhf-text-field/rhf-text-field.test.tsx` |

**Signature**

```ts
interface IRHFTextFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  maxLength?: number | undefined;
  showCounter?: boolean | undefined;
  autoComplete?: string | undefined;
  inputMode?: "text" | "numeric" | "decimal" | "tel" | "email" | "url" | "search" | undefined;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
}
```

**Description** : props de `RHFTextField`.

**Paramètres** (props)

- `maxLength` (optionnel) : nombre maximal de caractères (attribut `maxlength`).
- `showCounter` (optionnel) : affiche le compteur « n / maxLength » sous le champ (avec `maxLength`).
- `autoComplete` (optionnel) : indice de saisie automatique du navigateur (`name`, `organization`, `street-address`…).
- `inputMode` (optionnel) : clavier virtuel proposé sur mobile.
- `startAdornment` (optionnel) : contenu au début du champ (unité, préfixe, icône décorative).
- `endAdornment` (optionnel) : contenu à la fin du champ (unité, suffixe, bouton).
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFTextFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFTextFieldProps<IBookForm> = { name: "title", label: "Titre", maxLength: 200 };
```

### `RHFUrlField`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-text`                                          |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-text/rhf-url-field/rhf-url-field.tsx`      |
| Tests          | `src/form-text/rhf-url-field/rhf-url-field.test.tsx` |

**Signature**

```ts
function RHFUrlField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFUrlFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ d'adresse web : clavier adapté sur mobile, sans correction orthographique, et `https://` ajouté si l'utilisateur l'omet (« exemple.fr » devient « https://exemple.fr »). À utiliser pour un site ou un lien ; la validation reste celle du schéma (`z.url()`, ou `isUrl` d'adr-misc).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRHFUrlFieldProps`](#irhfurlfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RHFUrlField } from "@etiennea20/adr-react/form";

<RHFUrlField name="website" label="Site web" placeholder="https://exemple.fr" />;
```

### `IRHFUrlFieldProps`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-text`                                          |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-text/rhf-url-field/rhf-url-field.tsx`      |
| Tests          | `src/form-text/rhf-url-field/rhf-url-field.test.tsx` |

**Signature**

```ts
interface IRHFUrlFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  addProtocol?: boolean | undefined;
}
```

**Description** : props de `RHFUrlField`.

**Paramètres** (props)

- `addProtocol` (optionnel) : ajoute `https://` à la sortie du champ quand la saisie n'a pas de protocole. Par défaut `true`.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRHFUrlFieldProps } from "@etiennea20/adr-react/form";

const props: IRHFUrlFieldProps<IPublisherForm> = { name: "website", label: "Site web" };
```

## ui

### `downloadBlob`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `ui`                                         |
| Point d'entrée | `@etiennea20/adr-react`                      |
| Statut         | stable                                       |
| Depuis         | 0.7.0                                        |
| Source         | `src/ui/download-blob/download-blob.ts`      |
| Tests          | `src/ui/download-blob/download-blob.test.ts` |

**Signature**

```ts
function downloadBlob(blob: Blob, fileName: string): void;
```

**Description** : enregistre un fichier produit dans le navigateur (`Blob`) sur le poste de l'utilisateur, sous le nom donné : un lien de téléchargement temporaire est créé et cliqué, puis son URL est libérée après 40 s (une libération immédiate interrompt le téléchargement dans certains navigateurs). À utiliser pour un export calculé côté client (CSV, JSON, SVG, image) ; pour un fichier servi par l'API, `downloadFile` (`/fetch`). N'appeler qu'en réponse à une action de l'utilisateur.

**Paramètres**

- `blob` : contenu du fichier, avec son type MIME.
- `fileName` : nom proposé, extension comprise.

**Retour** : rien.

**Erreurs** : aucune.

**Exemple**

```tsx
import { downloadBlob } from "@etiennea20/adr-react";

<button
  type="button"
  onClick={() => downloadBlob(new Blob([json], { type: "application/json" }), "catalogue.json")}
>
  Exporter
</button>;
```

### `VisuallyHidden`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `ui`                                              |
| Point d'entrée | `@etiennea20/adr-react`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/ui/visually-hidden/visually-hidden.tsx`      |
| Tests          | `src/ui/visually-hidden/visually-hidden.test.tsx` |

**Signature**

```ts
function VisuallyHidden(props: IVisuallyHiddenProps): ReactElement;
```

**Description** : masque visuellement un contenu tout en le laissant accessible aux lecteurs
d'écran (technique « sr-only »). À utiliser pour nommer un bouton qui ne contient qu'une icône
ou ajouter une précision destinée aux technologies d'assistance.

**Paramètres** : `props`, voir [`IVisuallyHiddenProps`](#ivisuallyhiddenprops).

**Retour** : un `<span>` invisible à l'écran contenant `children`.

**Erreurs** : aucune.

**Exemple**

```tsx
import { VisuallyHidden } from "@etiennea20/adr-react";

<button type="button" onClick={onClose}>
  <CloseIcon aria-hidden />
  <VisuallyHidden>Fermer la fenêtre</VisuallyHidden>
</button>;
```

### `IVisuallyHiddenProps`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `ui`                                              |
| Point d'entrée | `@etiennea20/adr-react`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/ui/visually-hidden/visually-hidden.tsx`      |
| Tests          | `src/ui/visually-hidden/visually-hidden.test.tsx` |

**Signature**

```ts
interface IVisuallyHiddenProps {
  children: ReactNode;
  id?: string;
}
```

**Description** : props de [`VisuallyHidden`](#visuallyhidden).

**Paramètres** (props)

- `children` : contenu lu par les technologies d'assistance mais invisible à l'écran.
- `id` (optionnel) : identifiant HTML, pour référencer le texte depuis `aria-describedby` ou
  `aria-labelledby`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IVisuallyHiddenProps } from "@etiennea20/adr-react";

const props: IVisuallyHiddenProps = { children: "Fermer la fenêtre", id: "close-label" };
```

## theme

Point d'entrée `@etiennea20/adr-react/mui` : thème MUI des conventions d'UI adr (skill `adr-ui-design`).

### `EAdrAccent`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `theme`                                   |
| Point d'entrée | `@etiennea20/adr-react/mui`               |
| Statut         | stable                                    |
| Depuis         | 0.3.0                                     |
| Source         | `src/theme/adr-accent/adr-accent.ts`      |
| Tests          | `src/theme/adr-accent/adr-accent.test.ts` |

**Signature**

```ts
const EAdrAccent = {
  CORAL: "coral",
  REACT: "react",
  NEST: "nest",
  MISC: "misc",
  SHAPE: "shape",
} as const;
type EAdrAccent = (typeof EAdrAccent)[keyof typeof EAdrAccent];
```

**Description** : palettes d'accent des projets adr : corail par défaut, puis une couleur par section (bleu pour adr-react, rouge pour adr-nest, vert pour adr-misc, violet pour adr-shape, `SHAPE` depuis 0.6.0). À passer à `createAdrTheme` ou `AdrThemeProvider` : l'accent devient la couleur `primary` du thème MUI (boutons principaux, champ actif, liens, focus). Un seul accent par écran.

**Paramètres** : aucun.

**Retour** : sans objet (constante).

**Erreurs** : aucune.

**Exemple**

```ts
import { EAdrAccent, createAdrTheme } from "@etiennea20/adr-react/mui";

const theme = createAdrTheme({ accent: EAdrAccent.REACT });
```

### `createAdrTheme`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `theme`                                               |
| Point d'entrée | `@etiennea20/adr-react/mui`                           |
| Statut         | stable                                                |
| Depuis         | 0.3.0                                                 |
| Source         | `src/theme/create-adr-theme/create-adr-theme.ts`      |
| Tests          | `src/theme/create-adr-theme/create-adr-theme.test.ts` |

**Signature**

```ts
function createAdrTheme(options?: IAdrThemeOptions): Theme;
```

**Description** : crée le thème MUI des règles d'UI adr (skill `adr-ui-design`) : mode clair et sombre, typographie système, aucune ombre ni ripple, cibles de 44 px, focus visible et liens soulignés. Le thème utilise les variables CSS de MUI et contient les deux modes. Le mode actif est celui de l'attribut `data-theme` de `<html>` (`"light"` par défaut, `"dark"`), posé par l'application avant le rendu comme le prévoient les conventions : le thème du système n'est jamais suivi. Les règles d'UI ne fixent aucune couleur : un nouveau projet donne les siennes avec `palette` ; sans elle, le thème prend les couleurs des projets adr (neutres chauds et un `accent`). À fournir à `AdrThemeProvider` (recommandé) ou au `ThemeProvider` de MUI.

**Paramètres**

- `options` : palette ou accent, et surcharges MUI facultatives.

**Retour** : le thème MUI.

**Erreurs** : `Error` si une couleur de `palette` n'est pas hexadécimale.

**Exemple**

```tsx
import { AdrThemeProvider, EAdrAccent, createAdrTheme } from "@etiennea20/adr-react/mui";

const theme = createAdrTheme({ accent: EAdrAccent.REACT });
<AdrThemeProvider theme={theme}>{children}</AdrThemeProvider>;
```

### `IAdrThemeOptions`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `theme`                                               |
| Point d'entrée | `@etiennea20/adr-react/mui`                           |
| Statut         | stable                                                |
| Depuis         | 0.3.0                                                 |
| Source         | `src/theme/create-adr-theme/create-adr-theme.ts`      |
| Tests          | `src/theme/create-adr-theme/create-adr-theme.test.ts` |

**Signature**

```ts
interface IAdrThemeOptions {
  accent?: EAdrAccent | undefined;
  palette?: IAdrThemePalette | undefined;
  overrides?: ThemeOptions | undefined;
}
```

**Description** : options de `createAdrTheme`.

**Paramètres** (membres)

- `accent` (optionnel) : palette d'accent (couleur `primary`). Par défaut : corail.
- `palette` (optionnel) : couleurs du projet, à la place des neutres et de l'accent adr (`accent` est alors ignoré). Les nuances (survol, fond teinté, texte posé dessus, transparences) en sont déduites. Voir [`IAdrThemePalette`](#iadrthemepalette).
- `overrides` (optionnel) : options MUI fusionnées après celles du thème adr (typographie, composants, points de rupture…), pour adapter le thème à une application sans le réécrire.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import { EAdrAccent } from "@etiennea20/adr-react/mui";
import type { IAdrThemeOptions } from "@etiennea20/adr-react/mui";

const options: IAdrThemeOptions = { accent: EAdrAccent.NEST };
```

### `IAdrThemePalette`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `theme`                                               |
| Point d'entrée | `@etiennea20/adr-react/mui`                           |
| Statut         | stable                                                |
| Depuis         | 0.9.0                                                 |
| Source         | `src/theme/adr-palette/adr-palette.ts`                |
| Tests          | `src/theme/create-adr-theme/create-adr-theme.test.ts` |

**Signature**

```ts
interface IAdrThemePalette {
  light: IAdrModeColors;
  dark?: IAdrModeColors | undefined;
}
```

**Description** : palette d'un projet, passée à `createAdrTheme` : ses couleurs en mode clair et en mode sombre.

**Paramètres** (membres)

- `light` : couleurs du mode clair.
- `dark` (optionnel) : couleurs du mode sombre. Par défaut : celles du mode clair (application à un seul mode).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IAdrThemePalette } from "@etiennea20/adr-react/mui";

const palette: IAdrThemePalette = { light: LIGHT_COLORS, dark: DARK_COLORS };
```

### `IAdrModeColors`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `theme`                                               |
| Point d'entrée | `@etiennea20/adr-react/mui`                           |
| Statut         | stable                                                |
| Depuis         | 0.9.0                                                 |
| Source         | `src/theme/adr-palette/adr-palette.ts`                |
| Tests          | `src/theme/create-adr-theme/create-adr-theme.test.ts` |

**Signature**

```ts
interface IAdrModeColors {
  background: string;
  surface: string;
  text: string;
  accent: string;
  success: string;
  error: string;
  info?: string | undefined;
  textSecondary?: string | undefined;
  border?: string | undefined;
  muted?: string | undefined;
}
```

**Description** : couleurs d'un mode (clair ou sombre) d'une palette de projet, en hexadécimal. Les rôles facultatifs sont déduits des autres.

**Paramètres** (membres)

- `background`, `surface`, `text` : fond de page ; cartes, champs et dialogues ; texte principal.
- `accent`, `success`, `error` : accent, réussite, échec. Employés en aplat et en texte : contraste ≥ 4,5:1 avec `background` et `surface`.
- `info` (optionnel) : information. Par défaut : `accent`.
- `textSecondary` (optionnel) : texte secondaire. Par défaut : `text` atténué vers `background`.
- `border` (optionnel) : bordures et séparateurs. Par défaut : `background` teinté de `text`.
- `muted` (optionnel) : en-têtes de tableau et survols. Par défaut : `background` légèrement teinté de `text`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IAdrModeColors } from "@etiennea20/adr-react/mui";

const light: IAdrModeColors = {
  background: "#ffffff",
  surface: "#ffffff",
  text: "#111111",
  accent: "#0b5cad",
  success: "#1b6e3c",
  error: "#b3261e",
};
```

### `AdrThemeProvider`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `theme`                                                    |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/theme/adr-theme-provider/adr-theme-provider.tsx`      |
| Tests          | `src/theme/adr-theme-provider/adr-theme-provider.test.tsx` |

**Signature**

```ts
function AdrThemeProvider(props: IAdrThemeProviderProps): ReactElement;
```

**Description** : applique le thème des conventions d'UI adr à une application React MUI. Le mode (clair ou sombre) n'est pas géré par ce composant : il suit l'attribut `data-theme` de `<html>`, que l'application pose avant le premier rendu et modifie avec sa bascule à deux états (voir le skill `adr-ui-design`). Ainsi la page s'affiche directement dans le bon mode, y compris avec un rendu serveur. À placer une seule fois, à la racine de l'application.

**Paramètres** : `props`, voir [`IAdrThemeProviderProps`](#iadrthemeproviderprops).

**Retour** : les enfants, rendus avec le thème.

**Erreurs** : aucune.

**Exemple**

```tsx
import { AdrThemeProvider, EAdrAccent } from "@etiennea20/adr-react/mui";

<AdrThemeProvider accent={EAdrAccent.REACT}>
  <App />
</AdrThemeProvider>;
```

### `IAdrThemeProviderProps`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `theme`                                                    |
| Point d'entrée | `@etiennea20/adr-react/mui`                                |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/theme/adr-theme-provider/adr-theme-provider.tsx`      |
| Tests          | `src/theme/adr-theme-provider/adr-theme-provider.test.tsx` |

**Signature**

```ts
interface IAdrThemeProviderProps {
  children: ReactNode;
  accent?: EAdrAccent | undefined;
  theme?: Theme | undefined;
  cssBaseline?: boolean | undefined;
}
```

**Description** : props de `AdrThemeProvider`.

**Paramètres** (props)

- `children` : application ou zone à thémer.
- `accent` (optionnel) : palette d'accent, ignorée si `theme` est fourni. Par défaut : corail.
- `theme` (optionnel) : thème déjà créé (par `createAdrTheme` avec des surcharges), prioritaire sur `accent`.
- `cssBaseline` (optionnel) : ajoute le `CssBaseline` de MUI (fond, police, `color-scheme`). Par défaut `true` ; `false` pour un site qui a déjà ses styles globaux (documentation, intégration dans une page).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import { EAdrAccent } from "@etiennea20/adr-react/mui";
import type { IAdrThemeProviderProps } from "@etiennea20/adr-react/mui";

const props: IAdrThemeProviderProps = { accent: EAdrAccent.REACT, children: <App /> };
```

### `ColorModeToggle`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `theme`                                                  |
| Point d'entrée | `@etiennea20/adr-react/mui`                              |
| Statut         | stable                                                   |
| Depuis         | 0.4.0                                                    |
| Source         | `src/theme/color-mode-toggle/color-mode-toggle.tsx`      |
| Tests          | `src/theme/color-mode-toggle/color-mode-toggle.test.tsx` |

**Signature**

```ts
function ColorModeToggle(props: IColorModeToggleProps): ReactElement;
```

**Description** : bouton de bascule entre mode clair et mode sombre, à deux états, selon les conventions d'UI adr : icône du mode courant (soleil ou lune) dans un bouton bordé, nom accessible et infobulle qui décrivent l'action, choix posé sur `<html data-theme>` et mémorisé (voir `useColorMode`). À placer dans la barre de navigation, sous un `AdrThemeProvider`. Avec un rendu serveur, passer le mode lu dans le cookie (`initialMode`) et le poser aussi sur `<html data-theme>`.

**Paramètres** : `props`, voir [`IColorModeToggleProps`](#icolormodetoggleprops).

**Retour** : le bouton de bascule.

**Erreurs** : aucune.

**Exemple**

```tsx
import { ColorModeToggle } from "@etiennea20/adr-react/mui";

// app/layout.tsx (Next.js)
const mode = parseColorMode((await cookies()).get(COLOR_MODE_KEY)?.value);
<html lang="fr" data-theme={mode}>
  …
  <ColorModeToggle initialMode={mode} />
</html>;
```

### `IColorModeToggleProps`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `theme`                                                  |
| Point d'entrée | `@etiennea20/adr-react/mui`                              |
| Statut         | stable                                                   |
| Depuis         | 0.4.0                                                    |
| Source         | `src/theme/color-mode-toggle/color-mode-toggle.tsx`      |
| Tests          | `src/theme/color-mode-toggle/color-mode-toggle.test.tsx` |

**Signature**

```ts
interface IColorModeToggleProps {
  storage?: EColorModeStorage | undefined;
  initialMode?: EColorMode | undefined;
  darkLabel?: string | undefined;
  lightLabel?: string | undefined;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `ColorModeToggle`.

**Paramètres** (props)

- `storage` (optionnel) : où mémoriser le choix. Par défaut : cookie (lisible au rendu serveur).
- `initialMode` (optionnel) : mode connu au rendu serveur (cookie lu avec `parseColorMode`). Par défaut : clair.
- `darkLabel` (optionnel) : nom du bouton en mode clair. Par défaut : « Passer en mode sombre ».
- `lightLabel` (optionnel) : nom du bouton en mode sombre. Par défaut : « Passer en mode clair ».
- `sx` (optionnel) : styles supplémentaires du bouton.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IColorModeToggleProps } from "@etiennea20/adr-react/mui";

const props: IColorModeToggleProps = { initialMode: EColorMode.DARK };
```

### `useColorMode`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `theme`                                            |
| Point d'entrée | `@etiennea20/adr-react/mui`                        |
| Statut         | stable                                             |
| Depuis         | 0.4.0                                              |
| Source         | `src/theme/use-color-mode/use-color-mode.ts`       |
| Tests          | `src/theme/use-color-mode/use-color-mode.test.tsx` |

**Signature**

```ts
function useColorMode(options?: IUseColorModeOptions): IColorModeState;
```

**Description** : lit et change le mode d'affichage (clair ou sombre) selon les conventions d'UI adr : le mode est l'attribut `data-theme` de `<html>` (suivi par `AdrThemeProvider`), mémorisé dans un cookie ou `localStorage` sous la clé `COLOR_MODE_KEY`, et le thème du système n'est jamais suivi. À utiliser pour une bascule sur mesure (menu, raccourci clavier) ; sinon `ColorModeToggle` suffit. Compatible avec le rendu serveur : `initialMode` sert jusqu'à l'hydratation, puis le mode est lu sur `<html>`.

**Paramètres**

- `options` : emplacement de mémorisation et mode connu au rendu serveur.

**Retour** : le mode courant, `setMode` et `toggle`.

**Erreurs** : aucune.

**Exemple**

```tsx
import { useColorMode } from "@etiennea20/adr-react/mui";

const { mode, toggle } = useColorMode();
<MenuItem onClick={toggle}>{mode === EColorMode.DARK ? "Mode clair" : "Mode sombre"}</MenuItem>;
```

### `IUseColorModeOptions`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `theme`                                            |
| Point d'entrée | `@etiennea20/adr-react/mui`                        |
| Statut         | stable                                             |
| Depuis         | 0.4.0                                              |
| Source         | `src/theme/use-color-mode/use-color-mode.ts`       |
| Tests          | `src/theme/use-color-mode/use-color-mode.test.tsx` |

**Signature**

```ts
interface IUseColorModeOptions {
  storage?: EColorModeStorage | undefined;
  initialMode?: EColorMode | undefined;
}
```

**Description** : options de `useColorMode`.

**Paramètres** (membres)

- `storage` (optionnel) : où mémoriser le choix. Par défaut : cookie.
- `initialMode` (optionnel) : mode connu au rendu serveur (lu dans le cookie avec `parseColorMode`), utilisé jusqu'à l'hydratation. Par défaut : clair.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IUseColorModeOptions } from "@etiennea20/adr-react/mui";

const options: IUseColorModeOptions = { storage: EColorModeStorage.COOKIE, initialMode };
```

### `IColorModeState`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `theme`                                            |
| Point d'entrée | `@etiennea20/adr-react/mui`                        |
| Statut         | stable                                             |
| Depuis         | 0.4.0                                              |
| Source         | `src/theme/use-color-mode/use-color-mode.ts`       |
| Tests          | `src/theme/use-color-mode/use-color-mode.test.tsx` |

**Signature**

```ts
interface IColorModeState {
  mode: EColorMode;
  setMode: (mode: EColorMode) => void;
  toggle: () => void;
}
```

**Description** : mode d'affichage courant et fonctions pour le changer, renvoyés par `useColorMode`.

**Paramètres** (membres)

- `mode` : mode courant, lu sur l'attribut `data-theme` de `<html>`.
- `setMode` : applique un mode (`data-theme`) et le mémorise.
- `toggle` : passe au mode opposé.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IColorModeState } from "@etiennea20/adr-react/mui";

const { mode, toggle }: IColorModeState = useColorMode();
```

### `EColorModeStorage`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `theme`                                                   |
| Point d'entrée | `@etiennea20/adr-react/mui`                               |
| Statut         | stable                                                    |
| Depuis         | 0.4.0                                                     |
| Source         | `src/theme/color-mode-storage/color-mode-storage.ts`      |
| Tests          | `src/theme/color-mode-storage/color-mode-storage.test.ts` |

**Signature**

```ts
const EColorModeStorage = {
  COOKIE: "cookie",
  LOCAL_STORAGE: "localStorage",
} as const;
type EColorModeStorage = (typeof EColorModeStorage)[keyof typeof EColorModeStorage];
```

**Description** : où mémoriser le mode d'affichage choisi par l'utilisateur (`useColorMode`, `ColorModeToggle`). `COOKIE` (par défaut) : lisible au rendu serveur (Next.js), qui pose `data-theme` dans le HTML ; la page s'affiche directement dans le bon mode. `LOCAL_STORAGE` : site statique ou application sans rendu serveur, avec un script en tête de page qui pose `data-theme` avant le premier rendu.

**Exemple**

```tsx
import { EColorModeStorage } from "@etiennea20/adr-react/mui";

<ColorModeToggle storage={EColorModeStorage.LOCAL_STORAGE} />;
```

## permissions

Point d'entrée `@etiennea20/adr-react/permissions` (exige `@etiennea20/adr-misc` ≥ 0.5) : masquer les actions interdites avec les règles sérialisables reçues du back et le même évaluateur que lui (`canPerform` d'adr-misc). Le back reste l'autorité.

### `Can`

| Champ          | Valeur                              |
| -------------- | ----------------------------------- |
| Catégorie      | `permissions`                       |
| Point d'entrée | `@etiennea20/adr-react/permissions` |
| Statut         | stable                              |
| Depuis         | 0.3.0                               |
| Source         | `src/permissions/can/can.tsx`       |
| Tests          | `src/permissions/can/can.test.tsx`  |

**Signature**

```ts
function Can(props: ICanProps): ReactElement;
```

**Description** : affiche son contenu seulement si l'utilisateur connecté peut faire l'action (voir `useCan`), sinon `fallback`. À utiliser autour d'un bouton ou d'un lien d'action. Masquer n'est pas sécuriser : le back reste l'autorité.

**Paramètres** : `props`, voir [`ICanProps`](#icanprops).

**Retour** : le contenu ou le contenu de remplacement.

**Erreurs** : aucune.

**Exemple**

```tsx
import { Can } from "@etiennea20/adr-react/permissions";

<Can action="cancel" resource="loan" target={loan}>
  <Button onClick={cancel}>Annuler le prêt</Button>
</Can>;
```

### `ICanProps`

| Champ          | Valeur                              |
| -------------- | ----------------------------------- |
| Catégorie      | `permissions`                       |
| Point d'entrée | `@etiennea20/adr-react/permissions` |
| Statut         | stable                              |
| Depuis         | 0.3.0                               |
| Source         | `src/permissions/can/can.tsx`       |
| Tests          | `src/permissions/can/can.test.tsx`  |

**Signature**

```ts
interface ICanProps {
  action: string;
  resource: string;
  target?: object | undefined;
  children: ReactNode;
  fallback?: ReactNode;
}
```

**Description** : props de `Can`.

**Paramètres** (props)

- `action` : action (`"cancel"`).
- `resource` : type de ressource (`"loan"`).
- `target` (optionnel) : ressource chargée, pour les règles conditionnelles.
- `children` : contenu affiché si l'action est permise.
- `fallback` (optionnel) : contenu affiché sinon (message, version en lecture seule). Par défaut : rien.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ICanProps } from "@etiennea20/adr-react/permissions";

const props: ICanProps = { action: "create", resource: "loan", children: null };
```

### `PermissionsProvider`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `permissions`                                                        |
| Point d'entrée | `@etiennea20/adr-react/permissions`                                  |
| Statut         | stable                                                               |
| Depuis         | 0.3.0                                                                |
| Source         | `src/permissions/permissions-provider/permissions-provider.tsx`      |
| Tests          | `src/permissions/permissions-provider/permissions-provider.test.tsx` |

**Signature**

```ts
function PermissionsProvider(props: IPermissionsProviderProps): ReactElement;
```

**Description** : fournit les règles de permission sérialisables du back et l'utilisateur connecté à `useCan` et `Can`, pour masquer les actions interdites. À placer une fois, sous le chargement de la session (par exemple une route `/me` qui renvoie le sujet et `PermissionsService.definition`). Le front ne fait que masquer : le back reste la seule autorité et refuse toute requête interdite (`403 FORBIDDEN`).

**Paramètres** : `props`, voir [`IPermissionsProviderProps`](#ipermissionsproviderprops).

**Retour** : les enfants, avec les permissions.

**Erreurs** : aucune.

**Exemple**

```tsx
import { PermissionsProvider } from "@etiennea20/adr-react/permissions";

const { data } = useQuery(sessionQuery); // { subject, permissions }
<PermissionsProvider definition={data.permissions} subject={data.subject}>
  <App />
</PermissionsProvider>;
```

### `usePermissions`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `permissions`                                                        |
| Point d'entrée | `@etiennea20/adr-react/permissions`                                  |
| Statut         | stable                                                               |
| Depuis         | 0.3.0                                                                |
| Source         | `src/permissions/permissions-provider/permissions-provider.tsx`      |
| Tests          | `src/permissions/permissions-provider/permissions-provider.test.tsx` |

**Signature**

```ts
function usePermissions(): IPermissionsContext | null;
```

**Description** : règles et sujet du `PermissionsProvider` englobant. À utiliser pour une vérification que `useCan` ne couvre pas (lister les actions permises). Hors d'un fournisseur, renvoie `null` : les composants doivent alors tout refuser.

**Paramètres** : aucun.

**Retour** : les règles et le sujet, ou `null` hors d'un fournisseur.

**Erreurs** : aucune.

**Exemple**

```ts
import { usePermissions } from "@etiennea20/adr-react/permissions";

const permissions = usePermissions();
const actions = ["read", "cancel"].filter(
  (action) =>
    permissions &&
    canPerform(permissions.definition, permissions.subject, { action, resource: "loan" }),
);
```

### `IPermissionsContext`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `permissions`                                                        |
| Point d'entrée | `@etiennea20/adr-react/permissions`                                  |
| Statut         | stable                                                               |
| Depuis         | 0.3.0                                                                |
| Source         | `src/permissions/permissions-provider/permissions-provider.tsx`      |
| Tests          | `src/permissions/permissions-provider/permissions-provider.test.tsx` |

**Signature**

```ts
interface IPermissionsContext {
  definition: IPermissionsDefinition;
  subject: unknown;
}
```

**Description** : règles et sujet fournis aux composants par `PermissionsProvider`.

**Paramètres** (membres)

- `definition` : règles par rôle reçues du back (`PermissionsService.definition` d'adr-nest).
- `subject` : utilisateur connecté (avec ses `roles`), ou `null` s'il n'est pas connecté.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IPermissionsContext } from "@etiennea20/adr-react/permissions";

const value: IPermissionsContext = { definition, subject: { id: "m-1", roles: ["member"] } };
```

### `IPermissionsProviderProps`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `permissions`                                                        |
| Point d'entrée | `@etiennea20/adr-react/permissions`                                  |
| Statut         | stable                                                               |
| Depuis         | 0.3.0                                                                |
| Source         | `src/permissions/permissions-provider/permissions-provider.tsx`      |
| Tests          | `src/permissions/permissions-provider/permissions-provider.test.tsx` |

**Signature**

```ts
interface IPermissionsProviderProps {
  definition: IPermissionsDefinition;
  subject: unknown;
  children: ReactNode;
}
```

**Description** : props de `PermissionsProvider`.

**Paramètres** (props)

- `definition` : règles par rôle reçues du back.
- `subject` : utilisateur connecté, ou `null`.
- `children` : application ou zone concernée.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IPermissionsProviderProps } from "@etiennea20/adr-react/permissions";

const props: IPermissionsProviderProps = { definition, subject: me, children: <App /> };
```

### `useCan`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `permissions`                              |
| Point d'entrée | `@etiennea20/adr-react/permissions`        |
| Statut         | stable                                     |
| Depuis         | 0.3.0                                      |
| Source         | `src/permissions/use-can/use-can.ts`       |
| Tests          | `src/permissions/use-can/use-can.test.tsx` |

**Signature**

```ts
function useCan(action: string, resource: string, target?: object): boolean;
```

**Description** : indique si l'utilisateur connecté peut faire une action, avec les règles du back et le même évaluateur que lui (`canPerform` d'adr-misc) : sur au moins une ressource du type, ou sur la ressource `target` (conditions `where`, références `$subject.…`). À utiliser pour masquer ou désactiver une action interdite. Refus par défaut : hors d'un `PermissionsProvider`, sans utilisateur, ou en cas de doute. Le back revérifie toujours.

**Paramètres**

- `action` : action (`"cancel"`).
- `resource` : type de ressource (`"loan"`).
- `target` : ressource chargée, pour les règles conditionnelles.

**Retour** : `true` si l'action est permise.

**Erreurs** : aucune.

**Exemple**

```tsx
import { useCan } from "@etiennea20/adr-react/permissions";

const canCancel = useCan("cancel", "loan", loan);
<Button disabled={!canCancel}>Annuler le prêt</Button>;
```

## fetch

Point d'entrée `@etiennea20/adr-react/fetch` : erreurs d'API typées pour Axios et TanStack Query.

### `installApiErrorInterceptor`

| Champ          | Valeur                                                                          |
| -------------- | ------------------------------------------------------------------------------- |
| Catégorie      | `fetch`                                                                         |
| Point d'entrée | `@etiennea20/adr-react/fetch`                                                   |
| Statut         | stable                                                                          |
| Depuis         | 0.3.0                                                                           |
| Source         | `src/fetch/install-api-error-interceptor/install-api-error-interceptor.ts`      |
| Tests          | `src/fetch/install-api-error-interceptor/install-api-error-interceptor.test.ts` |

**Signature**

```ts
function installApiErrorInterceptor(instance: AxiosInstance): () => void;
```

**Description** : ajoute à une instance Axios un intercepteur de réponse qui rejette toute réponse d'erreur avec une `ApiRequestError` typée (voir `toApiRequestError`). À appeler une fois à la création du client HTTP de l'application : les `useQuery`, `useMutation` et soumissions de formulaire reçoivent alors des erreurs au format d'erreur d'API (statut, code stable, problèmes par champ, `requestId`). Les erreurs sans réponse (réseau, annulation) restent des erreurs Axios.

**Paramètres**

- `instance` : instance Axios de l'application.

**Retour** : une fonction qui retire l'intercepteur.

**Erreurs** : aucune.

**Exemple**

```ts
import { installApiErrorInterceptor } from "@etiennea20/adr-react/fetch";

export const api = axios.create({ baseURL: "/api" });
installApiErrorInterceptor(api);
```

### `toApiRequestError`

| Champ          | Valeur                                                        |
| -------------- | ------------------------------------------------------------- |
| Catégorie      | `fetch`                                                       |
| Point d'entrée | `@etiennea20/adr-react/fetch`                                 |
| Statut         | stable                                                        |
| Depuis         | 0.3.0                                                         |
| Source         | `src/fetch/to-api-request-error/to-api-request-error.ts`      |
| Tests          | `src/fetch/to-api-request-error/to-api-request-error.test.ts` |

**Signature**

```ts
function toApiRequestError(error: unknown): Promise<unknown>;
```

**Description** : convertit l'erreur d'une requête Axios en `ApiRequestError` (`@etiennea20/adr-misc/contract`) dès que le serveur a répondu : le corps est normalisé par `toApiError` (format RFC 9457, ou erreur générique déduite du statut), et l'identifiant de corrélation est lu dans le corps ou l'en-tête `x-request-id`. L'erreur Axios d'origine reste dans `cause`. À utiliser quand l'intercepteur (`installApiErrorInterceptor `) ne convient pas (appel isolé, client HTTP partagé). Toute autre valeur (erreur réseau sans réponse, annulation, erreur non Axios) est renvoyée telle quelle. Le corps d'une requête de téléchargement (`responseType: "blob"`) est lui aussi décodé.

**Paramètres**

- `error` : valeur rejetée par Axios.

**Retour** : une `ApiRequestError`, ou `error` inchangée.

**Erreurs** : aucune.

**Exemple**

```ts
import { toApiRequestError } from "@etiennea20/adr-react/fetch";

try {
  await api.get("/books/42");
} catch (caught) {
  const error = await toApiRequestError(caught);
  if (isApiRequestError(error) && error.status === 404) showNotFound();
}
```

### `shouldRetryApiError`

| Champ          | Valeur                                                            |
| -------------- | ----------------------------------------------------------------- |
| Catégorie      | `fetch`                                                           |
| Point d'entrée | `@etiennea20/adr-react/fetch`                                     |
| Statut         | stable                                                            |
| Depuis         | 0.3.0                                                             |
| Source         | `src/fetch/should-retry-api-error/should-retry-api-error.ts`      |
| Tests          | `src/fetch/should-retry-api-error/should-retry-api-error.test.ts` |

**Signature**

```ts
function shouldRetryApiError(failureCount: number, error: unknown): boolean;
```

**Description** : indique si TanStack Query doit retenter une requête en échec : jamais pour une erreur du client (4xx d'une `ApiRequestError`, sauf 408 et 429), qui échouerait à l'identique ; jusqu'à trois fois pour une erreur serveur (5xx) ou réseau. À passer à l'option `retry` d'une requête, ou à toutes via `createApiQueryClient `.

**Paramètres**

- `failureCount` : nombre d'échecs déjà subis (fourni par TanStack Query).
- `error` : erreur du dernier essai.

**Retour** : `true` s'il faut retenter.

**Erreurs** : aucune.

**Exemple**

```ts
import { shouldRetryApiError } from "@etiennea20/adr-react/fetch";

useQuery({ queryKey: ["books"], queryFn: fetchBooks, retry: shouldRetryApiError });
```

### `createApiHttpClient`

| Champ          | Valeur                                                            |
| -------------- | ----------------------------------------------------------------- |
| Catégorie      | `fetch`                                                           |
| Point d'entrée | `@etiennea20/adr-react/fetch`                                     |
| Statut         | stable                                                            |
| Depuis         | 0.4.0                                                             |
| Source         | `src/fetch/create-api-http-client/create-api-http-client.ts`      |
| Tests          | `src/fetch/create-api-http-client/create-api-http-client.test.ts` |

**Signature**

```ts
function createApiHttpClient(config?: CreateAxiosDefaults): AxiosInstance;
```

**Description** : crée le client HTTP Axios d'une application qui appelle une API au format d'erreur du contrat : `axios.create(config)` suivi de `installApiErrorInterceptor`, si bien que toute réponse d'erreur est rejetée avec une `ApiRequestError` typée. À utiliser une fois, au démarrage, pour le client passé à `HttpProvider` (ou utilisé directement dans les fonctions de requête). Pour ajouter d'autres intercepteurs (authentification), les poser sur l'instance renvoyée.

**Paramètres**

- `config` : configuration Axios (`baseURL`, `timeout`, `headers`, `withCredentials`…).

**Retour** : l'instance Axios, avec l'intercepteur d'erreurs d'API.

**Erreurs** : aucune.

**Exemple**

```tsx
import { createApiHttpClient } from "@etiennea20/adr-react/fetch";

const api = createApiHttpClient({ baseURL: "/api", timeout: 10_000 });
const queryClient = createApiQueryClient();

<QueryClientProvider client={queryClient}>
  <HttpProvider client={api}>
    <App />
  </HttpProvider>
</QueryClientProvider>;
```

### `createApiQueryClient`

| Champ          | Valeur                                                              |
| -------------- | ------------------------------------------------------------------- |
| Catégorie      | `fetch`                                                             |
| Point d'entrée | `@etiennea20/adr-react/fetch`                                       |
| Statut         | stable                                                              |
| Depuis         | 0.3.0                                                               |
| Source         | `src/fetch/create-api-query-client/create-api-query-client.ts`      |
| Tests          | `src/fetch/create-api-query-client/create-api-query-client.test.ts` |

**Signature**

```ts
function createApiQueryClient(config?: QueryClientConfig): QueryClient;
```

**Description** : crée le `QueryClient` de l'application avec une politique de nouvel essai adaptée au format d'erreur d'API (`shouldRetryApiError` : pas de nouvel essai pour une erreur 4xx). À utiliser à la place de `new QueryClient()`. Les options fournies sont prioritaires, y compris `defaultOptions.queries.retry`. Les mutations gardent le comportement de TanStack Query (aucun nouvel essai).

**Paramètres**

- `config` : configuration de TanStack Query (cache, options par défaut…).

**Retour** : le client.

**Erreurs** : aucune.

**Exemple**

```tsx
import { createApiQueryClient } from "@etiennea20/adr-react/fetch";

const queryClient = createApiQueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } });
<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
```

### `ApiQueryError`

| Champ          | Valeur                                                              |
| -------------- | ------------------------------------------------------------------- |
| Catégorie      | `fetch`                                                             |
| Point d'entrée | `@etiennea20/adr-react/fetch`                                       |
| Statut         | stable                                                              |
| Depuis         | 0.3.0                                                               |
| Source         | `src/fetch/create-api-query-client/create-api-query-client.ts`      |
| Tests          | `src/fetch/create-api-query-client/create-api-query-client.test.ts` |

**Signature**

```ts
type ApiQueryError = ApiRequestError | Error;
```

**Description** : erreur reçue par une requête ou une mutation quand le client HTTP utilise `installApiErrorInterceptor` : une erreur d'API typée, ou une erreur réseau. À déclarer comme erreur par défaut de TanStack Query pour typer `error` partout : `declare module "@tanstack/react-query" { interface Register { defaultError: ApiQueryError } }`.

**Paramètres** : aucun.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { ApiQueryError } from "@etiennea20/adr-react/fetch";

const { error } = useQuery<IBook[], ApiQueryError>({ queryKey: ["books"], queryFn });
```

### `downloadFile`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `fetch`                                         |
| Point d'entrée | `@etiennea20/adr-react/fetch`                   |
| Statut         | stable                                          |
| Depuis         | 0.3.0                                           |
| Source         | `src/fetch/download-file/download-file.ts`      |
| Tests          | `src/fetch/download-file/download-file.test.ts` |

**Signature**

```ts
function downloadFile(
  request: () => Promise<AxiosResponse<Blob>>,
  options?: IDownloadFileOptions,
): Promise<string>;
```

**Description** : télécharge un export du back (adr-nest) : exécute la requête (à faire avec `responseType: "blob"`), enregistre le fichier sous le nom de l'en-tête `Content-Disposition` (`filename*` en UTF-8, sinon `filename`) et renvoie ce nom. En cas d'échec, rejette une `ApiRequestError` lue dans le corps de l'erreur (même reçu en `Blob`) : en particulier `400 EXPORT_LIMIT_EXCEEDED` quand l'export dépasse la limite de lignes, à afficher avec `DownloadButton` ou `ApiErrorAlert`.

**Paramètres**

- `request` : requête Axios qui renvoie le fichier.
- `options` : nom de repli.

**Retour** : le nom sous lequel le fichier a été enregistré.

**Erreurs** : `ApiRequestError` (ou l'erreur d'origine sans réponse) si la requête échoue.

**Exemple**

```ts
import { downloadFile } from "@etiennea20/adr-react/fetch";

await downloadFile(() =>
  api.get("/books/export", {
    params: { ...toListQuerySearchParams(query), format: "csv" },
    responseType: "blob",
  }),
);
```

### `IDownloadFileOptions`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `fetch`                                         |
| Point d'entrée | `@etiennea20/adr-react/fetch`                   |
| Statut         | stable                                          |
| Depuis         | 0.3.0                                           |
| Source         | `src/fetch/download-file/download-file.ts`      |
| Tests          | `src/fetch/download-file/download-file.test.ts` |

**Signature**

```ts
interface IDownloadFileOptions {
  fallbackFileName?: string | undefined;
}
```

**Description** : options de `downloadFile`.

**Paramètres** (membres)

- `fallbackFileName` (optionnel) : nom utilisé si la réponse n'a pas d'en-tête `Content-Disposition`. Par défaut : « export ».

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IDownloadFileOptions } from "@etiennea20/adr-react/fetch";

const options: IDownloadFileOptions = { fallbackFileName: "livres.csv" };
```

### `HttpMutationUrl`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `fetch`                                                     |
| Point d'entrée | `@etiennea20/adr-react/fetch`                               |
| Statut         | stable                                                      |
| Depuis         | 0.3.0                                                       |
| Source         | `src/fetch/http-mutation-types/http-mutation-types.ts`      |
| Tests          | `src/fetch/http-mutation-types/http-mutation-types.test.ts` |

**Signature**

```ts
type HttpMutationUrl<TVariables> = string | ((variables: TVariables) => string);
```

**Description** : URL d'une écriture : fixe, ou calculée à partir des variables de `mutate` (identifiant).

**Paramètres**

- `TVariables` (générique) : variables passées à `mutate`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { HttpMutationUrl } from "@etiennea20/adr-react/fetch";

const url: HttpMutationUrl<{ id: string }> = ({ id }) => `/livres/${id}`;
```

### `IUseHttpMutationOptions`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `fetch`                                                     |
| Point d'entrée | `@etiennea20/adr-react/fetch`                               |
| Statut         | stable                                                      |
| Depuis         | 0.3.0                                                       |
| Source         | `src/fetch/http-mutation-types/http-mutation-types.ts`      |
| Tests          | `src/fetch/http-mutation-types/http-mutation-types.test.ts` |

**Signature**

```ts
interface IUseHttpMutationOptions<TResult, TVariables> extends Omit<
  UseMutationOptions<TResult, ApiQueryError, TVariables>,
  "mutationFn"
> {
  body?: ((variables: TVariables) => unknown) | undefined;
  invalidate?: readonly string[] | false | undefined;
  parse?: ((data: unknown) => TResult) | undefined;
  snackbar?: boolean | undefined;
}
```

**Description** : options de `useHttpPost`, `useHttpPut`, `useHttpPatch` et `useHttpDelete` : celles de `useMutation` (sauf la fonction), et la requête.

**Paramètres** (membres)

- `body` (optionnel) : corps envoyé, calculé à partir des variables (par exemple sans l'identifiant déjà dans l'URL). Par défaut : les variables (`POST`, `PUT`, `PATCH`), aucun corps (`DELETE`).
- `invalidate` (optionnel) : URLs dont le cache est rafraîchi après une réussite (toutes les requêtes `useHttp*` sous chacune, voir `httpQueryKey`), ou `false`. Par défaut : la collection écrite, c'est-à-dire l'URL d'un `POST`, et l'URL sans son dernier segment pour `PUT`, `PATCH` et `DELETE` (`/livres/42` rafraîchit `/livres` et ses fiches).
- `parse` (optionnel) : valide le corps de la réponse. Par défaut : accepté tel quel.
- `snackbar` (optionnel) : `false` : aucune snackbar pour cette écriture, réussie ou non. Sans effet hors d'un `HttpSnackbarProvider` (`@etiennea20/adr-react/http-snackbar`). Par défaut `true`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IUseHttpMutationOptions } from "@etiennea20/adr-react/fetch";

const options: IUseHttpMutationOptions<ILoan, { bookId: string }> = {
  invalidate: ["/prets", "/livres"],
  onSuccess: (loan) => notify(`Prêt ${loan.id} enregistré`),
};
```

### `HttpProvider`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `fetch`                                          |
| Point d'entrée | `@etiennea20/adr-react/fetch`                    |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/fetch/http-provider/http-provider.tsx`      |
| Tests          | `src/fetch/http-provider/http-provider.test.tsx` |

**Signature**

```ts
function HttpProvider(props: IHttpProviderProps): ReactElement;
```

**Description** : fournit l'instance Axios aux hooks `useHttp*` (`useHttpGet`, `useHttpGetList`, `useHttpPost`, `useHttpCrud`…). À poser une fois à la racine, sous le `QueryClientProvider` de TanStack Query (créé avec `createApiQueryClient`). Les hooks convertissent eux-mêmes les erreurs en `ApiRequestError` : aucun intercepteur n'est nécessaire. Deux API différentes : deux providers imbriqués, le plus proche l'emporte.

**Paramètres** : `props`, voir [`IHttpProviderProps`](#ihttpproviderprops).

**Retour** : le contexte autour de `children`.

**Erreurs** : aucune.

**Exemple**

```tsx
import { HttpProvider, createApiQueryClient } from "@etiennea20/adr-react/fetch";

const api = axios.create({ baseURL: "/api" });
const queryClient = createApiQueryClient();

<QueryClientProvider client={queryClient}>
  <HttpProvider client={api}>
    <App />
  </HttpProvider>
</QueryClientProvider>;
```

### `IHttpProviderProps`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `fetch`                                          |
| Point d'entrée | `@etiennea20/adr-react/fetch`                    |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/fetch/http-provider/http-provider.tsx`      |
| Tests          | `src/fetch/http-provider/http-provider.test.tsx` |

**Signature**

```ts
interface IHttpProviderProps {
  client: AxiosInstance;
  children: ReactNode;
}
```

**Description** : props de `HttpProvider`.

**Paramètres** (props)

- `client` : instance Axios de l'application (`baseURL`, jeton, intercepteurs).
- `children` : application, ou partie de l'application, qui appelle l'API.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IHttpProviderProps } from "@etiennea20/adr-react/fetch";

const props: IHttpProviderProps = { client: api, children: <App /> };
```

### `httpQueryKey`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `fetch`                                           |
| Point d'entrée | `@etiennea20/adr-react/fetch`                     |
| Statut         | stable                                            |
| Depuis         | 0.3.0                                             |
| Source         | `src/fetch/http-query-key/http-query-key.ts`      |
| Tests          | `src/fetch/http-query-key/http-query-key.test.ts` |

**Signature**

```ts
function httpQueryKey(url: string, params?: object): QueryKey;
```

**Description** : clé TanStack Query des hooks `useHttp*` : `["http", ...segments de l'URL, paramètres]`. Les segments séparés rendent l'invalidation hiérarchique : la clé de `"/livres"` (sans paramètres) couvre la liste (`"/livres"` avec sa requête) et chaque fiche (`"/livres/42"`). À utiliser pour invalider ou précharger à la main (`queryClient.invalidateQueries`).

**Paramètres**

- `url` : URL de la ressource (la partie après `?` est ignorée).
- `params` : paramètres de la requête, s'il y en a.

**Retour** : la clé.

**Erreurs** : aucune.

**Exemple**

```ts
import { httpQueryKey } from "@etiennea20/adr-react/fetch";

httpQueryKey("/livres/42"); // ["http", "livres", "42"]
httpQueryKey("/livres", { page: 2 }); // ["http", "livres", { page: 2 }]
await queryClient.invalidateQueries({ queryKey: httpQueryKey("/livres") });
```

### `useApiMutation`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `fetch`                                                |
| Point d'entrée | `@etiennea20/adr-react/fetch`                          |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/fetch/use-api-mutation/use-api-mutation.ts`       |
| Tests          | `src/fetch/use-api-mutation/use-api-mutation.test.tsx` |

**Signature**

```ts
function useApiMutation<TData, TVariables = void, TContext = unknown>(
  options: UseMutationOptions<TData, ApiQueryError, TVariables, TContext>,
): UseMutationResult<TData, ApiQueryError, TVariables, TContext>;
```

**Description** : `useMutation` de TanStack Query dont l'erreur est une `ApiRequestError` : une réponse d'erreur d'Axios levée par `mutationFn` est convertie au format d'erreur d'API, prête pour `RHFForm` (problèmes posés sur les champs) ou `ApiErrorAlert`. À utiliser pour une écriture qui ne passe pas par `useHttpPost` et ses variantes (client généré, plusieurs requêtes enchaînées).

**Paramètres**

- `TData` (générique) : donnée renvoyée.
- `TVariables` (générique) : variables passées à `mutate`.
- `TContext` (générique) : contexte de `onMutate`.
- `options` : options de `useMutation`.

**Retour** : le résultat de `useMutation`, erreur typée.

**Erreurs** : `ApiRequestError` jamais à l'appel : l'erreur convertie est rejetée vers TanStack Query, qui l'expose dans `error`.

**Exemple**

```tsx
import { useApiMutation } from "@etiennea20/adr-react/fetch";

const borrow = useApiMutation({
  mutationFn: (bookId: string) => api.post("/prets", { bookId }).then((r) => r.data),
});
<Button loading={borrow.isPending} onClick={() => borrow.mutate(book.id)}>
  Emprunter
</Button>;
```

### `useApiQuery`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `fetch`                                          |
| Point d'entrée | `@etiennea20/adr-react/fetch`                    |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/fetch/use-api-query/use-api-query.ts`       |
| Tests          | `src/fetch/use-api-query/use-api-query.test.tsx` |

**Signature**

```ts
function useApiQuery<TData, TQueryKey extends QueryKey = QueryKey>(
  options: UseQueryOptions<TData, ApiQueryError, TData, TQueryKey>,
): UseQueryResult<TData, ApiQueryError>;
```

**Description** : `useQuery` de TanStack Query dont l'erreur est une `ApiRequestError` : une réponse d'erreur d'Axios levée par `queryFn` est convertie au format d'erreur d'API (titre, problèmes par champ, `requestId`), prête pour `ApiErrorAlert` ou `AsyncContent`. À utiliser pour une requête qui ne passe pas par les hooks `useHttp*` (client généré, autre instance, appel combinant plusieurs requêtes). Pour un simple `GET`, `useHttpGet` est plus court.

**Paramètres**

- `TData` (générique) : donnée renvoyée.
- `TQueryKey` (générique) : clé de la requête.
- `options` : options de `useQuery`.

**Retour** : le résultat de `useQuery`, erreur typée.

**Erreurs** : `ApiRequestError` jamais à l'appel : l'erreur convertie est rejetée vers TanStack Query, qui l'expose dans `error`.

**Exemple**

```tsx
import { useApiQuery } from "@etiennea20/adr-react/fetch";

const stats = useApiQuery({
  queryKey: ["statistiques", year],
  queryFn: ({ signal }) => api.get(`/stats/${year}`, { signal }).then((r) => r.data),
});
<AsyncContent isLoading={stats.isPending} error={stats.error}>
  …
</AsyncContent>;
```

### `useHttpClient`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `fetch`                                              |
| Point d'entrée | `@etiennea20/adr-react/fetch`                        |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/fetch/use-http-client/use-http-client.ts`       |
| Tests          | `src/fetch/use-http-client/use-http-client.test.tsx` |

**Signature**

```ts
function useHttpClient(): AxiosInstance;
```

**Description** : renvoie l'instance Axios du `HttpProvider` englobant. À utiliser pour une requête que les hooks `useHttp*` ne couvrent pas (envoi de fichier avec progression, flux) en gardant la même configuration (`baseURL`, jeton).

**Paramètres** : aucun.

**Retour** : L'instance Axios.

**Erreurs** : `Error` si aucun `HttpProvider` n'englobe le composant.

**Exemple**

```tsx
import { useHttpClient } from "@etiennea20/adr-react/fetch";

const api = useHttpClient();
await api.post("/livres/42/couverture", formData, { onUploadProgress });
```

### `useHttpCrud`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `fetch`                                          |
| Point d'entrée | `@etiennea20/adr-react/fetch`                    |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/fetch/use-http-crud/use-http-crud.ts`       |
| Tests          | `src/fetch/use-http-crud/use-http-crud.test.tsx` |

**Signature**

```ts
function useHttpCrud<TItem, TCreate = Partial<TItem>, TUpdate = Partial<TItem>>(
  resourceUrl: string,
  options?: IUseHttpCrudOptions<TItem>,
): IHttpCrud<TItem, TCreate, TUpdate>;
```

**Description** : toutes les opérations d'une ressource REST d'adr-nest à partir de son URL : liste paginée, fiche, création, modification et suppression, avec les conventions des hooks `useHttp*` (erreurs au format d'API, cache rafraîchi après chaque écriture). À utiliser dans une page de gestion d'une entité, avec `useCrudDisclosure` pour la fenêtre de création ou de modification et `RHFForm` pour le formulaire (`create.mutateAsync` comme `onSubmit` : les erreurs de validation du back vont sur les champs). Pour les écritures seules (la liste est chargée ailleurs), utiliser `useHttpCrudMutations`.

**Paramètres**

- `TItem` (générique) : entité de la ressource.
- `TCreate` (générique) : corps de la création.
- `TUpdate` (générique) : corps de la modification.
- `resourceUrl` : URL de la collection (`/livres`).
- `options` : voir `IUseHttpCrudOptions`.

**Retour** : les requêtes et écritures.

**Erreurs** : `Error` si aucun `HttpProvider` n'englobe le composant.

**Exemple**

```tsx
import { useHttpCrud } from "@etiennea20/adr-react/fetch";

const [query, setQuery] = useListQuery<BookListQuery>();
const crud = useCrudDisclosure<IBook>();
const books = useHttpCrud<IBook, ICreateBook, IUpdateBook>("/livres", { listQuery: query });

const save = (values: ICreateBook) =>
  crud.item
    ? books.update.mutateAsync({ id: crud.item.id, data: values })
    : books.create.mutateAsync(values);
<DataTable
  label="Livres"
  columns={columns}
  page={books.list.data}
  query={query}
  onQueryChange={setQuery}
/>;
```

### `IUseHttpCrudOptions`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `fetch`                                          |
| Point d'entrée | `@etiennea20/adr-react/fetch`                    |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/fetch/use-http-crud/use-http-crud.ts`       |
| Tests          | `src/fetch/use-http-crud/use-http-crud.test.tsx` |

**Signature**

```ts
interface IUseHttpCrudOptions<TItem> extends IUseHttpCrudMutationsOptions<TItem> {
  listQuery?: object | null | undefined;
  id?: CrudId | null | undefined;
  parsePage?: ((data: unknown) => IPage<TItem>) | undefined;
}
```

**Description** : options de `useHttpCrud` : celles de `useHttpCrudMutations` (`updateMethod`, `parseItem`), plus la liste et la fiche.

**Paramètres** (membres)

- `listQuery` (optionnel) : requête de la liste ; sans elle (ou `null`), la liste n'est pas chargée.
- `id` (optionnel) : identifiant de la fiche à charger ; sans lui (ou `null`), la fiche n'est pas chargée.
- `parsePage` (optionnel) : valide une page reçue.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IUseHttpCrudOptions } from "@etiennea20/adr-react/fetch";

const options: IUseHttpCrudOptions<IBook> = { listQuery: query, id: selectedId };
```

### `ICrudUpdateVariables`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `fetch`                                                              |
| Point d'entrée | `@etiennea20/adr-react/fetch`                                        |
| Statut         | stable                                                               |
| Depuis         | 0.3.0                                                                |
| Source         | `src/fetch/use-http-crud-mutations/use-http-crud-mutations.ts`       |
| Tests          | `src/fetch/use-http-crud-mutations/use-http-crud-mutations.test.tsx` |

**Signature**

```ts
interface ICrudUpdateVariables<TUpdate> {
  id: CrudId;
  data: TUpdate;
}
```

**Description** : variables de la modification de `useHttpCrud` et `useHttpCrudMutations` : l'identifiant (dans l'URL) et les champs envoyés.

**Paramètres** (membres)

- `id` : identifiant de l'entité.
- `data` : champs envoyés.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { ICrudUpdateVariables } from "@etiennea20/adr-react/fetch";

const variables: ICrudUpdateVariables<IUpdateBook> = { id: "b-42", data: { title: "Dune" } };
```

### `IHttpCrud`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `fetch`                                          |
| Point d'entrée | `@etiennea20/adr-react/fetch`                    |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/fetch/use-http-crud/use-http-crud.ts`       |
| Tests          | `src/fetch/use-http-crud/use-http-crud.test.tsx` |

**Signature**

```ts
interface IHttpCrud<TItem, TCreate, TUpdate> extends IHttpCrudMutations<TItem, TCreate, TUpdate> {
  list: UseQueryResult<IPage<TItem>, ApiQueryError>;
  detail: UseQueryResult<TItem, ApiQueryError>;
}
```

**Description** : requêtes et écritures renvoyées par `useHttpCrud` : la liste, la fiche, et les écritures de `useHttpCrudMutations` (`create`, `update`, `remove`, `pendingIds`, `isPending`).

**Paramètres** (membres)

- `list` : page de la liste (`GET <ressource>`), si `listQuery` est fourni.
- `detail` : fiche (`GET <ressource>/<id>`), si `id` est fourni.
- `create`, `update`, `remove`, `pendingIds`, `isPending` : voir `IHttpCrudMutations`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import { useHttpCrud } from "@etiennea20/adr-react/fetch";
import type { IHttpCrud } from "@etiennea20/adr-react/fetch";

const books: IHttpCrud<IBook, ICreateBook, IUpdateBook> = useHttpCrud("/livres");
```

### `useHttpCrudMutations`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `fetch`                                                              |
| Point d'entrée | `@etiennea20/adr-react/fetch`                                        |
| Statut         | stable                                                               |
| Depuis         | 0.4.0                                                                |
| Source         | `src/fetch/use-http-crud-mutations/use-http-crud-mutations.ts`       |
| Tests          | `src/fetch/use-http-crud-mutations/use-http-crud-mutations.test.tsx` |

**Signature**

```ts
function useHttpCrudMutations<TItem, TCreate = Partial<TItem>, TUpdate = Partial<TItem>>(
  resourceUrl: string,
  options?: IUseHttpCrudMutationsOptions<TItem>,
): IHttpCrudMutations<TItem, TCreate, TUpdate>;
```

**Description** : écritures d'une ressource REST d'adr-nest, sans la liste ni la fiche : création, modification et suppression avec les conventions des hooks `useHttp*` (erreurs au format d'API, cache de la ressource rafraîchi après chaque écriture), et les identifiants en cours d'écriture. À utiliser quand la liste est déjà chargée ailleurs (autre composant, `useHttpGetList` avec des options propres), dans une fenêtre de modification ou dans une ligne de liste qui se désactive pendant l'envoi (`isPending(todo.id)`). Pour une page complète (liste, fiche et écritures), utiliser `useHttpCrud`, qui renvoie les mêmes écritures. Les identifiants en cours sont partagés par tous les hooks CRUD de la même URL de ressource.

**Paramètres**

- `TItem` (générique) : entité de la ressource.
- `TCreate` (générique) : corps de la création.
- `TUpdate` (générique) : corps de la modification.
- `resourceUrl` : URL de la collection (`/livres`).
- `options` : voir `IUseHttpCrudMutationsOptions`.

**Retour** : les écritures et les identifiants en cours.

**Erreurs** : `Error` si aucun `HttpProvider` n'englobe le composant.

**Exemple**

```tsx
import { useHttpCrudMutations } from "@etiennea20/adr-react/fetch";

const todos = useHttpCrudMutations<ITodo, ICreateTodo, IUpdateTodo>("/todos");

<Checkbox
  checked={todo.done}
  disabled={todos.isPending(todo.id)}
  onChange={(event) => todos.update.mutate({ id: todo.id, data: { done: event.target.checked } })}
/>;
```

### `IUseHttpCrudMutationsOptions`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `fetch`                                                              |
| Point d'entrée | `@etiennea20/adr-react/fetch`                                        |
| Statut         | stable                                                               |
| Depuis         | 0.4.0                                                                |
| Source         | `src/fetch/use-http-crud-mutations/use-http-crud-mutations.ts`       |
| Tests          | `src/fetch/use-http-crud-mutations/use-http-crud-mutations.test.tsx` |

**Signature**

```ts
interface IUseHttpCrudMutationsOptions<TItem> {
  updateMethod?: "patch" | "put" | undefined;
  parseItem?: ((data: unknown) => TItem) | undefined;
  snackbar?: boolean | undefined;
}
```

**Description** : options de `useHttpCrudMutations` (et de `useHttpCrud`, qui les étend).

**Paramètres** (membres)

- `updateMethod` (optionnel) : méthode de modification. Par défaut `patch` (convention d'adr-nest).
- `parseItem` (optionnel) : valide une entité reçue (fiche, création, modification).
- `snackbar` (optionnel) : `false` : aucune snackbar pour les écritures de cette ressource. Sans effet hors d'un `HttpSnackbarProvider` (`@etiennea20/adr-react/http-snackbar`). Par défaut `true`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IUseHttpCrudMutationsOptions } from "@etiennea20/adr-react/fetch";

const options: IUseHttpCrudMutationsOptions<IBook> = {
  updateMethod: "put",
  parseItem: bookSchema.parse,
};
```

### `IHttpCrudMutations`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `fetch`                                                              |
| Point d'entrée | `@etiennea20/adr-react/fetch`                                        |
| Statut         | stable                                                               |
| Depuis         | 0.4.0                                                                |
| Source         | `src/fetch/use-http-crud-mutations/use-http-crud-mutations.ts`       |
| Tests          | `src/fetch/use-http-crud-mutations/use-http-crud-mutations.test.tsx` |

**Signature**

```ts
interface IHttpCrudMutations<TItem, TCreate, TUpdate> {
  create: UseMutationResult<TItem, ApiQueryError, TCreate>;
  update: UseMutationResult<TItem, ApiQueryError, ICrudUpdateVariables<TUpdate>>;
  remove: UseMutationResult<unknown, ApiQueryError, CrudId>;
  pendingIds: ReadonlySet<CrudId>;
  isPending: (id: CrudId) => boolean;
}
```

**Description** : écritures renvoyées par `useHttpCrudMutations` (et par `useHttpCrud`).

**Paramètres** (membres)

- `create` : création (`POST <ressource>`).
- `update` : modification (`PATCH` ou `PUT <ressource>/<id>`), avec `{ id, data }`.
- `remove` : suppression (`DELETE <ressource>/<id>`), avec l'identifiant.
- `pendingIds` : identifiants dont une modification ou une suppression est en cours, tels que passés à `mutate`. Partagé par tous les hooks CRUD de la même URL de ressource, y compris les envois simultanés (contrairement à `update.variables`, qui ne garde que le dernier).
- `isPending` : indique si une modification ou une suppression de l'entité est en cours (`3` et `"3"` sont le même identifiant). Pratique pour désactiver la ligne d'une liste.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import { useHttpCrudMutations } from "@etiennea20/adr-react/fetch";
import type { IHttpCrudMutations } from "@etiennea20/adr-react/fetch";

const books: IHttpCrudMutations<IBook, ICreateBook, IUpdateBook> = useHttpCrudMutations("/livres");
```

### `useHttpDelete`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `fetch`                                              |
| Point d'entrée | `@etiennea20/adr-react/fetch`                        |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/fetch/use-http-delete/use-http-delete.ts`       |
| Tests          | `src/fetch/use-http-delete/use-http-delete.test.tsx` |

**Signature**

```ts
function useHttpDelete<TResult = unknown, TVariables = void>(
  url: HttpMutationUrl<TVariables>,
  options?: IUseHttpMutationOptions<TResult, TVariables>,
): UseMutationResult<TResult, ApiQueryError, TVariables>;
```

**Description** : supprime une ressource (`DELETE`) avec l'instance Axios du `HttpProvider` et TanStack Query : état d'envoi, erreur au format d'API (`409 CONFLICT` d'un livre encore emprunté, par exemple), rafraîchissement de la collection. À utiliser derrière une confirmation (`useCrudDisclosure().openDelete`). L'URL est le plus souvent une fonction de l'identifiant passé à `mutate`.

**Paramètres**

- `TResult` (générique) : corps de la réponse (souvent vide).
- `TVariables` (générique) : variables passées à `mutate` (l'identifiant, le plus souvent).
- `url` : URL de la ressource, ou fonction des variables.
- `options` : voir `IUseHttpMutationOptions`.

**Retour** : le résultat de `useMutation`.

**Erreurs** : `Error` si aucun `HttpProvider` n'englobe le composant.

**Exemple**

```tsx
import { useHttpDelete } from "@etiennea20/adr-react/fetch";

const deleteBook = useHttpDelete((id: string) => `/livres/${id}`);
<Button color="error" loading={deleteBook.isPending} onClick={() => deleteBook.mutate(book.id)}>
  Supprimer
</Button>;
```

### `useHttpDownload`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `fetch`                                                  |
| Point d'entrée | `@etiennea20/adr-react/fetch`                            |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/fetch/use-http-download/use-http-download.ts`       |
| Tests          | `src/fetch/use-http-download/use-http-download.test.tsx` |

**Signature**

```ts
function useHttpDownload(
  url: string,
  options?: IDownloadFileOptions,
): UseMutationResult<string, ApiQueryError, Record<string, unknown> | undefined>;
```

**Description** : télécharge un export du back (`createExportFile` d'adr-nest) avec l'instance Axios du `HttpProvider` : `mutate(params)` lance la requête, enregistre le fichier sous le nom de l'en-tête `Content-Disposition` et renvoie ce nom ; `isPending` et `error` (au format d'API, `400 EXPORT_LIMIT_EXCEEDED` compris) suivent l'état. À utiliser avec `DownloadButton` (`onDownload={() => exportBooks.mutateAsync(params)}`), ou un bouton maison. Les paramètres d'une liste : `toListQuerySearchParams(query)` et le format.

**Paramètres**

- `url` : URL de l'export.
- `options` : nom de repli sans en-tête `Content-Disposition`.

**Retour** : le résultat de `useMutation`, avec le nom du fichier enregistré.

**Erreurs** : `Error` si aucun `HttpProvider` n'englobe le composant.

**Exemple**

```tsx
import { useHttpDownload } from "@etiennea20/adr-react/fetch";

const exportBooks = useHttpDownload("/livres/export", { fallbackFileName: "livres.csv" });
<DownloadButton
  onDownload={() => exportBooks.mutateAsync({ ...toListQuerySearchParams(query), format: "csv" })}
>
  Exporter en CSV
</DownloadButton>;
```

### `useHttpGet`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `fetch`                                        |
| Point d'entrée | `@etiennea20/adr-react/fetch`                  |
| Statut         | stable                                         |
| Depuis         | 0.3.0                                          |
| Source         | `src/fetch/use-http-get/use-http-get.ts`       |
| Tests          | `src/fetch/use-http-get/use-http-get.test.tsx` |

**Signature**

```ts
function useHttpGet<T>(
  url: string | null | undefined,
  options?: IUseHttpGetOptions<T>,
): UseQueryResult<T, ApiQueryError>;
```

**Description** : lit une ressource (`GET`) avec l'instance Axios du `HttpProvider` et le cache de TanStack Query : chargement, erreur au format d'API, nouvelles tentatives, rafraîchissement après une écriture faite par `useHttpPost` et ses variantes sur la même ressource. À utiliser pour la fiche d'une entité ou une donnée de référence. Une URL `null` ou `undefined` met la requête en attente (identifiant pas encore connu). Pour une liste paginée, `useHttpGetList`.

**Paramètres**

- `T` (générique) : donnée renvoyée.
- `url` : URL relative à la `baseURL` de l'instance, ou `null` pour attendre.
- `options` : voir `IUseHttpGetOptions`.

**Retour** : le résultat de `useQuery`, erreur typée.

**Erreurs** : `Error` si aucun `HttpProvider` n'englobe le composant.

**Exemple**

```tsx
import { useHttpGet } from "@etiennea20/adr-react/fetch";

const book = useHttpGet<IBook>(`/livres/${bookId}`);
<AsyncContent isLoading={book.isPending} error={book.error}>
  {book.data && <BookSheet book={book.data} />}
</AsyncContent>;
```

### `IUseHttpGetOptions`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `fetch`                                        |
| Point d'entrée | `@etiennea20/adr-react/fetch`                  |
| Statut         | stable                                         |
| Depuis         | 0.3.0                                          |
| Source         | `src/fetch/use-http-get/use-http-get.ts`       |
| Tests          | `src/fetch/use-http-get/use-http-get.test.tsx` |

**Signature**

```ts
interface IUseHttpGetOptions<T> extends Omit<
  UseQueryOptions<T, ApiQueryError, T>,
  "queryKey" | "queryFn"
> {
  params?: Record<string, unknown> | undefined;
  parse?: ((data: unknown) => T) | undefined;
}
```

**Description** : options de `useHttpGet` : celles de `useQuery` (sauf la clé et la fonction), et la requête.

**Paramètres** (membres)

- `params` (optionnel) : paramètres d'URL.
- `parse` (optionnel) : valide le corps de la réponse (par exemple `bookSchema.parse`). Par défaut : accepté tel quel.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IUseHttpGetOptions } from "@etiennea20/adr-react/fetch";

const options: IUseHttpGetOptions<IBook> = { params: { expand: "auteur" }, staleTime: 60_000 };
```

### `useHttpGetList`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `fetch`                                                  |
| Point d'entrée | `@etiennea20/adr-react/fetch`                            |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/fetch/use-http-get-list/use-http-get-list.ts`       |
| Tests          | `src/fetch/use-http-get-list/use-http-get-list.test.tsx` |

**Signature**

```ts
function useHttpGetList<TItem>(
  url: string,
  query: object | null | undefined,
  options?: IUseHttpGetListOptions<TItem>,
): UseQueryResult<IPage<TItem>, ApiQueryError>;
```

**Description** : charge une page d'une liste d'adr-nest (`@ListQuery`) : la requête de liste du contrat (`filter`, `sort`, `page`, `pageSize`, `q`…) part dans l'URL, un paramètre par clé (`toListQuerySearchParams`), et la réponse est une `IPage`. Pendant le chargement d'une nouvelle page ou d'un nouveau filtre, la page précédente reste affichée (`isPlaceholderData`), sans saut du tableau. Une requête `null` met le chargement en attente. À brancher sur `DataTable` (`page={books.data}`) et `useListQuery` (`@etiennea20/adr-react/routing`).

**Paramètres**

- `TItem` (générique) : élément de la liste.
- `url` : URL de la liste.
- `query` : requête de liste (complète ou partielle), ou `null` pour attendre.
- `options` : voir `IUseHttpGetListOptions`.

**Retour** : le résultat de `useQuery`, avec la page.

**Erreurs** : `Error` si aucun `HttpProvider` n'englobe le composant.

**Exemple**

```tsx
import { useHttpGetList } from "@etiennea20/adr-react/fetch";

const [query, setQuery] = useListQuery<BookListQuery>();
const books = useHttpGetList<IBook>("/livres", query);
<DataTable
  label="Livres"
  columns={columns}
  definition={bookListQuery}
  query={query}
  onQueryChange={setQuery}
  page={books.data}
  loading={books.isFetching}
  error={books.error}
/>;
```

### `IUseHttpGetListOptions`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `fetch`                                                  |
| Point d'entrée | `@etiennea20/adr-react/fetch`                            |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/fetch/use-http-get-list/use-http-get-list.ts`       |
| Tests          | `src/fetch/use-http-get-list/use-http-get-list.test.tsx` |

**Signature**

```ts
interface IUseHttpGetListOptions<TItem> extends Omit<
  UseQueryOptions<IPage<TItem>, ApiQueryError, IPage<TItem>>,
  "queryKey" | "queryFn"
> {
  method?: "get" | "post" | undefined;
  searchPath?: string | undefined;
  parse?: ((data: unknown) => IPage<TItem>) | undefined;
}
```

**Description** : options de `useHttpGetList`.

**Paramètres** (membres)

- `method` (optionnel) : `get` (par défaut) : la requête de liste part dans l'URL ; `post` : dans le corps de `POST <url>/search`, pour des filtres trop longs pour une URL.
- `searchPath` (optionnel) : chemin ajouté à l'URL pour `method: "post"`. Par défaut `/search`.
- `parse` (optionnel) : valide la page reçue (par exemple `pageSchema(bookSchema).parse`). Par défaut : acceptée telle quelle.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IUseHttpGetListOptions } from "@etiennea20/adr-react/fetch";

const options: IUseHttpGetListOptions<IBook> = { method: "post" };
```

### `useHttpPatch`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `fetch`                                            |
| Point d'entrée | `@etiennea20/adr-react/fetch`                      |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/fetch/use-http-patch/use-http-patch.ts`       |
| Tests          | `src/fetch/use-http-patch/use-http-patch.test.tsx` |

**Signature**

```ts
function useHttpPatch<TResult = unknown, TBody = unknown>(
  url: HttpMutationUrl<TBody>,
  options?: IUseHttpMutationOptions<TResult, TBody>,
): UseMutationResult<TResult, ApiQueryError, TBody>;
```

**Description** : modifie une partie d'une ressource (`PATCH`, convention d'adr-nest) avec l'instance Axios du `HttpProvider` et TanStack Query : état d'envoi, erreur au format d'API, rafraîchissement du cache. À utiliser comme `onSubmit` d'un formulaire de modification. Après une réussite, la collection et ses fiches sont rafraîchies (`/livres/42` rafraîchit `/livres`).

**Paramètres**

- `TResult` (générique) : corps de la réponse.
- `TBody` (générique) : corps envoyé (variables de `mutate`).
- `url` : URL de la ressource (`/livres/42`), ou fonction des variables.
- `options` : voir `IUseHttpMutationOptions`.

**Retour** : le résultat de `useMutation` (`mutate`, `mutateAsync`, `isPending`, `error`).

**Erreurs** : `Error` si aucun `HttpProvider` n'englobe le composant.

**Exemple**

```tsx
import { useHttpPatch } from "@etiennea20/adr-react/fetch";

const updateBook = useHttpPatch<IBook, IUpdateBook>(`/livres/${book.id}`);
<RHFForm form={form} onSubmit={(values) => updateBook.mutateAsync(values)}>
  …
</RHFForm>;
```

### `useHttpPost`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `fetch`                                          |
| Point d'entrée | `@etiennea20/adr-react/fetch`                    |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/fetch/use-http-post/use-http-post.ts`       |
| Tests          | `src/fetch/use-http-post/use-http-post.test.tsx` |

**Signature**

```ts
function useHttpPost<TResult = unknown, TBody = unknown>(
  url: HttpMutationUrl<TBody>,
  options?: IUseHttpMutationOptions<TResult, TBody>,
): UseMutationResult<TResult, ApiQueryError, TBody>;
```

**Description** : crée une ressource (`POST`) avec l'instance Axios du `HttpProvider` et TanStack Query : état d'envoi, erreur au format d'API, rafraîchissement du cache. À utiliser comme `onSubmit` d'un `RHFForm` (`mutateAsync`) : une `ApiRequestError` de validation est posée sur les champs. Après une réussite, la liste de la collection est rafraîchie.

**Paramètres**

- `TResult` (générique) : corps de la réponse.
- `TBody` (générique) : corps envoyé (variables de `mutate`).
- `url` : URL de la collection (`/livres`), ou fonction des variables.
- `options` : voir `IUseHttpMutationOptions`.

**Retour** : le résultat de `useMutation` (`mutate`, `mutateAsync`, `isPending`, `error`).

**Erreurs** : `Error` si aucun `HttpProvider` n'englobe le composant.

**Exemple**

```tsx
import { useHttpPost } from "@etiennea20/adr-react/fetch";

const createBook = useHttpPost<IBook, ICreateBook>("/livres");
<RHFForm form={form} onSubmit={(values) => createBook.mutateAsync(values)}>
  …
</RHFForm>;
```

### `useHttpPut`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `fetch`                                        |
| Point d'entrée | `@etiennea20/adr-react/fetch`                  |
| Statut         | stable                                         |
| Depuis         | 0.3.0                                          |
| Source         | `src/fetch/use-http-put/use-http-put.ts`       |
| Tests          | `src/fetch/use-http-put/use-http-put.test.tsx` |

**Signature**

```ts
function useHttpPut<TResult = unknown, TBody = unknown>(
  url: HttpMutationUrl<TBody>,
  options?: IUseHttpMutationOptions<TResult, TBody>,
): UseMutationResult<TResult, ApiQueryError, TBody>;
```

**Description** : remplace une ressource (`PUT`) avec l'instance Axios du `HttpProvider` et TanStack Query : état d'envoi, erreur au format d'API, rafraîchissement du cache. À utiliser quand l'API attend la ressource complète ; pour une modification partielle, `useHttpPatch`. Après une réussite, la collection et ses fiches sont rafraîchies.

**Paramètres**

- `TResult` (générique) : corps de la réponse.
- `TBody` (générique) : corps envoyé (variables de `mutate`).
- `url` : URL de la ressource (`/livres/42`), ou fonction des variables.
- `options` : voir `IUseHttpMutationOptions`.

**Retour** : le résultat de `useMutation` (`mutate`, `mutateAsync`, `isPending`, `error`).

**Erreurs** : `Error` si aucun `HttpProvider` n'englobe le composant.

**Exemple**

```tsx
import { useHttpPut } from "@etiennea20/adr-react/fetch";

const replaceBook = useHttpPut<IBook, IBook>((book) => `/livres/${book.id}`);
replaceBook.mutate(book);
```

## http-snackbar

Point d'entrée `@etiennea20/adr-react/http-snackbar` (exige `@mui/material` ≥ 9, emotion et
`@etiennea20/adr-misc` ≥ 0.8 avec `zod` ; `/fetch` en plus pour les messages automatiques) : messages
affichés après chaque écriture des hooks `useHttp*`, et à la demande.

### `HttpSnackbarProvider`

| Champ          | Valeur                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Catégorie      | `http-snackbar`                                                            |
| Point d'entrée | `@etiennea20/adr-react/http-snackbar`                                      |
| Statut         | stable                                                                     |
| Depuis         | 0.9.0                                                                      |
| Source         | `src/http-snackbar/http-snackbar-provider/http-snackbar-provider.tsx`      |
| Tests          | `src/http-snackbar/http-snackbar-provider/http-snackbar-provider.test.tsx` |

**Signature**

```ts
function HttpSnackbarProvider(props: IHttpSnackbarProviderProps): ReactElement;
```

**Description** : affiche un message après chaque écriture des hooks `useHttpPost`, `useHttpPut`, `useHttpPatch`, `useHttpDelete`, `useHttpCrud` et `useHttpCrudMutations` : vert pour une réussite (4 s), rouge pour un échec (6 s). Le texte vient du back : champ `message` du corps, sinon `detail` puis `title` d'une erreur d'API, sinon un texte générique (« Suppression réussie. »). Les lectures (`useHttpGet`…) n'affichent rien, ni une erreur de validation qui porte sur des champs, déjà montrée par `RHFForm`. Les messages s'empilent (3 au plus) et une réussite ne cache jamais un échec. À poser une fois, sous `AdrThemeProvider`. Pour une écriture silencieuse, passer `snackbar: false` au hook. Si une entité a un champ `message` métier (commentaire, notification), c'est lui qui s'afficherait : utiliser `getMessage` ou `snackbar: false`.

**Paramètres** : `props`, voir [`IHttpSnackbarProviderProps`](#ihttpsnackbarproviderprops).

**Retour** : les enfants et la pile de messages.

**Erreurs** : aucune.

**Exemple**

```tsx
import { HttpProvider } from "@etiennea20/adr-react/fetch";
import { HttpSnackbarProvider } from "@etiennea20/adr-react/http-snackbar";

<HttpProvider client={api}>
  <HttpSnackbarProvider>
    <App />
  </HttpSnackbarProvider>
</HttpProvider>;
```

### `IHttpSnackbarProviderProps`

| Champ          | Valeur                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Catégorie      | `http-snackbar`                                                            |
| Point d'entrée | `@etiennea20/adr-react/http-snackbar`                                      |
| Statut         | stable                                                                     |
| Depuis         | 0.9.0                                                                      |
| Source         | `src/http-snackbar/http-snackbar-provider/http-snackbar-provider.tsx`      |
| Tests          | `src/http-snackbar/http-snackbar-provider/http-snackbar-provider.test.tsx` |

**Signature**

```ts
interface IHttpSnackbarProviderProps {
  children: ReactNode;
  successDuration?: number | null | undefined;
  errorDuration?: number | null | undefined;
  position?: IHttpSnackbarPosition | undefined;
  maxVisible?: number | undefined;
  getMessage?: ((outcome: HttpSnackbarOutcome) => string | null | undefined) | undefined;
  closeLabel?: string | undefined;
}
```

**Description** : props de `HttpSnackbarProvider`.

**Paramètres** (props)

- `children` : application, ou partie de l'application, dont les écritures affichent un message.
- `successDuration`, `errorDuration` (optionnels) : durée d'affichage d'une réussite (4000) et d'un échec (6000), en millisecondes ; `null` : jusqu'à la fermeture.
- `position` (optionnel) : position des messages. Par défaut : en bas à droite (toute la largeur sur mobile).
- `maxVisible` (optionnel) : nombre de messages visibles en même temps. Par défaut 3.
- `getMessage` (optionnel) : choisit le texte d'un résultat : un texte, `null` pour ne rien afficher, ou `undefined` pour le texte par défaut.
- `closeLabel` (optionnel) : nom du bouton de fermeture. Par défaut : « Fermer ».

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IHttpSnackbarProviderProps } from "@etiennea20/adr-react/http-snackbar";

const props: IHttpSnackbarProviderProps = { successDuration: 3000, children: <App /> };
```

### `IHttpSnackbarPosition`

| Champ          | Valeur                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Catégorie      | `http-snackbar`                                                            |
| Point d'entrée | `@etiennea20/adr-react/http-snackbar`                                      |
| Statut         | stable                                                                     |
| Depuis         | 0.9.0                                                                      |
| Source         | `src/http-snackbar/http-snackbar-provider/http-snackbar-provider.tsx`      |
| Tests          | `src/http-snackbar/http-snackbar-provider/http-snackbar-provider.test.tsx` |

**Signature**

```ts
interface IHttpSnackbarPosition {
  vertical: "top" | "bottom";
  horizontal: "left" | "center" | "right";
}
```

**Description** : coin de l'écran où s'affichent les messages de `HttpSnackbarProvider`.

**Paramètres** (membres)

- `vertical` : haut ou bas de l'écran.
- `horizontal` : alignement horizontal sur grand écran (toute la largeur sur mobile).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IHttpSnackbarPosition } from "@etiennea20/adr-react/http-snackbar";

const position: IHttpSnackbarPosition = { vertical: "top", horizontal: "center" };
```

### `HttpSnackbarOutcome`

| Champ          | Valeur                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Catégorie      | `http-snackbar`                                                            |
| Point d'entrée | `@etiennea20/adr-react/http-snackbar`                                      |
| Statut         | stable                                                                     |
| Depuis         | 0.9.0                                                                      |
| Source         | `src/http-snackbar/http-snackbar-provider/http-snackbar-provider.tsx`      |
| Tests          | `src/http-snackbar/http-snackbar-provider/http-snackbar-provider.test.tsx` |

**Signature**

```ts
type HttpSnackbarOutcome =
  | {
      ok: true;
      method: "post" | "put" | "patch" | "delete";
      url: string;
      status: number;
      data: unknown;
    }
  | { ok: false; method: "post" | "put" | "patch" | "delete"; url: string; error: unknown };
```

**Description** : résultat d'une écriture, reçu par `getMessage` de `HttpSnackbarProvider` : réussite (statut et corps de la réponse) ou échec (erreur).

**Paramètres** : aucun.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { HttpSnackbarOutcome } from "@etiennea20/adr-react/http-snackbar";

const getMessage = (outcome: HttpSnackbarOutcome) =>
  outcome.ok && outcome.url === "/connexion" ? "Bienvenue" : undefined;
```

### `useSnackbar`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `http-snackbar`                                        |
| Point d'entrée | `@etiennea20/adr-react/http-snackbar`                  |
| Statut         | stable                                                 |
| Depuis         | 0.9.0                                                  |
| Source         | `src/http-snackbar/use-snackbar/use-snackbar.ts`       |
| Tests          | `src/http-snackbar/use-snackbar/use-snackbar.test.tsx` |

**Signature**

```ts
function useSnackbar(): ISnackbarApi;
```

**Description** : affiche un message dans la snackbar du `HttpSnackbarProvider`, sans requête des hooks `useHttp*`. À utiliser pour une action qui n'y passe pas : copie, import local, `useApiMutation`. Les écritures `useHttp*` affichent déjà leur message.

**Paramètres** : aucun.

**Retour** : les commandes, voir [`ISnackbarApi`](#isnackbarapi).

**Erreurs** : `Error` si aucun `HttpSnackbarProvider` n'englobe le composant.

**Exemple**

```tsx
import { useSnackbar } from "@etiennea20/adr-react/http-snackbar";

const { notify } = useSnackbar();
<Button onClick={() => notify("Catalogue importé")}>Importer</Button>;
```

### `ISnackbarApi`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `http-snackbar`                                        |
| Point d'entrée | `@etiennea20/adr-react/http-snackbar`                  |
| Statut         | stable                                                 |
| Depuis         | 0.9.0                                                  |
| Source         | `src/http-snackbar/use-snackbar/use-snackbar.ts`       |
| Tests          | `src/http-snackbar/use-snackbar/use-snackbar.test.tsx` |

**Signature**

```ts
interface ISnackbarApi {
  notify: (message: string, severity?: SnackbarSeverity) => void;
}
```

**Description** : commandes renvoyées par `useSnackbar`.

**Paramètres** (membres)

- `notify` : affiche un message. Sans `severity`, c'est une réussite. Fonction stable entre les rendus.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import { useSnackbar } from "@etiennea20/adr-react/http-snackbar";
import type { ISnackbarApi } from "@etiennea20/adr-react/http-snackbar";

const { notify }: ISnackbarApi = useSnackbar();
```

### `SnackbarSeverity`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `http-snackbar`                                        |
| Point d'entrée | `@etiennea20/adr-react/http-snackbar`                  |
| Statut         | stable                                                 |
| Depuis         | 0.9.0                                                  |
| Source         | `src/http-snackbar/use-snackbar/use-snackbar.ts`       |
| Tests          | `src/http-snackbar/use-snackbar/use-snackbar.test.tsx` |

**Signature**

```ts
type SnackbarSeverity = "success" | "error";
```

**Description** : sens d'un message : réussite (vert) ou échec (rouge).

**Paramètres** : aucun.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { SnackbarSeverity } from "@etiennea20/adr-react/http-snackbar";

const severity: SnackbarSeverity = response.ok ? "success" : "error";
```

## routing

Point d'entrée `@etiennea20/adr-react/routing` : routes de liste TanStack Router reliées au contrat de liste.

### `listSearchOptions`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `routing`                                                      |
| Point d'entrée | `@etiennea20/adr-react/routing`                                |
| Statut         | stable                                                         |
| Depuis         | 0.3.0                                                          |
| Source         | `src/routing/list-search-options/list-search-options.ts`       |
| Tests          | `src/routing/list-search-options/list-search-options.test.tsx` |

**Signature**

```ts
function listSearchOptions<T extends FieldDefinitions>(
  definition: IListQueryDefinition<T>,
): IListSearchOptions<T>;
```

**Description** : options d'une route TanStack Router qui affiche une liste du contrat (`defineListQuery`) : `validateSearch` valide et complète les paramètres d'URL avec le schéma du contrat (Standard Schema, sans `@tanstack/zod-adapter`), et un middleware retire des liens les valeurs par défaut pour garder des URL courtes (`/books` plutôt que `/books?page=1&pageSize=20`). À étaler dans les options de la route ; `Route.useSearch()` renvoie alors une `IListQuery` typée, à passer telle quelle au `DataTable` (`query`) et à la requête de l'API. Le format des paramètres (un par clé, en JSON) est celui de TanStack Router et de `@ListQuery` d'adr-nest.

**Paramètres**

- `T` (générique) : définitions des champs du contrat.
- `definition` : contrat de liste partagé avec le back.

**Retour** : les options `validateSearch` et `search`.

**Erreurs** : aucune.

**Exemple**

```ts
import { listSearchOptions } from "@etiennea20/adr-react/routing";

export const Route = createFileRoute("/books")({
  ...listSearchOptions(bookListQuery),
  component: BooksPage,
});
```

### `IListSearchOptions`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `routing`                                                      |
| Point d'entrée | `@etiennea20/adr-react/routing`                                |
| Statut         | stable                                                         |
| Depuis         | 0.3.0                                                          |
| Source         | `src/routing/list-search-options/list-search-options.ts`       |
| Tests          | `src/routing/list-search-options/list-search-options.test.tsx` |

**Signature**

```ts
interface IListSearchOptions<T extends FieldDefinitions> {
  validateSearch: IListQueryDefinition<T>["schema"];
  search: { middlewares: ReturnType<typeof stripSearchParams<IListQuery<T>>>[] };
}
```

**Description** : options de recherche d'une route de liste renvoyées par `listSearchOptions`.

**Paramètres** (membres)

- `validateSearch` : validation des paramètres d'URL par le schéma du contrat (Standard Schema).
- `search` : middleware qui retire des URL les valeurs par défaut (page 1, taille et tri par défaut).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import { listSearchOptions } from "@etiennea20/adr-react/routing";
import type { IListSearchOptions } from "@etiennea20/adr-react/routing";

const options: IListSearchOptions<typeof bookFields> = listSearchOptions(bookListQuery);
```

### `useListQuery`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `routing`                                            |
| Point d'entrée | `@etiennea20/adr-react/routing`                      |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/routing/use-list-query/use-list-query.ts`       |
| Tests          | `src/routing/use-list-query/use-list-query.test.tsx` |

**Signature**

```ts
function useListQuery<TQuery extends object>(
  options?: IUseListQueryOptions,
): readonly [TQuery, (next: TQuery) => void];
```

**Description** : lit et modifie la requête de liste dans l'URL de la route courante (TanStack Router), comme un `useState` partageable : un lien copié, un rechargement ou le bouton « Précédent » retrouvent la même page, le même tri et les mêmes filtres. À utiliser dans le composant d'une route déclarée avec `listSearchOptions(definition)`, qui valide les paramètres (valeurs par défaut appliquées) et retire de l'URL ceux qui valent leur défaut. Se branche directement sur `DataTable` (`query` et `onQueryChange`) et `useHttpGetList` (`@etiennea20/adr-react/fetch`).

**Paramètres**

- `TQuery` (générique) : requête de liste de la route (sortie du contrat).
- `options` : voir `IUseListQueryOptions`.

**Retour** : la requête courante et la fonction qui la remplace.

**Erreurs** : aucune.

**Exemple**

```tsx
import { useListQuery } from "@etiennea20/adr-react/routing";

export const Route = createFileRoute("/livres")({
  ...listSearchOptions(bookListQuery),
  component: Books,
});

function Books() {
  const [query, setQuery] = useListQuery<BookListQuery>();
  const books = useHttpGetList<IBook>("/livres", query);
  return (
    <DataTable
      label="Livres"
      columns={columns}
      definition={bookListQuery}
      query={query}
      onQueryChange={setQuery}
      page={books.data}
      loading={books.isFetching}
    />
  );
}
```

### `IUseListQueryOptions`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `routing`                                            |
| Point d'entrée | `@etiennea20/adr-react/routing`                      |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/routing/use-list-query/use-list-query.ts`       |
| Tests          | `src/routing/use-list-query/use-list-query.test.tsx` |

**Signature**

```ts
interface IUseListQueryOptions {
  replace?: boolean | undefined;
}
```

**Description** : options de `useListQuery`.

**Paramètres** (membres)

- `replace` (optionnel) : remplace l'entrée de l'historique au lieu d'en ajouter une. Par défaut `false` : le bouton « Précédent » du navigateur revient à la page ou au filtre d'avant.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IUseListQueryOptions } from "@etiennea20/adr-react/routing";

const options: IUseListQueryOptions = { replace: true };
```

## list

Point d'entrée `@etiennea20/adr-react/list` : listes reliées à l'URL quel que soit le routeur (`useUrlListQuery` et ses adaptateurs) et état d'une liste filtrée sans routeur (`useListState`).

### `IUrlNavigateOptions`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `list`                                     |
| Point d'entrée | `@etiennea20/adr-react/list`               |
| Statut         | stable                                     |
| Depuis         | 0.4.0                                      |
| Source         | `src/list/url-adapter/url-adapter.ts`      |
| Tests          | `src/list/url-adapter/url-adapter.test.ts` |

**Signature**

```ts
interface IUrlNavigateOptions {
  replace: boolean;
}
```

**Description** : options d'une navigation demandée à un `IUrlAdapter`.

**Paramètres** (membres)

- `replace` : remplacer l'entrée de l'historique au lieu d'en ajouter une.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IUrlNavigateOptions } from "@etiennea20/adr-react/list";

adapter.navigate({ page: "2" }, { replace: false } satisfies IUrlNavigateOptions);
```

### `IUrlAdapter`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `list`                                     |
| Point d'entrée | `@etiennea20/adr-react/list`               |
| Statut         | stable                                     |
| Depuis         | 0.4.0                                      |
| Source         | `src/list/url-adapter/url-adapter.ts`      |
| Tests          | `src/list/url-adapter/url-adapter.test.ts` |

**Signature**

```ts
interface IUrlAdapter {
  readonly params: Readonly<Record<string, string>>;
  readonly navigate: (
    params: Readonly<Record<string, string>>,
    options: IUrlNavigateOptions,
  ) => void;
}
```

**Description** : accès aux paramètres d'URL de la page, indépendant du routeur : c'est tout ce dont `useUrlListQuery` a besoin pour relier une liste à l'URL. À obtenir d'un hook adaptateur, appelé dans le composant : `useNextUrlAdapter()` (`@etiennea20/adr-react/next`), `useMemoryUrlAdapter()` (liste sans URL, tests). Pour un autre routeur, écrire un hook qui renvoie cet objet. `params` doit garder la même référence tant que l'URL ne change pas (`useMemo`).

**Paramètres** (membres)

- `params` : paramètres d'URL courants, une valeur texte (non encodée) par clé.
- `navigate` : remplace les paramètres d'URL de la page courante : reçoit les nouveaux paramètres (une valeur texte non encodée par clé) et les options de navigation (`IUrlNavigateOptions`).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IUrlAdapter } from "@etiennea20/adr-react/list";

function useHashUrlAdapter(): IUrlAdapter {
  const hash = useSyncExternalStore(subscribeToHash, () => location.hash.slice(1));
  const params = useMemo(() => Object.fromEntries(new URLSearchParams(hash)), [hash]);
  return useMemo(
    () => ({
      params,
      navigate: (next) => {
        location.hash = new URLSearchParams(next).toString();
      },
    }),
    [params],
  );
}
```

### `IUseListStateOptions`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `list`                                            |
| Point d'entrée | `@etiennea20/adr-react/list`                      |
| Statut         | stable                                            |
| Depuis         | 0.4.0                                             |
| Source         | `src/list/use-list-state/use-list-state.ts`       |
| Tests          | `src/list/use-list-state/use-list-state.test.tsx` |

**Signature**

```ts
interface IUseListStateOptions<TFilters extends FieldValues> {
  defaults: TFilters;
  debounce?: Readonly<Partial<Record<keyof TFilters & string, number>>> | undefined;
}
```

**Description** : options de `useListState`.

**Paramètres** (membres)

- `defaults` : valeurs des filtres sans filtrage : valeurs de départ du formulaire et de `reset()`.
- `debounce` (optionnel) : délai d'application de certains filtres, en millisecondes, par nom de champ (premier niveau). Par exemple `{ q: 300 }` : la recherche n'est appliquée qu'après une pause de saisie, les autres filtres le sont tout de suite.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IUseListStateOptions } from "@etiennea20/adr-react/list";

const options: IUseListStateOptions<IBookFilters> = {
  defaults: { q: "", status: "all", sort: "newest" },
  debounce: { q: 300 },
};
```

### `IListState`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `list`                                            |
| Point d'entrée | `@etiennea20/adr-react/list`                      |
| Statut         | stable                                            |
| Depuis         | 0.4.0                                             |
| Source         | `src/list/use-list-state/use-list-state.ts`       |
| Tests          | `src/list/use-list-state/use-list-state.test.tsx` |

**Signature**

```ts
interface IListState<TFilters extends FieldValues> {
  form: UseFormReturn<TFilters>;
  filters: TFilters;
  page: number;
  setPage: (page: number) => void;
  hasActiveFilters: boolean;
  reset: () => void;
}
```

**Description** : état d'une liste filtrée renvoyé par `useListState`.

**Paramètres** (membres)

- `form` : formulaire react-hook-form des filtres, à passer aux champs (`control`) ou à `RHFForm`.
- `filters` : filtres appliqués : valeurs du formulaire, champs retardés compris une fois leur délai écoulé.
- `page` : page courante, à partir de 1 ; revient à 1 dès que les filtres appliqués changent.
- `setPage` : change de page (sans effet sur les filtres).
- `hasActiveFilters` : les filtres appliqués diffèrent-ils de `defaults` (message de liste vide, bouton de réinitialisation).
- `reset` : remet le formulaire à `defaults`, applique aussitôt les filtres et revient à la page 1.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IListState } from "@etiennea20/adr-react/list";

const { form, filters, page, setPage }: IListState<IBookFilters> = useListState({ defaults });
```

### `useListState`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `list`                                            |
| Point d'entrée | `@etiennea20/adr-react/list`                      |
| Statut         | stable                                            |
| Depuis         | 0.4.0                                             |
| Source         | `src/list/use-list-state/use-list-state.ts`       |
| Tests          | `src/list/use-list-state/use-list-state.test.tsx` |

**Signature**

```ts
function useListState<TFilters extends FieldValues>(
  options: IUseListStateOptions<TFilters>,
): IListState<TFilters>;
```

**Description** : état d'une liste filtrée sans routeur : formulaire de filtres (react-hook-form), filtres appliqués avec un délai par champ (recherche au fil de la frappe), page qui revient à 1 quand les filtres changent, et réinitialisation. À utiliser pour une barre de filtres au-dessus d'une liste dont l'état n'a pas besoin d'être dans l'URL ; traduire ensuite `filters` et `page` en requête de liste (`defineSortOptions` d'adr-misc pour le tri). Pour un état partageable par lien, préférer `useUrlListQuery`.

**Paramètres**

- `TFilters` (générique) : valeurs du formulaire de filtres.
- `options` : voir `IUseListStateOptions`.

**Retour** : le formulaire, les filtres appliqués, la page et `reset`. Voir `IListState`.

**Erreurs** : aucune.

**Exemple**

```tsx
import { useListState } from "@etiennea20/adr-react/list";

const DEFAULTS = { q: "", status: "all", sort: "newest" } satisfies IBookFilters;

function Books() {
  const list = useListState({ defaults: DEFAULTS, debounce: { q: 300 } });
  const books = useHttpGetList<IBook>("/livres", toBookListQuery(list.filters, list.page));
  return (
    <>
      <RHFFormProvider form={list.form}>
        <RHFTextField name="q" label="Rechercher" />
      </RHFFormProvider>
      <BookList books={books.data?.items ?? []} />
      <Pagination
        count={books.data?.pageCount ?? 1}
        page={list.page}
        onChange={(_event, page) => list.setPage(page)}
      />
    </>
  );
}
```

### `useMemoryUrlAdapter`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `list`                                                           |
| Point d'entrée | `@etiennea20/adr-react/list`                                     |
| Statut         | stable                                                           |
| Depuis         | 0.4.0                                                            |
| Source         | `src/list/use-memory-url-adapter/use-memory-url-adapter.ts`      |
| Tests          | `src/list/use-memory-url-adapter/use-memory-url-adapter.test.ts` |

**Signature**

```ts
function useMemoryUrlAdapter(initialParams?: Readonly<Record<string, string>>): IUrlAdapter;
```

**Description** : adaptateur d'URL en mémoire : les paramètres vivent dans l'état du composant, l'URL de la page n'est jamais modifiée. À utiliser avec `useUrlListQuery` pour une liste qui ne doit pas être reliée à l'URL (liste dans une boîte de dialogue, deux listes sur la même page) et dans les tests. Sans historique, l'option `replace` est sans effet.

**Paramètres**

- `initialParams` (optionnel, `{}` par défaut) : paramètres de départ, une valeur texte par clé. Lus au premier rendu seulement.

**Retour** : l'adaptateur, stable tant que les paramètres ne changent pas.

**Erreurs** : aucune.

**Exemple**

```tsx
import { useMemoryUrlAdapter } from "@etiennea20/adr-react/list";

function BookPicker() {
  const [query, setQuery] = useUrlListQuery(bookListQuery, useMemoryUrlAdapter());
  const books = useHttpGetList<IBook>("/livres", query);
  return (
    <DataTable
      label="Livres"
      columns={columns}
      definition={bookListQuery}
      query={query}
      onQueryChange={setQuery}
      page={books.data}
    />
  );
}
```

### `IUseUrlListQueryOptions`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `list`                                                   |
| Point d'entrée | `@etiennea20/adr-react/list`                             |
| Statut         | stable                                                   |
| Depuis         | 0.4.0                                                    |
| Source         | `src/list/use-url-list-query/use-url-list-query.ts`      |
| Tests          | `src/list/use-url-list-query/use-url-list-query.test.ts` |

**Signature**

```ts
interface IUseUrlListQueryOptions {
  replace?: boolean | undefined;
}
```

**Description** : options de `useUrlListQuery`.

**Paramètres** (membres)

- `replace` (optionnel) : remplace l'entrée de l'historique au lieu d'en ajouter une. Par défaut `false` : le bouton « Précédent » du navigateur revient à la page ou au filtre d'avant.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IUseUrlListQueryOptions } from "@etiennea20/adr-react/list";

const options: IUseUrlListQueryOptions = { replace: true };
```

### `useUrlListQuery`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `list`                                                   |
| Point d'entrée | `@etiennea20/adr-react/list`                             |
| Statut         | stable                                                   |
| Depuis         | 0.4.0                                                    |
| Source         | `src/list/use-url-list-query/use-url-list-query.ts`      |
| Tests          | `src/list/use-url-list-query/use-url-list-query.test.ts` |

**Signature**

```ts
function useUrlListQuery<T extends FieldDefinitions>(
  definition: IListQueryDefinition<T>,
  adapter: IUrlAdapter,
  options?: IUseUrlListQueryOptions,
): readonly [IListQuery<T>, (next: ListQueryInput<T>) => void];
```

**Description** : lit et modifie une requête de liste dans l'URL, quel que soit le routeur, comme un `useState` partageable : un lien copié, un rechargement ou le bouton « Précédent » retrouvent la même page, le même tri et les mêmes filtres. À utiliser hors de TanStack Router (qui a `useListQuery` dans `@etiennea20/adr-react/routing`), avec l'adaptateur du routeur : `useNextUrlAdapter()` (`@etiennea20/adr-react/next`), `useMemoryUrlAdapter()` pour une liste sans URL, ou un `IUrlAdapter` maison. Les paramètres sont validés par le contrat (une URL invalide donne la requête par défaut), encodés comme le lit l'API (`toListQuerySearchParams`) et les valeurs par défaut sont retirées de l'URL. Les paramètres qui n'appartiennent pas à la liste sont conservés. La fonction de mise à jour valide la requête avec `definition.schema` et lève son erreur zod si elle est invalide.

**Paramètres**

- `T` (générique) : définitions des champs du contrat.
- `definition` : contrat de liste partagé avec le back.
- `adapter` : accès aux paramètres d'URL, renvoyé par un hook adaptateur.
- `options` (optionnel) : voir `IUseUrlListQueryOptions`.

**Retour** : la requête courante (valeurs par défaut appliquées) et la fonction qui la remplace.

**Erreurs** : aucune au rendu. La fonction de mise à jour lève une `ZodError` si la requête est invalide pour le contrat (aucune navigation n'a lieu).

**Exemple**

```tsx
"use client";

import { useUrlListQuery } from "@etiennea20/adr-react/list";
import { useNextUrlAdapter } from "@etiennea20/adr-react/next";

export function Books() {
  const [query, setQuery] = useUrlListQuery(bookListQuery, useNextUrlAdapter());
  const books = useHttpGetList<IBook>("/api/livres", query);
  return (
    <DataTable
      label="Livres"
      columns={columns}
      definition={bookListQuery}
      query={query}
      onQueryChange={setQuery}
      page={books.data}
      loading={books.isFetching}
    />
  );
}
```

## next

Point d'entrée `@etiennea20/adr-react/next` : intégration à Next.js (App Router).

### `useNextUrlAdapter`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `next`                                                       |
| Point d'entrée | `@etiennea20/adr-react/next`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.4.0                                                        |
| Source         | `src/next/use-next-url-adapter/use-next-url-adapter.ts`      |
| Tests          | `src/next/use-next-url-adapter/use-next-url-adapter.test.ts` |

**Signature**

```ts
function useNextUrlAdapter(): IUrlAdapter;
```

**Description** : adaptateur d'URL pour l'App Router de Next.js (`next/navigation`) : lit les paramètres de la page courante et navigue avec `router.push` (ou `router.replace`), sans remonter en haut de la page. À passer à `useUrlListQuery` (`@etiennea20/adr-react/list`) dans un composant client. Comme tout composant qui lit `useSearchParams`, la page doit l'envelopper dans un `<Suspense>` pour rester prérendue statiquement (sinon Next.js la rend entièrement côté client).

**Retour** : l'adaptateur, stable tant que l'URL ne change pas.

**Erreurs** : aucune.

**Exemple**

```tsx
"use client";

import { useUrlListQuery } from "@etiennea20/adr-react/list";
import { useNextUrlAdapter } from "@etiennea20/adr-react/next";

export function Books() {
  const [query, setQuery] = useUrlListQuery(bookListQuery, useNextUrlAdapter());
  // …
}
```

## keyboard

Point d'entrée `@etiennea20/adr-react/keyboard` (exige `@etiennea20/adr-misc` ≥ 0.8) :
raccourcis clavier d'un écran ou d'un élément, écrits en texte (`"mod+s"`) et comparés par
`matchShortcut` d'adr-misc.

### `useKeyboardShortcuts`

| Champ          | Valeur                                                                |
| -------------- | --------------------------------------------------------------------- |
| Catégorie      | `keyboard`                                                            |
| Point d'entrée | `@etiennea20/adr-react/keyboard`                                      |
| Statut         | stable                                                                |
| Depuis         | 0.7.0                                                                 |
| Source         | `src/keyboard/use-keyboard-shortcuts/use-keyboard-shortcuts.ts`       |
| Tests          | `src/keyboard/use-keyboard-shortcuts/use-keyboard-shortcuts.test.tsx` |

**Signature**

```ts
function useKeyboardShortcuts(
  shortcuts: KeyboardShortcuts,
  options?: IUseKeyboardShortcutsOptions,
): void;
```

**Description** : raccourcis clavier sur un élément ou sur toute la page : la fonction du premier raccourci qui correspond à la touche est appelée, et l'effet par défaut de la touche est annulé. `mod` vaut Ctrl, ou Cmd sur un Mac (syntaxe : `parseShortcut` d'adr-misc). Une frappe dans un champ de saisie est ignorée (sauf `allowInEditable`), comme une frappe déjà traitée (`defaultPrevented`) ou en cours de composition (accents, IME). Les fonctions peuvent changer à chaque rendu sans réabonner l'écouteur. Afficher les raccourcis avec `formatShortcut` d'adr-misc.

**Paramètres**

- `shortcuts` : raccourcis et fonctions, essayés dans l'ordre (voir `KeyboardShortcuts`).
- `options` : voir `IUseKeyboardShortcutsOptions` (cible, activation, champs de saisie).

**Retour** : rien.

**Erreurs** : `RangeError` à la première frappe si un raccourci est mal écrit (voir `parseShortcut` d'adr-misc).

**Exemple**

```tsx
import { useKeyboardShortcuts } from "@etiennea20/adr-react/keyboard";

useKeyboardShortcuts({
  "mod+s": () => save(),
  "mod+k": () => openSearch(),
  escape: () => close(),
});
```

### `IUseKeyboardShortcutsOptions`

| Champ          | Valeur                                                                |
| -------------- | --------------------------------------------------------------------- |
| Catégorie      | `keyboard`                                                            |
| Point d'entrée | `@etiennea20/adr-react/keyboard`                                      |
| Statut         | stable                                                                |
| Depuis         | 0.7.0                                                                 |
| Source         | `src/keyboard/use-keyboard-shortcuts/use-keyboard-shortcuts.ts`       |
| Tests          | `src/keyboard/use-keyboard-shortcuts/use-keyboard-shortcuts.test.tsx` |

**Signature**

```ts
interface IUseKeyboardShortcutsOptions {
  target?: RefObject<HTMLElement | null> | undefined;
  enabled?: boolean | undefined;
  allowInEditable?: boolean | undefined;
}
```

**Description** : options de `useKeyboardShortcuts`. `target` : élément qui reçoit les touches (focalisable, `tabIndex={0}`) ; absent ou non monté, toute la page. `enabled` (défaut `true`) : à couper quand une fenêtre modale est ouverte. `allowInEditable` (défaut `false`) : garde les raccourcis dans un champ de saisie.

**Exemple**

```ts
import type { IUseKeyboardShortcutsOptions } from "@etiennea20/adr-react/keyboard";

const options: IUseKeyboardShortcutsOptions = { target: panelRef, enabled: open };
```

### `KeyboardShortcuts`

| Champ          | Valeur                                                                |
| -------------- | --------------------------------------------------------------------- |
| Catégorie      | `keyboard`                                                            |
| Point d'entrée | `@etiennea20/adr-react/keyboard`                                      |
| Statut         | stable                                                                |
| Depuis         | 0.7.0                                                                 |
| Source         | `src/keyboard/use-keyboard-shortcuts/use-keyboard-shortcuts.ts`       |
| Tests          | `src/keyboard/use-keyboard-shortcuts/use-keyboard-shortcuts.test.tsx` |

**Signature**

```ts
type KeyboardShortcuts = Readonly<Record<string, (event: KeyboardEvent) => void>>;
```

**Description** : raccourcis gérés par `useKeyboardShortcuts` : pour chaque raccourci écrit en texte (`"mod+s"`, `"shift+arrowup"`, `"escape"`), la fonction appelée avec l'événement.

**Exemple**

```ts
import type { KeyboardShortcuts } from "@etiennea20/adr-react/keyboard";

const shortcuts: KeyboardShortcuts = { "mod+s": save, escape: close };
```

## hooks

Hooks génériques sans dépendance, exportés par le point d'entrée principal `@etiennea20/adr-react`.

### `useCopyToClipboard`

| Champ          | Valeur                                                          |
| -------------- | --------------------------------------------------------------- |
| Catégorie      | `hooks`                                                         |
| Point d'entrée | `@etiennea20/adr-react`                                         |
| Statut         | stable                                                          |
| Depuis         | 0.3.0                                                           |
| Source         | `src/hooks/use-copy-to-clipboard/use-copy-to-clipboard.ts`      |
| Tests          | `src/hooks/use-copy-to-clipboard/use-copy-to-clipboard.test.ts` |

**Signature**

```ts
function useCopyToClipboard(resetMs?: unknown): ICopyToClipboard;
```

**Description** : copie un texte dans le presse-papiers et garde l'état de la copie quelques secondes, pour afficher une confirmation (« Copié ») ou un échec. À utiliser pour un bouton de copie maison ; `CopyableText` (`@etiennea20/adr-react/mui`) en est la version prête à l'emploi. Ne lève jamais : un presse-papiers indisponible (contexte non sécurisé, refus du navigateur) donne l'état `failed`.

**Paramètres**

- `resetMs` : durée de l'état `copied` ou `failed`, en millisecondes. Par défaut 2000.

**Retour** : la fonction de copie et l'état.

**Erreurs** : aucune.

**Exemple**

```tsx
import { useCopyToClipboard } from "@etiennea20/adr-react";

const { copy, status } = useCopyToClipboard();
<Button onClick={() => void copy(book.isbn)}>
  {status === "copied" ? "Copié" : "Copier l'ISBN"}
</Button>;
```

### `CopyStatus`

| Champ          | Valeur                                                          |
| -------------- | --------------------------------------------------------------- |
| Catégorie      | `hooks`                                                         |
| Point d'entrée | `@etiennea20/adr-react`                                         |
| Statut         | stable                                                          |
| Depuis         | 0.3.0                                                           |
| Source         | `src/hooks/use-copy-to-clipboard/use-copy-to-clipboard.ts`      |
| Tests          | `src/hooks/use-copy-to-clipboard/use-copy-to-clipboard.test.ts` |

**Signature**

```ts
type CopyStatus = "idle" | "copied" | "failed";
```

**Description** : état d'une copie : `idle` (rien à signaler), `copied` ou `failed` (presse-papiers indisponible ou refusé).

**Paramètres** : aucun.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { CopyStatus } from "@etiennea20/adr-react";

const status: CopyStatus = "copied";
```

### `ICopyToClipboard`

| Champ          | Valeur                                                          |
| -------------- | --------------------------------------------------------------- |
| Catégorie      | `hooks`                                                         |
| Point d'entrée | `@etiennea20/adr-react`                                         |
| Statut         | stable                                                          |
| Depuis         | 0.3.0                                                           |
| Source         | `src/hooks/use-copy-to-clipboard/use-copy-to-clipboard.ts`      |
| Tests          | `src/hooks/use-copy-to-clipboard/use-copy-to-clipboard.test.ts` |

**Signature**

```ts
interface ICopyToClipboard {
  copy: (text: string) => Promise<boolean>;
  status: CopyStatus;
}
```

**Description** : résultat de `useCopyToClipboard`.

**Paramètres** (membres)

- `copy` : copie un texte.
- `status` : état de la dernière copie, revenu à `idle` après le délai.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import { useCopyToClipboard } from "@etiennea20/adr-react";
import type { ICopyToClipboard } from "@etiennea20/adr-react";

const { copy, status }: ICopyToClipboard = useCopyToClipboard();
```

### `useDebouncedValue`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `hooks`                                                     |
| Point d'entrée | `@etiennea20/adr-react`                                     |
| Statut         | stable                                                      |
| Depuis         | 0.3.0                                                       |
| Source         | `src/hooks/use-debounced-value/use-debounced-value.ts`      |
| Tests          | `src/hooks/use-debounced-value/use-debounced-value.test.ts` |

**Signature**

```ts
function useDebouncedValue<T>(value: T, delayMs?: unknown): T;
```

**Description** : renvoie une valeur qui ne suit la valeur reçue qu'après un temps sans changement. À utiliser pour ne lancer une requête qu'une fois la saisie terminée (recherche au fil de la frappe, filtre d'une liste) : la valeur affichée dans le champ reste immédiate, seule la valeur retardée part au serveur.

**Paramètres**

- `T` (générique) : type de la valeur.
- `value` : valeur courante.
- `delayMs` : temps sans changement avant de suivre la valeur, en millisecondes. Par défaut 300.

**Retour** : la dernière valeur stable.

**Erreurs** : aucune.

**Exemple**

```tsx
import { useDebouncedValue } from "@etiennea20/adr-react";

const [search, setSearch] = useState("");
const q = useDebouncedValue(search);
const books = useHttpGetList("/livres", { q, page: 1 });
```

### `useDisclosure`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `hooks`                                           |
| Point d'entrée | `@etiennea20/adr-react`                           |
| Statut         | stable                                            |
| Depuis         | 0.3.0                                             |
| Source         | `src/hooks/use-disclosure/use-disclosure.ts`      |
| Tests          | `src/hooks/use-disclosure/use-disclosure.test.ts` |

**Signature**

```ts
function useDisclosure(initialOpen?: unknown): IDisclosure;
```

**Description** : gère l'état ouvert / fermé d'une fenêtre, d'un menu, d'un tiroir ou d'un panneau, avec des fonctions stables (utilisables directement dans `onClick` et `onClose`). À utiliser pour tout élément qui s'ouvre et se ferme sans autre donnée. Pour une fenêtre de création ou de modification d'une entité, préférer `useCrudDisclosure`.

**Paramètres**

- `initialOpen` : état initial. Par défaut `false`.

**Retour** : L'état et ses fonctions.

**Erreurs** : aucune.

**Exemple**

```tsx
import { useDisclosure } from "@etiennea20/adr-react";

const filters = useDisclosure();
<Button onClick={filters.open}>Filtres</Button>
<Drawer open={filters.isOpen} onClose={filters.close}>…</Drawer>;
```

### `IDisclosure`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `hooks`                                           |
| Point d'entrée | `@etiennea20/adr-react`                           |
| Statut         | stable                                            |
| Depuis         | 0.3.0                                             |
| Source         | `src/hooks/use-disclosure/use-disclosure.ts`      |
| Tests          | `src/hooks/use-disclosure/use-disclosure.test.ts` |

**Signature**

```ts
interface IDisclosure {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  setOpen: (isOpen: boolean) => void;
}
```

**Description** : état d'ouverture renvoyé par `useDisclosure`.

**Paramètres** (membres)

- `isOpen` : L'élément est-il ouvert.
- `open` : ouvre l'élément.
- `close` : ferme l'élément.
- `toggle` : inverse l'état.
- `setOpen` : fixe l'état (par exemple depuis `onChange` d'un panneau repliable).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import { useDisclosure } from "@etiennea20/adr-react";
import type { IDisclosure } from "@etiennea20/adr-react";

const { isOpen, open, close }: IDisclosure = useDisclosure();
```

### `useLocalStorage`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `hooks`                                                 |
| Point d'entrée | `@etiennea20/adr-react`                                 |
| Statut         | stable                                                  |
| Depuis         | 0.3.0                                                   |
| Source         | `src/hooks/use-local-storage/use-local-storage.ts`      |
| Tests          | `src/hooks/use-local-storage/use-local-storage.test.ts` |

**Signature**

```ts
function useLocalStorage<T>(
  key: string,
  defaultValue: T,
  options?: IUseLocalStorageOptions<T>,
): readonly [T, LocalStorageSetter<T>, () => void];
```

**Description** : valeur gardée dans le stockage du navigateur (JSON), comme un `useState` qui survit au rechargement : préférences d'affichage, colonnes visibles d'un tableau, dernier onglet ouvert. Tous les composants qui lisent la même clé sont mis à jour ensemble, ainsi que les autres onglets. Côté serveur et pendant l'hydratation, la valeur par défaut est renvoyée. Un stockage plein ou refusé laisse la valeur inchangée sans erreur. Pas pour une donnée sensible (lisible par tout script de la page).

**Paramètres**

- `T` (générique) : type de la valeur (sérialisable en JSON).
- `key` : clé dans le stockage.
- `defaultValue` : valeur quand rien n'est enregistré.
- `options` : voir `IUseLocalStorageOptions`.

**Retour** : la valeur, la fonction d'écriture et la fonction de suppression.

**Erreurs** : aucune.

**Exemple**

```tsx
import { useLocalStorage } from "@etiennea20/adr-react";

const [view, setView] = useLocalStorage<"list" | "grid">("livres:vue", "list");
<ToggleButtonGroup exclusive value={view} onChange={(_, next) => next && setView(next)} />;
```

### `IUseLocalStorageOptions`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `hooks`                                                 |
| Point d'entrée | `@etiennea20/adr-react`                                 |
| Statut         | stable                                                  |
| Depuis         | 0.3.0                                                   |
| Source         | `src/hooks/use-local-storage/use-local-storage.ts`      |
| Tests          | `src/hooks/use-local-storage/use-local-storage.test.ts` |

**Signature**

```ts
interface IUseLocalStorageOptions<T> {
  storage?: Storage | undefined;
  parse?: ((value: unknown) => T) | undefined;
}
```

**Description** : options de `useLocalStorage`.

**Paramètres** (membres)

- `storage` (optionnel) : stockage utilisé. Par défaut `window.localStorage` (`sessionStorage` pour un onglet).
- `parse` (optionnel) : valide la valeur lue (écrite par une autre version de l'application, ou à la main). Lever une erreur fait revenir à la valeur par défaut. Par défaut : la valeur est acceptée telle quelle.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IUseLocalStorageOptions } from "@etiennea20/adr-react";

const options: IUseLocalStorageOptions<"list" | "grid"> = {
  parse: (value) => (value === "grid" ? "grid" : "list"),
};
```

### `LocalStorageSetter`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `hooks`                                                 |
| Point d'entrée | `@etiennea20/adr-react`                                 |
| Statut         | stable                                                  |
| Depuis         | 0.3.0                                                   |
| Source         | `src/hooks/use-local-storage/use-local-storage.ts`      |
| Tests          | `src/hooks/use-local-storage/use-local-storage.test.ts` |

**Signature**

```ts
type LocalStorageSetter<T> = (value: T | ((current: T) => T)) => void;
```

**Description** : fonction d'écriture renvoyée par `useLocalStorage` : une valeur, ou une fonction de la valeur courante.

**Paramètres**

- `T` (générique) : type de la valeur.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { LocalStorageSetter } from "@etiennea20/adr-react";

const toggle = (set: LocalStorageSetter<boolean>) => set((current) => !current);
```

## crud

Hooks d'état des opérations CRUD (sans requête), exportés par le point d'entrée principal `@etiennea20/adr-react`.

### `useCrudDetail`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `crud`                                             |
| Point d'entrée | `@etiennea20/adr-react`                            |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/crud/use-crud-detail/use-crud-detail.ts`      |
| Tests          | `src/crud/use-crud-detail/use-crud-detail.test.ts` |

**Signature**

```ts
function useCrudDetail<TItem>(initial: TItem): ICrudDetail<TItem>;
```

**Description** : brouillon d'une entité : la référence chargée, la version modifiée, et la comparaison des deux, sans requête. À utiliser pour une fiche modifiée hors d'un formulaire react-hook-form (réglages à interrupteurs, éditeur riche, glisser-déposer) : bouton « Enregistrer » actif seulement si `isDirty`, « Annuler » avec `reset`, puis `commit` une fois la réponse du serveur reçue. Pour un formulaire, `RHFForm` gère déjà ces états. Les valeurs doivent être sérialisables en JSON.

**Paramètres**

- `TItem` (générique) : entité éditée.
- `initial` : référence au premier rendu. Les changements ultérieurs de cet argument sont ignorés : appeler `reset(nouvelleValeur)` après un rechargement.

**Retour** : L'état et les commandes.

**Erreurs** : aucune.

**Exemple**

```tsx
import { useCrudDetail } from "@etiennea20/adr-react";

const settings = useCrudDetail(loadedSettings);
<Switch checked={settings.draft.notifyByEmail} onChange={(_, on) => settings.patch({ notifyByEmail: on })} />
<Button disabled={!settings.isDirty} onClick={() => save(settings.draft).then(settings.commit)}>Enregistrer</Button>;
```

### `ICrudDetail`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `crud`                                             |
| Point d'entrée | `@etiennea20/adr-react`                            |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/crud/use-crud-detail/use-crud-detail.ts`      |
| Tests          | `src/crud/use-crud-detail/use-crud-detail.test.ts` |

**Signature**

```ts
interface ICrudDetail<TItem> {
  original: TItem;
  draft: TItem;
  isDirty: boolean;
  setDraft: (next: TItem | ((draft: TItem) => TItem)) => void;
  patch: (changes: Partial<TItem>) => void;
  reset: (next?: TItem) => void;
  commit: () => void;
}
```

**Description** : état et commandes renvoyés par `useCrudDetail`.

**Paramètres** (membres)

- `original` : version de référence (chargée ou enregistrée).
- `draft` : version en cours de modification.
- `isDirty` : le brouillon diffère-t-il de la référence (comparaison des valeurs JSON).
- `setDraft` : remplace le brouillon : valeur, ou fonction du brouillon courant.
- `patch` : fusionne des champs dans le brouillon (entité objet).
- `reset` : abandonne les modifications ; avec une valeur, remplace aussi la référence (après rechargement).
- `commit` : fait du brouillon la nouvelle référence (après un enregistrement réussi).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import { useCrudDetail } from "@etiennea20/adr-react";
import type { ICrudDetail } from "@etiennea20/adr-react";

const detail: ICrudDetail<IBook> = useCrudDetail(book);
```

### `useCrudDisclosure`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `crud`                                                     |
| Point d'entrée | `@etiennea20/adr-react`                                    |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/crud/use-crud-disclosure/use-crud-disclosure.ts`      |
| Tests          | `src/crud/use-crud-disclosure/use-crud-disclosure.test.ts` |

**Signature**

```ts
function useCrudDisclosure<TItem>(): ICrudDisclosure<TItem>;
```

**Description** : gère l'opération en cours sur une entité d'une liste : création, consultation, modification ou suppression, avec l'entité concernée, pour piloter une seule fenêtre (ou un tiroir) par liste. À utiliser dans une page de liste : chaque ligne ouvre `openView`, `openEdit` ou `openDelete`, le bouton « Nouveau » ouvre `openCreate`, et la fenêtre affiche le formulaire (`formMode` pour `RHFForm`) ou la confirmation selon `action`. Se combine avec `useHttpCrud` (`@etiennea20/adr-react/fetch`) pour l'enregistrement.

**Paramètres**

- `TItem` (générique) : entité manipulée.

**Retour** : L'état et les commandes.

**Erreurs** : aucune.

**Exemple**

```tsx
import { ECrudAction, useCrudDisclosure } from "@etiennea20/adr-react";

const crud = useCrudDisclosure<IBook>();
<Button onClick={() => crud.openCreate()}>Nouveau livre</Button>
<Dialog {...crud.dialogProps}>
  {crud.action === ECrudAction.DELETE
    ? <ConfirmDeletion book={crud.item} onDone={crud.close} />
    : <BookForm book={crud.item} mode={crud.formMode} onDone={crud.close} />}
</Dialog>;
```

### `ECrudAction`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `crud`                                                     |
| Point d'entrée | `@etiennea20/adr-react`                                    |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/crud/use-crud-disclosure/use-crud-disclosure.ts`      |
| Tests          | `src/crud/use-crud-disclosure/use-crud-disclosure.test.ts` |

**Signature**

```ts
const ECrudAction = {
  CREATE: "create",
  VIEW: "view",
  EDIT: "edit",
  DELETE: "delete",
} as const;
type ECrudAction = (typeof ECrudAction)[keyof typeof ECrudAction];
```

**Description** : opérations CRUD sur une entité, ouvertes par `useCrudDisclosure`.

**Paramètres** : aucun.

**Retour** : sans objet (constante).

**Erreurs** : aucune.

**Exemple**

```ts
import { ECrudAction } from "@etiennea20/adr-react";

if (crud.action === ECrudAction.DELETE) confirmDeletion(crud.item);
```

### `ICrudDisclosure`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `crud`                                                     |
| Point d'entrée | `@etiennea20/adr-react`                                    |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/crud/use-crud-disclosure/use-crud-disclosure.ts`      |
| Tests          | `src/crud/use-crud-disclosure/use-crud-disclosure.test.ts` |

**Signature**

```ts
interface ICrudDisclosure<TItem> {
  isOpen: boolean;
  action: ECrudAction | undefined;
  item: TItem | undefined;
  isCreating: boolean;
  isViewing: boolean;
  isEditing: boolean;
  isDeleting: boolean;
  formMode: "edit" | "view";
  openCreate: (template?: TItem) => void;
  openView: (item: TItem) => void;
  openEdit: (item: TItem) => void;
  openDelete: (item: TItem) => void;
  switchToEdit: () => void;
  close: () => void;
  dialogProps: { open: boolean; onClose: () => void };
}
```

**Description** : état et commandes renvoyés par `useCrudDisclosure`.

**Paramètres** (membres)

- `isOpen` : une opération est-elle ouverte (fenêtre, tiroir visible).
- `action` : dernière opération ouverte. Gardée après `close` pour que le contenu ne change pas pendant l'animation de fermeture.
- `item` : entité de la dernière opération (`undefined` pour une création sans modèle). Gardée après `close`.
- `isCreating` : création ouverte.
- `isViewing` : consultation ouverte.
- `isEditing` : modification ouverte.
- `isDeleting` : confirmation de suppression ouverte.
- `formMode` : mode du formulaire de l'opération (`view` en consultation), pour `RHFForm`.
- `openCreate` : ouvre une création, avec un modèle facultatif (duplication).
- `openView` : ouvre la consultation d'une entité.
- `openEdit` : ouvre la modification d'une entité.
- `openDelete` : ouvre la confirmation de suppression d'une entité.
- `switchToEdit` : passe de la consultation à la modification de la même entité.
- `close` : ferme l'opération.
- `dialogProps` : props d'une `Dialog` ou d'un `Drawer` de MUI (`open`, `onClose`).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import { useCrudDisclosure } from "@etiennea20/adr-react";
import type { ICrudDisclosure } from "@etiennea20/adr-react";

const crud: ICrudDisclosure<IBook> = useCrudDisclosure<IBook>();
```

### `useCrudList`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `crud`                                         |
| Point d'entrée | `@etiennea20/adr-react`                        |
| Statut         | stable                                         |
| Depuis         | 0.3.0                                          |
| Source         | `src/crud/use-crud-list/use-crud-list.ts`      |
| Tests          | `src/crud/use-crud-list/use-crud-list.test.ts` |

**Signature**

```ts
function useCrudList<TItem>(
  initialItems?: readonly TItem[],
  options?: IUseCrudListOptions<TItem>,
): ICrudList<TItem>;
```

**Description** : collection d'entités gardée en mémoire, avec ajout, modification, suppression et sélection par identifiant, sans requête. À utiliser pour une liste éditée côté client avant d'être enregistrée d'un bloc (lignes d'une commande, exemplaires d'un livre à créer) ou pour garder la sélection d'une liste affichée. Pour les données du serveur, préférer `useHttpGetList` ou `useHttpCrud`.

**Paramètres**

- `TItem` (générique) : entité de la liste.
- `initialItems` : entités au premier rendu.
- `options` : voir `IUseCrudListOptions`.

**Retour** : la liste et ses commandes.

**Erreurs** : aucune.

**Exemple**

```tsx
import { useCrudList } from "@etiennea20/adr-react";

const lines = useCrudList<IOrderLine>([], { getId: (line) => line.sku });
lines.add({ sku: "GER-1885", title: "Germinal", quantity: 1 });
lines.update("GER-1885", { quantity: 2 });
```

### `CrudId`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `crud`                                         |
| Point d'entrée | `@etiennea20/adr-react`                        |
| Statut         | stable                                         |
| Depuis         | 0.3.0                                          |
| Source         | `src/crud/use-crud-list/use-crud-list.ts`      |
| Tests          | `src/crud/use-crud-list/use-crud-list.test.ts` |

**Signature**

```ts
type CrudId = string | number;
```

**Description** : identifiant d'une entité.

**Paramètres** : aucun.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { CrudId } from "@etiennea20/adr-react";

const id: CrudId = "b-42";
```

### `IUseCrudListOptions`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `crud`                                         |
| Point d'entrée | `@etiennea20/adr-react`                        |
| Statut         | stable                                         |
| Depuis         | 0.3.0                                          |
| Source         | `src/crud/use-crud-list/use-crud-list.ts`      |
| Tests          | `src/crud/use-crud-list/use-crud-list.test.ts` |

**Signature**

```ts
interface IUseCrudListOptions<TItem> {
  getId?: ((item: TItem) => CrudId) | undefined;
}
```

**Description** : options de `useCrudList`.

**Paramètres** (membres)

- `getId` (optionnel) : identifiant d'une entité. Par défaut : sa propriété `id`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import type { IUseCrudListOptions } from "@etiennea20/adr-react";

const options: IUseCrudListOptions<IOrderLine> = { getId: (line) => line.sku };
```

### `ICrudList`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `crud`                                         |
| Point d'entrée | `@etiennea20/adr-react`                        |
| Statut         | stable                                         |
| Depuis         | 0.3.0                                          |
| Source         | `src/crud/use-crud-list/use-crud-list.ts`      |
| Tests          | `src/crud/use-crud-list/use-crud-list.test.ts` |

**Signature**

```ts
interface ICrudList<TItem> {
  items: readonly TItem[];
  add: (item: TItem) => void;
  update: (id: CrudId, change: Partial<TItem> | ((item: TItem) => TItem)) => void;
  remove: (id: CrudId) => void;
  replace: (items: readonly TItem[]) => void;
  find: (id: CrudId) => TItem | undefined;
  selectedIds: readonly CrudId[];
  selectedItems: readonly TItem[];
  isSelected: (id: CrudId) => boolean;
  toggleSelected: (id: CrudId) => void;
  setSelectedIds: (ids: readonly CrudId[]) => void;
  clearSelection: () => void;
}
```

**Description** : liste et commandes renvoyées par `useCrudList`.

**Paramètres** (membres)

- `items` : entités, dans l'ordre.
- `add` : ajoute une entité à la fin (ou la remplace si son identifiant existe déjà).
- `update` : modifie une entité : champs à fusionner, ou fonction de l'entité. Sans effet si l'identifiant est inconnu.
- `remove` : retire une entité (et de la sélection).
- `replace` : remplace toute la liste (et retire de la sélection les identifiants disparus).
- `find` : entité d'un identifiant.
- `selectedIds` : identifiants sélectionnés.
- `selectedItems` : entités sélectionnées, dans l'ordre de la liste.
- `isSelected` : une entité est-elle sélectionnée.
- `toggleSelected` : ajoute ou retire une entité de la sélection.
- `setSelectedIds` : remplace la sélection (par exemple depuis un `DataTable`).
- `clearSelection` : vide la sélection.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import { useCrudList } from "@etiennea20/adr-react";
import type { ICrudList } from "@etiennea20/adr-react";

const lines: ICrudList<IOrderLine> = useCrudList<IOrderLine>([]);
```
