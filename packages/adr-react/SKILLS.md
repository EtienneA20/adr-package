---
skill: adr-react
description: >-
  À utiliser pour développer ou utiliser @etiennea20/adr-react : composants React basés sur MUI
  (thème des conventions d'UI adr, affichage de contenu, formulaires react-hook-form), hooks et
  utilitaires front (interface générique, routing TanStack Router, modèles CRUD, fetch avec Axios
  et TanStack Query, erreurs d'API typées, filtres). Donne l'inventaire des éléments publics,
  leur signature, leurs props, leur point d'entrée et un exemple d'utilisation.
---

# SKILLS : @etiennea20/adr-react

## Introduction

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

## Table des matières

- [content-display](#content-display) (`@etiennea20/adr-react/mui`) : affichage de contenu (`ApiErrorAlert`, `AsyncContent`, `CardGrid`, `CopyableText`, `DescriptionList`, `DownloadButton`, `EmptyState`, `Highlight`, `IApiErrorAlertProps`, `IAsyncContentProps`, `ICardGridProps`, `ICopyableTextProps`, `IDescriptionItem`, `IDescriptionListProps`, `IDownloadButtonProps`, `IEmptyStateProps`, `IHighlightProps`, `ILoadingStateProps`, `IPageHeaderProps`, `IStatusAppearance`, `IStatusChipProps`, `ITruncatedTextProps`, `LoadingState`, `PageHeader`, `StatusChip`, `TruncatedText`)
- [data-table](#data-table) (`@etiennea20/adr-react/mui`) : tableau de données (`DataTable`, `DataTableDensity`, `DataTableHighlight`, `IDataTableColumn`, `IDataTableDefinition`, `IDataTableProps`, `IDataTableQuery`, `IDataTableToolbarOptions`)
- [value-display](#value-display) (`@etiennea20/adr-react/mui`) : valeurs formatées (`BooleanText`, `BytesText`, `CurrencyText`, `DateText`, `DateTimeText`, `IBooleanTextProps`, `IBytesTextProps`, `ICurrencyTextProps`, `IDateTextProps`, `IDateTimeTextProps`, `INumberTextProps`, `IPercentTextProps`, `IRelativeTimeTextProps`, `NumberText`, `PercentText`, `RelativeTimeText`)
- [form-core](#form-core) (`@etiennea20/adr-react/form`) : formulaire, soumission, erreurs, boutons, sections (`applyApiErrorToForm`, `FieldArray`, `Form`, `FormActions`, `FormErrorSummary`, `FormSection`, `IApplyApiErrorOptions`, `IFieldArrayItem`, `IFieldArrayProps`, `IFieldBaseProps`, `IFormActionsProps`, `IFormErrorSummaryProps`, `IFormFieldState`, `IFormProps`, `IFormSectionProps`, `IResetButtonProps`, `IStandardSchema`, `IStandardSchemaIssue`, `ISubmitButtonProps`, `ResetButton`, `SERVER_ERROR_KEY`, `standardSchemaResolver`, `SubmitButton`, `useFormField`, `useUnsavedChangesWarning`)
- [form-choice](#form-choice) (`@etiennea20/adr-react/form`) : champs de choix (`AsyncAutocompleteField`, `AutocompleteField`, `CheckboxField`, `CheckboxGroupField`, `IAsyncAutocompleteFieldProps`, `IAutocompleteFieldProps`, `ICheckboxFieldProps`, `ICheckboxGroupFieldProps`, `IFieldOption`, `IMultiSelectFieldProps`, `IRadioGroupFieldProps`, `IRangeSliderFieldProps`, `IRatingFieldProps`, `ISelectFieldProps`, `ISliderFieldProps`, `ISwitchFieldProps`, `ITagsFieldProps`, `IToggleButtonFieldProps`, `MultiSelectField`, `OptionsLoader`, `RadioGroupField`, `RangeSliderField`, `RatingField`, `SelectField`, `SliderField`, `SwitchField`, `TagsField`, `ToggleButtonField`) (`AsyncAutocompleteField`, `AutocompleteField`, `CheckboxField`, `CheckboxGroupField`, `IAsyncAutocompleteFieldProps`, `IAutocompleteFieldProps`, `ICheckboxFieldProps`, `ICheckboxGroupFieldProps`, `IFieldOption`, `IMultiSelectFieldProps`, `IRadioGroupFieldProps`, `IRangeSliderFieldProps`, `IRatingFieldProps`, `ISelectFieldProps`, `ISliderFieldProps`, `ISwitchFieldProps`, `ITagsFieldProps`, `IToggleButtonFieldProps`, `MultiSelectField`, `OptionsLoader`, `RadioGroupField`, `RangeSliderField`, `RatingField`, `SelectField`, `SliderField`, `SwitchField`, `TagsField`, `ToggleButtonField`)
- [form-date](#form-date) (`@etiennea20/adr-react/form-date`) : champs de date et d'heure (`DateLocalizationProvider`, `DatePickerField`, `DateRangePickerField`, `DateTimePickerField`, `IDateLocalizationProviderProps`, `IDatePickerFieldProps`, `IDateRange`, `IDateRangePickerFieldProps`, `IDateTimePickerFieldProps`, `ITimePickerFieldProps`, `TimePickerField`) (`DateLocalizationProvider`, `DatePickerField`, `DateRangePickerField`, `DateTimePickerField`, `IDateLocalizationProviderProps`, `IDatePickerFieldProps`, `IDateRange`, `IDateRangePickerFieldProps`, `IDateTimePickerFieldProps`, `ITimePickerFieldProps`, `TimePickerField`)
- [form-file](#form-file) (`@etiennea20/adr-react/form`) : champs de fichier (`FileDropzoneField`, `FileField`, `IFileDropzoneFieldProps`, `IFileFieldProps`, `IImageFieldProps`, `ImageField`) (`FileDropzoneField`, `FileField`, `IFileDropzoneFieldProps`, `IFileFieldProps`, `IImageFieldProps`, `ImageField`)
- [form-text](#form-text) (`@etiennea20/adr-react/form`) : champs de texte et de nombres (`ColorField`, `CurrencyField`, `EmailField`, `FormattedTextField`, `IbanField`, `IColorFieldProps`, `ICurrencyFieldProps`, `IEmailFieldProps`, `IFormattedTextFieldProps`, `IIbanFieldProps`, `INumberFieldProps`, `IOtpFieldProps`, `IPasswordFieldProps`, `IPercentFieldProps`, `IPhoneFieldProps`, `IPostalCodeFieldProps`, `ISearchFieldProps`, `ISiretFieldProps`, `ITextAreaFieldProps`, `ITextInputFieldProps`, `IUrlFieldProps`, `NumberField`, `OtpField`, `PasswordField`, `PercentField`, `PhoneField`, `PostalCodeField`, `SearchField`, `SiretField`, `TextAreaField`, `TextInputField`, `UrlField`) (`ColorField`, `CurrencyField`, `EmailField`, `FormattedTextField`, `IbanField`, `IColorFieldProps`, `ICurrencyFieldProps`, `IEmailFieldProps`, `IFormattedTextFieldProps`, `IIbanFieldProps`, `INumberFieldProps`, `IOtpFieldProps`, `IPasswordFieldProps`, `IPercentFieldProps`, `IPhoneFieldProps`, `IPostalCodeFieldProps`, `ISearchFieldProps`, `ISiretFieldProps`, `ITextAreaFieldProps`, `ITextInputFieldProps`, `IUrlFieldProps`, `NumberField`, `OtpField`, `PasswordField`, `PercentField`, `PhoneField`, `PostalCodeField`, `SearchField`, `SiretField`, `TextAreaField`, `TextInputField`, `UrlField`)
- [ui](#ui) : interface générique (`IVisuallyHiddenProps`, `VisuallyHidden`)
- [theme](#theme) (`@etiennea20/adr-react/mui`) : thème MUI des conventions d'UI (`AdrThemeProvider`, `createAdrTheme`, `EAdrAccent`, `IAdrThemeOptions`, `IAdrThemeProviderProps`) (`AdrThemeProvider`, `createAdrTheme`, `EAdrAccent`, `IAdrThemeOptions`, `IAdrThemeProviderProps`)
- [permissions](#permissions) (`@etiennea20/adr-react/permissions`) : masquer les actions interdites (`Can`, `ICanProps`, `IPermissionsContext`, `IPermissionsProviderProps`, `PermissionsProvider`, `useCan`, `usePermissions`)
- [fetch](#fetch) (`@etiennea20/adr-react/fetch`) : erreurs d'API pour Axios et TanStack Query (`ApiQueryError`, `createApiQueryClient`, `installApiErrorInterceptor`, `shouldRetryApiError`, `toApiRequestError`) (`ApiQueryError`, `createApiQueryClient`, `downloadFile`, `IDownloadFileOptions`, `installApiErrorInterceptor`, `shouldRetryApiError`, `toApiRequestError`)
- [routing](#routing) (`@etiennea20/adr-react/routing`) : utilitaires de routing TanStack Router (`IListSearchOptions`, `listSearchOptions`)
- `crud` : utilitaires de modèle CRUD (aucun élément pour l'instant)
- `filters` : méthodes de filtre (aucun élément pour l'instant)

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

**Description** : tableau de données relié au contrat de liste d'`@etiennea20/adr-misc/contract`, construit sur la `Table` de MUI : tri simple ou multiple (Maj + clic, `aria-sort`), pagination à partir d'une `IPage` (total facultatif), recherche globale `q`, panneau de filtres généré depuis les champs du contrat, colonnes masquables, densité, sélection de lignes, ligne cliquable, actions, export CSV, en-tête fixe, première colonne fixée, et mise en évidence au survol de la ligne, de la colonne ou des deux. Deux modes : **serveur** (`page`, `query` et `onQueryChange`, la requête pouvant venir des paramètres d'URL de TanStack Router) ou **local** (`rows` : tri, recherche, filtre et pagination en mémoire). Les états de chargement, d'erreur (format d'erreur d'API) et vide sont intégrés.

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

**Description** : affiche une proportion en pourcentage au format français (« 12,5 % ») ; sans valeur (ou valeur invalide), affiche `fallback` (« — »). À utiliser pour un taux, une progression. Attention : la valeur est une fraction, pas un pourcentage (contrairement à `PercentField`). Le formatage est celui d'`@etiennea20/adr-misc` : identique dans les listes, les exports et les messages.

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

## form-core

Point d'entrée `@etiennea20/adr-react/form` : formulaire react-hook-form, soumission et report des erreurs d'API.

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

**Description** : reporte une erreur d'API sur un formulaire react-hook-form : chaque problème de `errors[]` est posé sur son champ (`setError(path)`, le chemin pointé est celui de react-hook-form), le reste devient l'erreur globale `SERVER_ERROR_KEY`. À appeler dans le `catch` d'une soumission (le composant `Form` le fait automatiquement). L'erreur globale reçoit le détail (ou le titre) de l'erreur et les problèmes sans champ visible ; elle n'est posée que si l'erreur n'a aucun problème de champ ou s'il en reste d'inaffichables. Toute autre erreur qu'une `ApiRequestError` est ignorée : la fonction renvoie alors `false` pour que l'appelant la traite (ou la relance).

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

### `FieldArray`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `form-core`                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                     |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/form-core/field-array/field-array.tsx`      |
| Tests          | `src/form-core/field-array/field-array.test.tsx` |

**Signature**

```ts
function FieldArray<TValues extends FieldValues, TName extends FieldArrayPath<TValues>>(
  props: IFieldArrayProps<TValues, TName>,
): ReactElement;
```

**Description** : liste de groupes de champs répétés (auteurs d'un livre, lignes d'une commande) : ajout, suppression et message d'erreur de la liste, reliés à `useFieldArray` de react-hook-form. À utiliser pour une liste de longueur variable. Chaque élément est rendu par `renderItem`, avec son index pour composer les chemins des champs ; le bouton de suppression a un nom accessible propre à l'élément.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin de la liste.
- `props` : voir [`IFieldArrayProps`](#ifieldarrayprops).

**Retour** : la liste et ses boutons.

**Erreurs** : aucune.

**Exemple**

```tsx
import { FieldArray, TextInputField } from "@etiennea20/adr-react/form";

<FieldArray
  name="authors"
  label="Auteurs"
  createItem={() => ({ name: "" })}
  minItems={1}
  renderItem={({ index }) => <TextInputField name={`authors.${index}.name`} label="Nom" />}
/>;
```

### `IFieldArrayItem`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `form-core`                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                     |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/form-core/field-array/field-array.tsx`      |
| Tests          | `src/form-core/field-array/field-array.test.tsx` |

**Signature**

```ts
interface IFieldArrayItem<TValues extends FieldValues, TName extends FieldArrayPath<TValues>> {
  index: number;
  item: FieldArrayWithId<TValues, TName>;
}
```

**Description** : ce que reçoit `renderItem` pour afficher un élément de `FieldArray`.

**Paramètres** (membres)

- `index` : position de l'élément dans la liste, pour composer les chemins de ses champs (authors.0.name).
- `item` : élément, avec son identifiant stable `id` (à ne pas utiliser comme valeur).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import { TextInputField } from "@etiennea20/adr-react/form";
import type { IFieldArrayItem } from "@etiennea20/adr-react/form";

const render = ({ index }: IFieldArrayItem<IBookForm, "authors">) => (
  <TextInputField name={`authors.${index}.name`} label="Nom" />
);
```

### `IFieldArrayProps`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `form-core`                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                     |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/form-core/field-array/field-array.tsx`      |
| Tests          | `src/form-core/field-array/field-array.test.tsx` |

**Signature**

```ts
interface IFieldArrayProps<TValues extends FieldValues, TName extends FieldArrayPath<TValues>> {
  name: TName;
  label: ReactNode;
  createItem: () => FieldArrayItem<TValues, TName>;
  renderItem: (item: IFieldArrayItem<TValues, TName>) => ReactNode;
  control?: Control<TValues> | undefined;
  addLabel?: string | undefined;
  removeLabel?: ((index: number) => string) | undefined;
  minItems?: number | undefined;
  maxItems?: number | undefined;
  emptyText?: ReactNode;
}
```

**Description** : props de `FieldArray`.

**Paramètres** (props)

- `name` : chemin de la liste dans les valeurs du formulaire.
- `label` : titre de la liste (légende du groupe).
- `createItem` : crée la valeur d'un nouvel élément, ajouté par le bouton « Ajouter ».
- `renderItem` : affiche les champs d'un élément.
- `control` (optionnel) : contrôle du formulaire ; facultatif dans un `Form`.
- `addLabel` (optionnel) : libellé du bouton d'ajout. Par défaut : « Ajouter ».
- `removeLabel` (optionnel) : nom accessible du bouton de suppression d'un élément. Par défaut : « Supprimer l'élément n ».
- `minItems` (optionnel) : nombre minimal d'éléments : la suppression est bloquée en dessous. Par défaut 0.
- `maxItems` (optionnel) : nombre maximal d'éléments : l'ajout est bloqué au-delà.
- `emptyText` (optionnel) : texte affiché quand la liste est vide.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IFieldArrayProps } from "@etiennea20/adr-react/form";

const props: IFieldArrayProps<IBookForm, "authors"> = {
  name: "authors",
  label: "Auteurs",
  createItem: () => ({ name: "" }),
  renderItem: ({ index }) => null,
};
```

### `Form`

| Champ          | Valeur                             |
| -------------- | ---------------------------------- |
| Catégorie      | `form-core`                        |
| Point d'entrée | `@etiennea20/adr-react/form`       |
| Statut         | stable                             |
| Depuis         | 0.3.0                              |
| Source         | `src/form-core/form/form.tsx`      |
| Tests          | `src/form-core/form/form.test.tsx` |

**Signature**

```ts
function Form<TValues extends FieldValues, TOutput = TValues>(
  props: IFormProps<TValues, TOutput>,
): ReactElement;
```

**Description** : formulaire react-hook-form relié au format d'erreur d'API : fournit le contexte aux champs du package, soumet les valeurs validées et reporte les erreurs du serveur sur les champs. À utiliser pour tout formulaire qui enregistre des données : `onSubmit` reçoit les valeurs déjà validées par le schéma ; s'il échoue avec une `ApiRequestError`, chaque problème `errors[].path` est posé sur son champ et le reste devient l'erreur globale (affichée par `FormErrorSummary`, avec la référence de l'erreur). Une autre erreur (réseau) donne une erreur globale générique. Les champs n'ont pas besoin de `control` à l'intérieur.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TOutput` (générique) : valeurs transmises à `onSubmit`.
- `props` : voir [`IFormProps`](#iformprops).

**Retour** : L'élément `<form>` et son contexte.

**Erreurs** : aucune.

**Exemple**

```tsx
import {
  Form,
  FormActions,
  FormErrorSummary,
  SubmitButton,
  TextInputField,
  standardSchemaResolver,
} from "@etiennea20/adr-react/form";

const form = useForm({ resolver: standardSchemaResolver(createBookSchema), defaultValues });
<Form form={form} onSubmit={(values) => api.post("/books", values)} warnUnsavedChanges>
  <FormErrorSummary />
  <TextInputField name="title" label="Titre" required />
  <FormActions>
    <SubmitButton />
  </FormActions>
</Form>;
```

### `IFormProps`

| Champ          | Valeur                             |
| -------------- | ---------------------------------- |
| Catégorie      | `form-core`                        |
| Point d'entrée | `@etiennea20/adr-react/form`       |
| Statut         | stable                             |
| Depuis         | 0.3.0                              |
| Source         | `src/form-core/form/form.tsx`      |
| Tests          | `src/form-core/form/form.test.tsx` |

**Signature**

```ts
interface IFormProps<TValues extends FieldValues, TOutput = TValues> {
  form: UseFormReturn<TValues, unknown, TOutput>;
  onSubmit: (values: TOutput) => unknown;
  onSuccess?: ((result: unknown, values: TOutput) => void) | undefined;
  onError?: ((error: unknown) => void) | undefined;
  apiErrorFields?: readonly string[] | undefined;
  warnUnsavedChanges?: boolean | undefined;
  label?: string | undefined;
  id?: string | undefined;
  children: ReactNode;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `Form`.

**Paramètres** (props)

- `form` : formulaire créé par `useForm` (avec `standardSchemaResolver` le plus souvent).
- `onSubmit` : appelé avec les valeurs validées. Une promesse rejetée par une `ApiRequestError` est reportée sur les champs (voir `applyApiErrorToForm`).
- `onSuccess` (optionnel) : appelé après une soumission réussie, avec le résultat de `onSubmit` et les valeurs.
- `onError` (optionnel) : appelé avec toute erreur de `onSubmit` (après son report sur le formulaire).
- `apiErrorFields` (optionnel) : chemins des champs affichés, pour que les problèmes d'API sur d'autres chemins rejoignent l'erreur globale. Par défaut : tout chemin est posé sur son champ.
- `warnUnsavedChanges` (optionnel) : demande confirmation avant de quitter la page tant qu'il reste des modifications.
- `label` (optionnel) : nom accessible du formulaire (`aria-label`), quand aucun titre visible ne le nomme.
- `id` (optionnel) : identifiant HTML du formulaire (pour un bouton de soumission placé ailleurs : `form="…"`).
- `children` : champs, sections et boutons du formulaire.
- `sx` (optionnel) : styles MUI de l'élément `<form>`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IFormProps } from "@etiennea20/adr-react/form";

const props: IFormProps<IBookForm> = { form, onSubmit: createBook, children: null };
```

### `FormActions`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `form-core`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                       |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/form-core/form-actions/form-actions.tsx`      |
| Tests          | `src/form-core/form-actions/form-actions.test.tsx` |

**Signature**

```ts
function FormActions(props: IFormActionsProps): ReactElement;
```

**Description** : barre d'actions d'un formulaire : boutons alignés en ligne sur grand écran, empilés en pleine largeur sur mobile (≤ 600 px) avec l'action principale en premier, comme le prévoient les conventions d'UI. À placer en fin de `Form`, avec les boutons dans l'ordre de lecture : secondaire puis principal.

**Paramètres** : `props`, voir [`IFormActionsProps`](#iformactionsprops).

**Retour** : la barre d'actions.

**Erreurs** : aucune.

**Exemple**

```tsx
import { FormActions, ResetButton, SubmitButton } from "@etiennea20/adr-react/form";

<FormActions>
  <ResetButton />
  <SubmitButton />
</FormActions>;
```

### `IFormActionsProps`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `form-core`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                       |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/form-core/form-actions/form-actions.tsx`      |
| Tests          | `src/form-core/form-actions/form-actions.test.tsx` |

**Signature**

```ts
interface IFormActionsProps {
  children: ReactNode;
  align?: "start" | "end" | "space-between" | undefined;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `FormActions`.

**Paramètres** (props)

- `children` : boutons du formulaire, de l'action secondaire à l'action principale.
- `align` (optionnel) : alignement horizontal sur grand écran. Par défaut : `end` (à droite).
- `sx` (optionnel) : styles MUI de la barre.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IFormActionsProps } from "@etiennea20/adr-react/form";

const props: IFormActionsProps = { align: "space-between", children: null };
```

### `FormErrorSummary`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `form-core`                                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                                   |
| Statut         | stable                                                         |
| Depuis         | 0.3.0                                                          |
| Source         | `src/form-core/form-error-summary/form-error-summary.tsx`      |
| Tests          | `src/form-core/form-error-summary/form-error-summary.test.tsx` |

**Signature**

```ts
function FormErrorSummary(props: IFormErrorSummaryProps): ReactElement | null;
```

**Description** : résumé des erreurs d'un formulaire, en tête de celui-ci : erreur globale renvoyée par le serveur (avec sa référence copiable) et, après une soumission, la liste des champs à corriger avec un lien qui place le focus sur chacun. À placer au début d'un `Form` : sur un long formulaire, l'utilisateur voit d'un coup ce qui bloque l'enregistrement, et un lecteur d'écran l'annonce (rôle `alert`). N'affiche rien tant qu'il n'y a pas d'erreur.

**Paramètres** : `props`, voir [`IFormErrorSummaryProps`](#iformerrorsummaryprops).

**Retour** : L'alerte, ou rien.

**Erreurs** : aucune.

**Exemple**

```tsx
import { Form, FormErrorSummary } from "@etiennea20/adr-react/form";

<Form form={form} onSubmit={save}>
  <FormErrorSummary fieldLabels={{ title: "Titre", authorName: "Auteur" }} />…
</Form>;
```

### `IFormErrorSummaryProps`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `form-core`                                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                                   |
| Statut         | stable                                                         |
| Depuis         | 0.3.0                                                          |
| Source         | `src/form-core/form-error-summary/form-error-summary.tsx`      |
| Tests          | `src/form-core/form-error-summary/form-error-summary.test.tsx` |

**Signature**

```ts
interface IFormErrorSummaryProps {
  title?: string | undefined;
  showFieldErrors?: boolean | undefined;
  fieldLabels?: Readonly<Record<string, string>> | undefined;
}
```

**Description** : props de `FormErrorSummary`.

**Paramètres** (props)

- `title` (optionnel) : titre de l'alerte. Par défaut : « Le formulaire contient des erreurs ».
- `showFieldErrors` (optionnel) : liste les champs en erreur (après une soumission), chacun avec un lien qui le cible. Par défaut `true`.
- `fieldLabels` (optionnel) : libellés des champs dans la liste, par chemin (`{ title: "Titre" }`). Par défaut : le chemin.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IFormErrorSummaryProps } from "@etiennea20/adr-react/form";

const props: IFormErrorSummaryProps = { fieldLabels: { title: "Titre" } };
```

### `FormSection`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `form-core`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                       |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/form-core/form-section/form-section.tsx`      |
| Tests          | `src/form-core/form-section/form-section.test.tsx` |

**Signature**

```ts
function FormSection(props: IFormSectionProps): ReactElement;
```

**Description** : groupe de champs liés (`<fieldset>` et `<legend>`) avec un titre, une explication et une grille de champs responsive. À utiliser pour structurer un long formulaire en blocs (« Identité », « Adresse ») : les lecteurs d'écran annoncent le titre du groupe en entrant dans un champ.

**Paramètres** : `props`, voir [`IFormSectionProps`](#iformsectionprops).

**Retour** : le groupe de champs.

**Erreurs** : aucune.

**Exemple**

```tsx
import { FormSection, TextInputField } from "@etiennea20/adr-react/form";

<FormSection title="Auteur" description="Tel qu'imprimé sur la couverture." columns={2}>
  <TextInputField name="firstName" label="Prénom" />
  <TextInputField name="lastName" label="Nom" />
</FormSection>;
```

### `IFormSectionProps`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `form-core`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                       |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/form-core/form-section/form-section.tsx`      |
| Tests          | `src/form-core/form-section/form-section.test.tsx` |

**Signature**

```ts
interface IFormSectionProps {
  title: ReactNode;
  description?: ReactNode;
  columns?: 1 | 2 | 3 | undefined;
  disabled?: boolean | undefined;
  children: ReactNode;
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `FormSection`.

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
import type { IFormSectionProps } from "@etiennea20/adr-react/form";

const props: IFormSectionProps = { title: "Auteur", columns: 2, children: null };
```

### `ResetButton`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `form-core`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                       |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/form-core/reset-button/reset-button.tsx`      |
| Tests          | `src/form-core/reset-button/reset-button.test.tsx` |

**Signature**

```ts
function ResetButton(props: IResetButtonProps): ReactElement;
```

**Description** : bouton secondaire qui rétablit les valeurs initiales du formulaire englobant (ou `values`) et efface ses erreurs. Désactivé tant que le formulaire n'a pas été modifié ou pendant l'envoi. À placer dans un `Form`, à côté de `SubmitButton`.

**Paramètres** : `props`, voir [`IResetButtonProps`](#iresetbuttonprops).

**Retour** : le bouton.

**Erreurs** : aucune.

**Exemple**

```tsx
import { ResetButton } from "@etiennea20/adr-react/form";

<ResetButton>Annuler les modifications</ResetButton>;
```

### `IResetButtonProps`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `form-core`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                       |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/form-core/reset-button/reset-button.tsx`      |
| Tests          | `src/form-core/reset-button/reset-button.test.tsx` |

**Signature**

```ts
interface IResetButtonProps extends Omit<ButtonProps, "type" | "onClick"> {
  children?: ButtonProps["children"];
  values?: FieldValues | undefined;
}
```

**Description** : props de `ResetButton` : celles du `Button` de MUI, sauf `type` et `onClick`.

**Paramètres** (props)

- `children` (optionnel) : libellé du bouton. Par défaut : « Réinitialiser ».
- `values` (optionnel) : valeurs à rétablir. Par défaut : les valeurs initiales du formulaire (`defaultValues`).
- et toutes les props du `Button` de MUI, sauf `type` et `onClick`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IResetButtonProps } from "@etiennea20/adr-react/form";

const props: IResetButtonProps = { children: "Annuler les modifications" };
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

### `SubmitButton`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-core`                                          |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-core/submit-button/submit-button.tsx`      |
| Tests          | `src/form-core/submit-button/submit-button.test.tsx` |

**Signature**

```ts
function SubmitButton(props: ISubmitButtonProps): ReactElement;
```

**Description** : bouton de soumission du formulaire englobant : action principale (aplat d'accent), indicateur de chargement et désactivation pendant l'envoi, pour éviter une double soumission. À placer dans un `Form` (ou un `FormProvider`), en général dans `FormActions`. Un seul bouton principal par formulaire.

**Paramètres** : `props`, voir [`ISubmitButtonProps`](#isubmitbuttonprops).

**Retour** : le bouton.

**Erreurs** : aucune.

**Exemple**

```tsx
import { FormActions, ResetButton, SubmitButton } from "@etiennea20/adr-react/form";

<FormActions>
  <ResetButton />
  <SubmitButton>Créer le livre</SubmitButton>
</FormActions>;
```

### `ISubmitButtonProps`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-core`                                          |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-core/submit-button/submit-button.tsx`      |
| Tests          | `src/form-core/submit-button/submit-button.test.tsx` |

**Signature**

```ts
interface ISubmitButtonProps extends Omit<ButtonProps, "type"> {
  children?: ButtonProps["children"];
  disableWhenPristine?: boolean | undefined;
}
```

**Description** : props de `SubmitButton` : celles du `Button` de MUI, sauf `type` (toujours `submit`).

**Paramètres** (props)

- `children` (optionnel) : libellé du bouton. Par défaut : « Enregistrer ».
- `disableWhenPristine` (optionnel) : désactive le bouton tant que le formulaire n'a pas été modifié. Par défaut `false`.
- et toutes les props du `Button` de MUI, sauf `type`.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ISubmitButtonProps } from "@etiennea20/adr-react/form";

const props: ISubmitButtonProps = { children: "Créer le livre", disableWhenPristine: true };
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

**Description** : relie un contrôle personnalisé à react-hook-form avec les conventions des champs du package : erreur à la place du texte d'aide, identifiant stable, désactivation propagée. À utiliser pour écrire un champ qui n'existe pas dans le package (sélecteur métier, éditeur) en gardant le même comportement que les autres : il suffit de brancher `field` sur le contrôle et `helperText` sous lui.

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
  sx?: SxProps<Theme> | undefined;
}
```

**Description** : props communes à tous les champs de formulaire du package (`TextInputField`, `SelectField`…).

**Paramètres** (props)

- `name` : chemin du champ dans les valeurs du formulaire.
- `label` : libellé visible, qui est aussi le nom accessible du champ.
- `control` (optionnel) : contrôle du formulaire (`form.control`). Facultatif dans un `Form` ou un `FormProvider` : celui du contexte est utilisé.
- `helperText` (optionnel) : texte d'aide sous le champ, remplacé par le message d'erreur quand il y en a une.
- `placeholder` (optionnel) : exemple de saisie affiché dans le champ vide (jamais à la place du libellé).
- `required` (optionnel) : marque le champ comme obligatoire (astérisque et `aria-required`) ; la règle vient du schéma.
- `disabled` (optionnel) : désactive le champ (sa valeur n'est alors pas soumise, comme le fait react-hook-form).
- `readOnly` (optionnel) : rend le champ non modifiable, tout en gardant sa valeur soumise et sélectionnable.
- `rules` (optionnel) : règles de validation react-hook-form, quand le formulaire n'a pas de schéma.
- `id` (optionnel) : identifiant HTML du contrôle. Par défaut : généré.
- `fullWidth` (optionnel) : occupe toute la largeur disponible. Par défaut `true`.
- `size` (optionnel) : taille MUI du champ.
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

**Description** : demande confirmation avant de quitter la page (fermeture de l'onglet, rechargement, lien externe) tant que `enabled` vaut `true`, avec la boîte de dialogue native du navigateur. À activer quand un formulaire contient des modifications non enregistrées (`formState.isDirty`), ou passer `warnUnsavedChanges` au composant `Form`. Ne couvre pas la navigation interne d'une application monopage : la bloquer avec le routeur (`useBlocker` de TanStack Router).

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

## form-choice

Point d'entrée `@etiennea20/adr-react/form` : champs de choix reliés à react-hook-form (liste, cases, boutons radio, curseurs, autocomplétion, étiquettes). Les options suivent [`IFieldOption`](#ifieldoption) ; la valeur enregistrée garde le type de l'option (texte ou nombre).

### `AsyncAutocompleteField`

| Champ          | Valeur                                                                       |
| -------------- | ---------------------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                                                 |
| Statut         | stable                                                                       |
| Depuis         | 0.3.0                                                                        |
| Source         | `src/form-choice/async-autocomplete-field/async-autocomplete-field.tsx`      |
| Tests          | `src/form-choice/async-autocomplete-field/async-autocomplete-field.test.tsx` |

**Signature**

```ts
function AsyncAutocompleteField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IAsyncAutocompleteFieldProps<TValues, TName, TValue>): ReactElement;
```

**Description** : champ de choix dont les options sont cherchées sur le serveur au fil de la frappe (anti-rebond, annulation de la requête précédente, indicateur de chargement, message en cas d'échec). La valeur du formulaire est l'option choisie entière (`{ value, label }`), pour afficher son libellé sans recharger. À utiliser pour choisir une ressource parmi beaucoup (livre, adhérent) avec la recherche `q` du contrat de liste. Indépendant du client HTTP : `loadOptions` reçoit la recherche et un `AbortSignal`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `TValue` (générique) : type des valeurs des options.
- `props` : voir [`IAsyncAutocompleteFieldProps`](#iasyncautocompletefieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { AsyncAutocompleteField } from "@etiennea20/adr-react/form";

<AsyncAutocompleteField
  name="book"
  label="Livre"
  loadOptions={(q, signal) =>
    searchBooks(q, signal).then((books) => books.map((b) => ({ value: b.id, label: b.title })))
  }
/>;
```

### `OptionsLoader`

| Champ          | Valeur                                                                       |
| -------------- | ---------------------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                                                 |
| Statut         | stable                                                                       |
| Depuis         | 0.3.0                                                                        |
| Source         | `src/form-choice/async-autocomplete-field/async-autocomplete-field.tsx`      |
| Tests          | `src/form-choice/async-autocomplete-field/async-autocomplete-field.test.tsx` |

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

### `IAsyncAutocompleteFieldProps`

| Champ          | Valeur                                                                       |
| -------------- | ---------------------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                                                 |
| Statut         | stable                                                                       |
| Depuis         | 0.3.0                                                                        |
| Source         | `src/form-choice/async-autocomplete-field/async-autocomplete-field.tsx`      |
| Tests          | `src/form-choice/async-autocomplete-field/async-autocomplete-field.test.tsx` |

**Signature**

```ts
interface IAsyncAutocompleteFieldProps<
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

**Description** : props de `AsyncAutocompleteField`.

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
import type { IAsyncAutocompleteFieldProps } from "@etiennea20/adr-react/form";

const props: IAsyncAutocompleteFieldProps<ILoanForm> = {
  name: "book",
  label: "Livre",
  loadOptions,
};
```

### `AutocompleteField`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                                     |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/form-choice/autocomplete-field/autocomplete-field.tsx`      |
| Tests          | `src/form-choice/autocomplete-field/autocomplete-field.test.tsx` |

**Signature**

```ts
function AutocompleteField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IAutocompleteFieldProps<TValues, TName, TValue>): ReactElement;
```

**Description** : champ de choix avec recherche dans une liste connue d'options : la liste se filtre au fil de la frappe ; la valeur du formulaire est celle de l'option choisie (`null` sans choix). À utiliser pour une longue liste d'options déjà chargées (pays, catégories). Options à chercher sur le serveur : `AsyncAutocompleteField` ; valeurs libres : `TagsField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `TValue` (générique) : type des valeurs des options.
- `props` : voir [`IAutocompleteFieldProps`](#iautocompletefieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { AutocompleteField } from "@etiennea20/adr-react/form";

<AutocompleteField name="countryCode" label="Pays" options={countryOptions} />;
```

### `IAutocompleteFieldProps`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                                     |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/form-choice/autocomplete-field/autocomplete-field.tsx`      |
| Tests          | `src/form-choice/autocomplete-field/autocomplete-field.test.tsx` |

**Signature**

```ts
interface IAutocompleteFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  options: readonly IFieldOption<TValue>[];
  noOptionsText?: string | undefined;
}
```

**Description** : props de `AutocompleteField`.

**Paramètres** (props)

- `options` : options proposées, filtrées au fil de la frappe.
- `noOptionsText` (optionnel) : texte affiché quand aucune option ne correspond. Par défaut : « Aucun résultat ».
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IAutocompleteFieldProps } from "@etiennea20/adr-react/form";

const props: IAutocompleteFieldProps<IBookForm> = {
  name: "countryCode",
  label: "Pays",
  options: [],
};
```

### `CheckboxField`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-choice`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-choice/checkbox-field/checkbox-field.tsx`      |
| Tests          | `src/form-choice/checkbox-field/checkbox-field.test.tsx` |

**Signature**

```ts
function CheckboxField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: ICheckboxFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : case à cocher unique dont la valeur est un booléen, avec son libellé cliquable et son texte d'aide (remplacé par l'erreur). À utiliser pour une acceptation ou une option à cocher, en particulier quand la case doit être cochée pour envoyer (règle `z.literal(true)` dans le schéma). Pour un réglage appliqué immédiatement : `SwitchField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`ICheckboxFieldProps`](#icheckboxfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { CheckboxField } from "@etiennea20/adr-react/form";

<CheckboxField name="terms" label="J'accepte le règlement de la bibliothèque" required />;
```

### `ICheckboxFieldProps`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-choice`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-choice/checkbox-field/checkbox-field.tsx`      |
| Tests          | `src/form-choice/checkbox-field/checkbox-field.test.tsx` |

**Signature**

```ts
type ICheckboxFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;
```

**Description** : props de `CheckboxField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ICheckboxFieldProps } from "@etiennea20/adr-react/form";

const props: ICheckboxFieldProps<ISignUpForm> = { name: "terms", label: "J'accepte le règlement" };
```

### `CheckboxGroupField`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                                         |
| Statut         | stable                                                               |
| Depuis         | 0.3.0                                                                |
| Source         | `src/form-choice/checkbox-group-field/checkbox-group-field.tsx`      |
| Tests          | `src/form-choice/checkbox-group-field/checkbox-group-field.test.tsx` |

**Signature**

```ts
function CheckboxGroupField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: ICheckboxGroupFieldProps<TValues, TName, TValue>): ReactElement;
```

**Description** : groupe de cases à cocher (`fieldset` nommé par le libellé) dont la valeur est le tableau des options cochées, dans l'ordre des options. À utiliser pour plusieurs choix parmi peu d'options (jusqu'à 7 environ), toutes visibles. Plus d'options : `MultiSelectField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `TValue` (générique) : type des valeurs des options.
- `props` : voir [`ICheckboxGroupFieldProps`](#icheckboxgroupfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { CheckboxGroupField } from "@etiennea20/adr-react/form";

<CheckboxGroupField name="channels" label="Prévenir par" options={channelOptions} row />;
```

### `ICheckboxGroupFieldProps`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                                         |
| Statut         | stable                                                               |
| Depuis         | 0.3.0                                                                |
| Source         | `src/form-choice/checkbox-group-field/checkbox-group-field.tsx`      |
| Tests          | `src/form-choice/checkbox-group-field/checkbox-group-field.test.tsx` |

**Signature**

```ts
interface ICheckboxGroupFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  options: readonly IFieldOption<TValue>[];
  row?: boolean | undefined;
}
```

**Description** : props de `CheckboxGroupField`.

**Paramètres** (props)

- `options` : options proposées, une case chacune.
- `row` (optionnel) : cases sur une ligne plutôt qu'en colonne.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ICheckboxGroupFieldProps } from "@etiennea20/adr-react/form";

const props: ICheckboxGroupFieldProps<IMemberForm> = {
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

**Description** : option d'un champ de choix (`SelectField`, `RadioGroupField`, `AutocompleteField`…).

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

### `MultiSelectField`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                                     |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/form-choice/multi-select-field/multi-select-field.tsx`      |
| Tests          | `src/form-choice/multi-select-field/multi-select-field.test.tsx` |

**Signature**

```ts
function MultiSelectField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IMultiSelectFieldProps<TValues, TName, TValue>): ReactElement;
```

**Description** : liste déroulante à choix multiple, valeurs choisies affichées en pastilles ; la valeur du formulaire est un tableau (vide si rien n'est choisi), dans l'ordre des options. À utiliser pour plusieurs valeurs parmi une dizaine d'options connues. Moins : `CheckboxGroupField` (toutes visibles) ; valeurs libres : `TagsField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `TValue` (générique) : type des valeurs des options.
- `props` : voir [`IMultiSelectFieldProps`](#imultiselectfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { MultiSelectField } from "@etiennea20/adr-react/form";

<MultiSelectField name="genres" label="Genres" options={genreOptions} />;
```

### `IMultiSelectFieldProps`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                                     |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/form-choice/multi-select-field/multi-select-field.tsx`      |
| Tests          | `src/form-choice/multi-select-field/multi-select-field.test.tsx` |

**Signature**

```ts
interface IMultiSelectFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  options: readonly IFieldOption<TValue>[];
}
```

**Description** : props de `MultiSelectField`.

**Paramètres** (props)

- `options` : options proposées.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IMultiSelectFieldProps } from "@etiennea20/adr-react/form";

const props: IMultiSelectFieldProps<IBookForm> = { name: "genres", label: "Genres", options: [] };
```

### `RadioGroupField`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                                   |
| Statut         | stable                                                         |
| Depuis         | 0.3.0                                                          |
| Source         | `src/form-choice/radio-group-field/radio-group-field.tsx`      |
| Tests          | `src/form-choice/radio-group-field/radio-group-field.test.tsx` |

**Signature**

```ts
function RadioGroupField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IRadioGroupFieldProps<TValues, TName, TValue>): ReactElement;
```

**Description** : groupe de boutons radio (`fieldset` nommé par le libellé, navigation aux flèches) dont la valeur est celle de l'option choisie (type texte ou nombre conservé), `null` sans choix. À utiliser pour un choix parmi peu d'options (2 à 6) qu'il faut voir toutes, avec une précision éventuelle sous chacune. Plus d'options : `SelectField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `TValue` (générique) : type des valeurs des options.
- `props` : voir [`IRadioGroupFieldProps`](#iradiogroupfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RadioGroupField } from "@etiennea20/adr-react/form";

<RadioGroupField
  name="duration"
  label="Durée du prêt"
  options={[
    { value: 14, label: "2 semaines" },
    { value: 28, label: "4 semaines" },
  ]}
/>;
```

### `IRadioGroupFieldProps`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                                   |
| Statut         | stable                                                         |
| Depuis         | 0.3.0                                                          |
| Source         | `src/form-choice/radio-group-field/radio-group-field.tsx`      |
| Tests          | `src/form-choice/radio-group-field/radio-group-field.test.tsx` |

**Signature**

```ts
interface IRadioGroupFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  options: readonly IFieldOption<TValue>[];
  row?: boolean | undefined;
}
```

**Description** : props de `RadioGroupField`.

**Paramètres** (props)

- `options` : options proposées, un bouton radio chacune.
- `row` (optionnel) : boutons sur une ligne plutôt qu'en colonne.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRadioGroupFieldProps } from "@etiennea20/adr-react/form";

const props: IRadioGroupFieldProps<ILoanForm> = { name: "duration", label: "Durée", options: [] };
```

### `RangeSliderField`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                                     |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/form-choice/range-slider-field/range-slider-field.tsx`      |
| Tests          | `src/form-choice/range-slider-field/range-slider-field.test.tsx` |

**Signature**

```ts
function RangeSliderField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRangeSliderFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : curseur à deux poignées dont la valeur est un intervalle `[minimum, maximum]` (les poignées ne se croisent pas, avec un écart minimal facultatif), chaque poignée ayant son nom accessible. À utiliser pour un filtre d'intervalle aux bornes connues (prix, années, pages).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRangeSliderFieldProps`](#irangesliderfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RangeSliderField } from "@etiennea20/adr-react/form";

<RangeSliderField name="years" label="Années de parution" min={1800} max={2026} minDistance={10} />;
```

### `IRangeSliderFieldProps`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `form-choice`                                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                                     |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/form-choice/range-slider-field/range-slider-field.tsx`      |
| Tests          | `src/form-choice/range-slider-field/range-slider-field.test.tsx` |

**Signature**

```ts
interface IRangeSliderFieldProps<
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

**Description** : props de `RangeSliderField`.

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
import type { IRangeSliderFieldProps } from "@etiennea20/adr-react/form";

const props: IRangeSliderFieldProps<IFilters> = {
  name: "years",
  label: "Parution",
  min: 1800,
  max: 2026,
};
```

### `RatingField`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-choice`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-choice/rating-field/rating-field.tsx`      |
| Tests          | `src/form-choice/rating-field/rating-field.test.tsx` |

**Signature**

```ts
function RatingField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRatingFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : note par étoiles dont la valeur est un nombre (`null` sans note) : chaque étoile est un bouton radio nommé (« 3 étoiles »), au clavier comme à la souris. À utiliser pour un avis ou une évaluation sur une échelle courte.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IRatingFieldProps`](#iratingfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { RatingField } from "@etiennea20/adr-react/form";

<RatingField name="stars" label="Votre note" precision={0.5} />;
```

### `IRatingFieldProps`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-choice`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-choice/rating-field/rating-field.tsx`      |
| Tests          | `src/form-choice/rating-field/rating-field.test.tsx` |

**Signature**

```ts
interface IRatingFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  max?: number | undefined;
  precision?: number | undefined;
}
```

**Description** : props de `RatingField`.

**Paramètres** (props)

- `max` (optionnel) : note maximale (nombre d'étoiles). Par défaut 5.
- `precision` (optionnel) : précision de la note (`0.5` pour des demi-étoiles). Par défaut 1.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IRatingFieldProps } from "@etiennea20/adr-react/form";

const props: IRatingFieldProps<IReviewForm> = { name: "stars", label: "Note" };
```

### `SelectField`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-choice`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-choice/select-field/select-field.tsx`      |
| Tests          | `src/form-choice/select-field/select-field.test.tsx` |

**Signature**

```ts
function SelectField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: ISelectFieldProps<TValues, TName, TValue>): ReactElement;
```

**Description** : liste déroulante d'une valeur parmi des options connues (texte ou nombre, type conservé), reliée à react-hook-form ; `null` quand rien n'est choisi. À utiliser pour 5 à 15 options. Moins : `RadioGroupField` (toutes visibles) ; davantage ou avec recherche : `AutocompleteField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `TValue` (générique) : type des valeurs des options.
- `props` : voir [`ISelectFieldProps`](#iselectfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { SelectField } from "@etiennea20/adr-react/form";

<SelectField
  name="status"
  label="Statut"
  emptyLabel="Tous"
  options={[
    { value: "available", label: "Disponible" },
    { value: "loaned", label: "Emprunté" },
  ]}
/>;
```

### `ISelectFieldProps`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-choice`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-choice/select-field/select-field.tsx`      |
| Tests          | `src/form-choice/select-field/select-field.test.tsx` |

**Signature**

```ts
interface ISelectFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  options: readonly IFieldOption<TValue>[];
  emptyLabel?: string | undefined;
}
```

**Description** : props de `SelectField`.

**Paramètres** (props)

- `options` : options proposées.
- `emptyLabel` (optionnel) : libellé d'une première option vide, qui enregistre `null` (« Aucun »). Sans elle, pas de retour à vide.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ISelectFieldProps } from "@etiennea20/adr-react/form";

const props: ISelectFieldProps<IBookForm> = { name: "status", label: "Statut", options: [] };
```

### `SliderField`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-choice`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-choice/slider-field/slider-field.tsx`      |
| Tests          | `src/form-choice/slider-field/slider-field.test.tsx` |

**Signature**

```ts
function SliderField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: ISliderFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : curseur d'une valeur numérique entre deux bornes, avec la valeur affichée dans une bulle et annoncée en texte (`aria-valuetext`), relié à react-hook-form. À utiliser quand une valeur approximative suffit et que les bornes sont connues (note, volume, seuil). Pour une valeur précise : `NumberField` ; pour un intervalle : `RangeSliderField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`ISliderFieldProps`](#isliderfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { SliderField } from "@etiennea20/adr-react/form";

<SliderField
  name="maxPages"
  label="Pages au plus"
  max={1000}
  step={50}
  formatValue={(v) => `${v} pages`}
/>;
```

### `ISliderFieldProps`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-choice`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-choice/slider-field/slider-field.tsx`      |
| Tests          | `src/form-choice/slider-field/slider-field.test.tsx` |

**Signature**

```ts
interface ISliderFieldProps<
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

**Description** : props de `SliderField`.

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
import type { ISliderFieldProps } from "@etiennea20/adr-react/form";

const props: ISliderFieldProps<IFilters> = {
  name: "maxPages",
  label: "Pages au plus",
  min: 0,
  max: 1000,
};
```

### `SwitchField`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-choice`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-choice/switch-field/switch-field.tsx`      |
| Tests          | `src/form-choice/switch-field/switch-field.test.tsx` |

**Signature**

```ts
function SwitchField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: ISwitchFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : interrupteur dont la valeur est un booléen, avec son libellé cliquable et son texte d'aide. À utiliser pour activer ou désactiver un réglage (« Recevoir les rappels par e-mail »). Pour une acceptation qui conditionne l'envoi : `CheckboxField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`ISwitchFieldProps`](#iswitchfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { SwitchField } from "@etiennea20/adr-react/form";

<SwitchField name="reminders" label="Recevoir les rappels par e-mail" />;
```

### `ISwitchFieldProps`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-choice`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-choice/switch-field/switch-field.tsx`      |
| Tests          | `src/form-choice/switch-field/switch-field.test.tsx` |

**Signature**

```ts
type ISwitchFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;
```

**Description** : props de `SwitchField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ISwitchFieldProps } from "@etiennea20/adr-react/form";

const props: ISwitchFieldProps<IMemberForm> = { name: "reminders", label: "Rappels par e-mail" };
```

### `TagsField`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `form-choice`                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                     |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/form-choice/tags-field/tags-field.tsx`      |
| Tests          | `src/form-choice/tags-field/tags-field.test.tsx` |

**Signature**

```ts
function TagsField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: ITagsFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : saisie d'étiquettes libres (mots-clés) affichées en pastilles, avec suggestions facultatives : Entrée valide une étiquette, Retour arrière supprime la dernière. La valeur du formulaire est un tableau de textes, sans doublon. À utiliser pour des valeurs libres multiples. Choix parmi une liste fermée : `MultiSelectField` ou `CheckboxGroupField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`ITagsFieldProps`](#itagsfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { TagsField } from "@etiennea20/adr-react/form";

<TagsField
  name="keywords"
  label="Mots-clés"
  suggestions={["roman", "science-fiction"]}
  maxTags={5}
/>;
```

### `ITagsFieldProps`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `form-choice`                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                     |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/form-choice/tags-field/tags-field.tsx`      |
| Tests          | `src/form-choice/tags-field/tags-field.test.tsx` |

**Signature**

```ts
interface ITagsFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  suggestions?: readonly string[] | undefined;
  maxTags?: number | undefined;
}
```

**Description** : props de `TagsField`.

**Paramètres** (props)

- `suggestions` (optionnel) : valeurs proposées en complément de la saisie libre.
- `maxTags` (optionnel) : nombre maximal d'étiquettes : la saisie est bloquée au-delà.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ITagsFieldProps } from "@etiennea20/adr-react/form";

const props: ITagsFieldProps<IBookForm> = { name: "keywords", label: "Mots-clés", suggestions: [] };
```

### `ToggleButtonField`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                                       |
| Statut         | stable                                                             |
| Depuis         | 0.3.0                                                              |
| Source         | `src/form-choice/toggle-button-field/toggle-button-field.tsx`      |
| Tests          | `src/form-choice/toggle-button-field/toggle-button-field.test.tsx` |

**Signature**

```ts
function ToggleButtonField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IToggleButtonFieldProps<TValues, TName, TValue>): ReactElement;
```

**Description** : groupe de boutons à bascule (contrôle segmenté) : choix unique ou multiple parmi quelques options courtes, chaque bouton annonçant son état (`aria-pressed`). À utiliser pour un réglage d'affichage ou un filtre rapide (format, période). Pour un choix de saisie classique : `RadioGroupField` ou `CheckboxGroupField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `TValue` (générique) : type des valeurs des options.
- `props` : voir [`IToggleButtonFieldProps`](#itogglebuttonfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { ToggleButtonField } from "@etiennea20/adr-react/form";

<ToggleButtonField
  name="format"
  label="Format"
  required
  options={[
    { value: "paper", label: "Papier" },
    { value: "ebook", label: "Numérique" },
  ]}
/>;
```

### `IToggleButtonFieldProps`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `form-choice`                                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                                       |
| Statut         | stable                                                             |
| Depuis         | 0.3.0                                                              |
| Source         | `src/form-choice/toggle-button-field/toggle-button-field.tsx`      |
| Tests          | `src/form-choice/toggle-button-field/toggle-button-field.test.tsx` |

**Signature**

```ts
interface IToggleButtonFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  options: readonly IFieldOption<TValue>[];
  multiple?: boolean | undefined;
  required?: boolean | undefined;
}
```

**Description** : props de `ToggleButtonField`.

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
import type { IToggleButtonFieldProps } from "@etiennea20/adr-react/form";

const props: IToggleButtonFieldProps<IFilters> = { name: "format", label: "Format", options: [] };
```

## form-date

Point d'entrée `@etiennea20/adr-react/form-date` (en plus : `@mui/x-date-pickers` ≥ 9 et `dayjs`) : champs de date et d'heure en français. Valeurs en texte : `AAAA-MM-JJ` (date), `HH:mm` (heure), ISO 8601 avec décalage (date-heure), comme le contrat de liste.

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

**Description** : configure les sélecteurs de date de MUI X en français avec dayjs : format JJ/MM/AAAA, semaine commençant le lundi, 24 heures, textes et annonces des lecteurs d'écran en français. Les champs de date du package (`DatePickerField`…) l'incluent déjà : ce fournisseur ne sert qu'à utiliser directement les composants de `@mui/x-date-pickers` (calendrier, horloge) avec les mêmes réglages. À placer une fois, autour de l'application ou de la page.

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

### `DatePickerField`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-date`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form-date`                            |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-date/date-picker-field/date-picker-field.tsx`      |
| Tests          | `src/form-date/date-picker-field/date-picker-field.test.tsx` |

**Signature**

```ts
function DatePickerField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IDatePickerFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de date (saisie JJ/MM/AAAA au clavier ou calendrier) dont la valeur est le texte ISO `AAAA-MM-JJ` du contrat de liste, ou `null` si vide ou incomplet. Les dates hors bornes ou invalides sont signalées sous le champ pendant la saisie. À utiliser pour toute date sans heure (parution, naissance, échéance). En français, semaine commençant le lundi, sans configuration (localisation incluse).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IDatePickerFieldProps`](#idatepickerfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { DatePickerField } from "@etiennea20/adr-react/form-date";

<DatePickerField name="publishedAt" label="Date de parution" disableFuture required />;
```

### `IDatePickerFieldProps`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-date`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form-date`                            |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-date/date-picker-field/date-picker-field.tsx`      |
| Tests          | `src/form-date/date-picker-field/date-picker-field.test.tsx` |

**Signature**

```ts
interface IDatePickerFieldProps<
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

**Description** : props de `DatePickerField`.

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
import type { IDatePickerFieldProps } from "@etiennea20/adr-react/form-date";

const props: IDatePickerFieldProps<IBookForm> = {
  name: "publishedAt",
  label: "Parution",
  disableFuture: true,
};
```

### `DateRangePickerField`

| Champ          | Valeur                                                                   |
| -------------- | ------------------------------------------------------------------------ |
| Catégorie      | `form-date`                                                              |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                        |
| Statut         | stable                                                                   |
| Depuis         | 0.3.0                                                                    |
| Source         | `src/form-date/date-range-picker-field/date-range-picker-field.tsx`      |
| Tests          | `src/form-date/date-range-picker-field/date-range-picker-field.test.tsx` |

**Signature**

```ts
function DateRangePickerField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IDateRangePickerFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : intervalle de deux dates (groupe « Du … Au … ») dont la valeur est `{ start, end }` au format `AAAA-MM-JJ` : la fin ne peut pas précéder le début. Construit avec deux sélecteurs de date (le sélecteur d'intervalle de MUI X est sous licence payante). À utiliser pour une période (filtre de liste « parus entre », congés, réservation). La conversion vers l'opérateur `between` du contrat de liste se fait à la soumission.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IDateRangePickerFieldProps`](#idaterangepickerfieldprops).

**Retour** : le groupe de deux champs.

**Erreurs** : aucune.

**Exemple**

```tsx
import { DateRangePickerField } from "@etiennea20/adr-react/form-date";

<DateRangePickerField
  name="period"
  label="Période de prêt"
  startLabel="Emprunté le"
  endLabel="Rendu le"
/>;
```

### `IDateRange`

| Champ          | Valeur                                                                   |
| -------------- | ------------------------------------------------------------------------ |
| Catégorie      | `form-date`                                                              |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                        |
| Statut         | stable                                                                   |
| Depuis         | 0.3.0                                                                    |
| Source         | `src/form-date/date-range-picker-field/date-range-picker-field.tsx`      |
| Tests          | `src/form-date/date-range-picker-field/date-range-picker-field.test.tsx` |

**Signature**

```ts
interface IDateRange {
  start: string | null;
  end: string | null;
}
```

**Description** : intervalle de dates d'un `DateRangePickerField` (texte `AAAA-MM-JJ` ou `null`).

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

### `IDateRangePickerFieldProps`

| Champ          | Valeur                                                                   |
| -------------- | ------------------------------------------------------------------------ |
| Catégorie      | `form-date`                                                              |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                        |
| Statut         | stable                                                                   |
| Depuis         | 0.3.0                                                                    |
| Source         | `src/form-date/date-range-picker-field/date-range-picker-field.tsx`      |
| Tests          | `src/form-date/date-range-picker-field/date-range-picker-field.test.tsx` |

**Signature**

```ts
interface IDateRangePickerFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  startLabel?: string | undefined;
  endLabel?: string | undefined;
  minDate?: string | undefined;
  maxDate?: string | undefined;
}
```

**Description** : props de `DateRangePickerField`.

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
import type { IDateRangePickerFieldProps } from "@etiennea20/adr-react/form-date";

const props: IDateRangePickerFieldProps<IFilters> = { name: "period", label: "Période" };
```

### `DateTimePickerField`

| Champ          | Valeur                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| Catégorie      | `form-date`                                                            |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                      |
| Statut         | stable                                                                 |
| Depuis         | 0.3.0                                                                  |
| Source         | `src/form-date/date-time-picker-field/date-time-picker-field.tsx`      |
| Tests          | `src/form-date/date-time-picker-field/date-time-picker-field.test.tsx` |

**Signature**

```ts
function DateTimePickerField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IDateTimePickerFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de date et heure (fuseau du navigateur) dont la valeur est le texte ISO 8601 avec décalage horaire (`2026-01-31T10:00:00+01:00`), accepté par le contrat de liste ; `null` si vide ou incomplet. À utiliser pour un instant précis (début d'un évènement, rendez-vous). Pour une date seule : `DatePickerField` (pas de décalage de jour selon le fuseau).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IDateTimePickerFieldProps`](#idatetimepickerfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { DateTimePickerField } from "@etiennea20/adr-react/form-date";

<DateTimePickerField
  name="startsAt"
  label="Début de la lecture publique"
  disablePast
  minutesStep={15}
/>;
```

### `IDateTimePickerFieldProps`

| Champ          | Valeur                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| Catégorie      | `form-date`                                                            |
| Point d'entrée | `@etiennea20/adr-react/form-date`                                      |
| Statut         | stable                                                                 |
| Depuis         | 0.3.0                                                                  |
| Source         | `src/form-date/date-time-picker-field/date-time-picker-field.tsx`      |
| Tests          | `src/form-date/date-time-picker-field/date-time-picker-field.test.tsx` |

**Signature**

```ts
interface IDateTimePickerFieldProps<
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

**Description** : props de `DateTimePickerField`.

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
import type { IDateTimePickerFieldProps } from "@etiennea20/adr-react/form-date";

const props: IDateTimePickerFieldProps<IEventForm> = {
  name: "startsAt",
  label: "Début",
  disablePast: true,
};
```

### `TimePickerField`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-date`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form-date`                            |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-date/time-picker-field/time-picker-field.tsx`      |
| Tests          | `src/form-date/time-picker-field/time-picker-field.test.tsx` |

**Signature**

```ts
function TimePickerField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: ITimePickerFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ d'heure sur 24 heures (saisie au clavier ou liste) dont la valeur est le texte `HH:mm`, ou `null` si vide ou incomplet. À utiliser pour une heure sans date (horaire d'ouverture, créneau quotidien).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`ITimePickerFieldProps`](#itimepickerfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { TimePickerField } from "@etiennea20/adr-react/form-date";

<TimePickerField
  name="opensAt"
  label="Ouverture"
  minTime="08:00"
  maxTime="20:00"
  minutesStep={15}
/>;
```

### `ITimePickerFieldProps`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-date`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form-date`                            |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-date/time-picker-field/time-picker-field.tsx`      |
| Tests          | `src/form-date/time-picker-field/time-picker-field.test.tsx` |

**Signature**

```ts
interface ITimePickerFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  minTime?: string | undefined;
  maxTime?: string | undefined;
  minutesStep?: number | undefined;
}
```

**Description** : props de `TimePickerField`.

**Paramètres** (props)

- `minTime` (optionnel) : heure minimale (`HH:mm`).
- `maxTime` (optionnel) : heure maximale (`HH:mm`).
- `minutesStep` (optionnel) : pas des minutes proposées (`15` : 00, 15, 30, 45). Par défaut 1.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ITimePickerFieldProps } from "@etiennea20/adr-react/form-date";

const props: ITimePickerFieldProps<IOpeningForm> = {
  name: "opensAt",
  label: "Ouverture",
  minutesStep: 15,
};
```

## form-file

Point d'entrée `@etiennea20/adr-react/form` : champs de fichier (sélection, glisser-déposer, image avec aperçu). Valeurs : `File`, `File | null` ou `File[]` ; type et taille vérifiés au moment du choix, envoi à la soumission (`FormData`).

### `FileDropzoneField`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `form-file`                                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                                     |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/form-file/file-dropzone-field/file-dropzone-field.tsx`      |
| Tests          | `src/form-file/file-dropzone-field/file-dropzone-field.test.tsx` |

**Signature**

```ts
function FileDropzoneField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IFileDropzoneFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : zone de dépôt de fichiers : glisser-déposer, ou clic / Entrée / Espace pour ouvrir le sélecteur du système ; contraintes rappelées dans la zone, refus immédiat des fichiers non acceptés, liste des fichiers retenus avec un bouton pour les retirer. La valeur est `File[]`. À utiliser pour joindre plusieurs fichiers ou importer des données (CSV). Pour une pièce jointe dans un formulaire compact : `FileField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IFileDropzoneFieldProps`](#ifiledropzonefieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { FileDropzoneField } from "@etiennea20/adr-react/form";

<FileDropzoneField
  name="covers"
  label="Couvertures"
  accept="image/*"
  maxSize={2_000_000}
  maxFiles={10}
/>;
```

### `IFileDropzoneFieldProps`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `form-file`                                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                                     |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/form-file/file-dropzone-field/file-dropzone-field.tsx`      |
| Tests          | `src/form-file/file-dropzone-field/file-dropzone-field.test.tsx` |

**Signature**

```ts
interface IFileDropzoneFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  accept?: string | undefined;
  maxSize?: number | undefined;
  maxFiles?: number | undefined;
  prompt?: string | undefined;
}
```

**Description** : props de `FileDropzoneField`.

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
import type { IFileDropzoneFieldProps } from "@etiennea20/adr-react/form";

const props: IFileDropzoneFieldProps<IImportForm> = {
  name: "files",
  label: "Fichiers",
  maxFiles: 5,
};
```

### `FileField`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `form-file`                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                   |
| Statut         | stable                                         |
| Depuis         | 0.3.0                                          |
| Source         | `src/form-file/file-field/file-field.tsx`      |
| Tests          | `src/form-file/file-field/file-field.test.tsx` |

**Signature**

```ts
function FileField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IFileFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de fichier : bouton qui ouvre le sélecteur du système, liste des fichiers choisis (nom, taille, bouton pour retirer) et refus immédiat d'un fichier d'un type non accepté ou trop lourd, avec un message sous le champ. La valeur est `File | null`, ou `File[]` en multiple. À utiliser dans un formulaire compact (pièce jointe, justificatif). Pour une zone de dépôt visible : `FileDropzoneField` ; pour une image avec aperçu : `ImageField`. L'envoi se fait à la soumission (`FormData`).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IFileFieldProps`](#ifilefieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { FileField } from "@etiennea20/adr-react/form";

<FileField
  name="proof"
  label="Justificatif de domicile"
  accept=".pdf,image/*"
  maxSize={5 * 1024 * 1024}
/>;
```

### `IFileFieldProps`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `form-file`                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                   |
| Statut         | stable                                         |
| Depuis         | 0.3.0                                          |
| Source         | `src/form-file/file-field/file-field.tsx`      |
| Tests          | `src/form-file/file-field/file-field.test.tsx` |

**Signature**

```ts
interface IFileFieldProps<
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

**Description** : props de `FileField`.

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
import type { IFileFieldProps } from "@etiennea20/adr-react/form";

const props: IFileFieldProps<ILoanForm> = { name: "proof", label: "Justificatif", accept: ".pdf" };
```

### `ImageField`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `form-file`                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                     |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/form-file/image-field/image-field.tsx`      |
| Tests          | `src/form-file/image-field/image-field.test.tsx` |

**Signature**

```ts
function ImageField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IImageFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ d'image avec aperçu : choix d'un fichier image (type et taille vérifiés), aperçu immédiat, boutons pour remplacer ou retirer l'image ; l'image déjà enregistrée (`currentUrl`) est affichée tant qu'aucun fichier n'est choisi. La valeur est `File | null`. À utiliser pour une image unique (couverture, photo de profil, logo).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IImageFieldProps`](#iimagefieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { ImageField } from "@etiennea20/adr-react/form";

<ImageField
  name="cover"
  label="Couverture"
  alt="Couverture du livre"
  currentUrl={book.coverUrl}
  maxSize={2_000_000}
/>;
```

### `IImageFieldProps`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `form-file`                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                     |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/form-file/image-field/image-field.tsx`      |
| Tests          | `src/form-file/image-field/image-field.test.tsx` |

**Signature**

```ts
interface IImageFieldProps<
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

**Description** : props de `ImageField`.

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
import type { IImageFieldProps } from "@etiennea20/adr-react/form";

const props: IImageFieldProps<IBookForm> = {
  name: "cover",
  label: "Couverture",
  alt: "Couverture du livre",
};
```

## form-text

Point d'entrée `@etiennea20/adr-react/form` : champs de saisie de texte et de nombres reliés à react-hook-form. Tous acceptent les props communes de [`IFieldBaseProps`](#ifieldbaseprops) ; la règle de validation vient du schéma (`standardSchemaResolver`), le champ gère la saisie et la présentation.

### `ColorField`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `form-text`                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                     |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/form-text/color-field/color-field.tsx`      |
| Tests          | `src/form-text/color-field/color-field.test.tsx` |

**Signature**

```ts
function ColorField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IColorFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de couleur hexadécimale (`#rrggbb`) : saisie au clavier, ou choix avec le sélecteur natif du navigateur placé au début du champ (qui sert aussi d'aperçu). La saisie est normalisée à la sortie du champ (« E8735A » devient « #e8735a »). À utiliser pour une couleur d'étiquette ou de catégorie ; la validation reste celle du schéma (`isHexColor` d'adr-misc).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IColorFieldProps`](#icolorfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { ColorField } from "@etiennea20/adr-react/form";

<ColorField name="color" label="Couleur de la catégorie" />;
```

### `IColorFieldProps`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `form-text`                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                     |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/form-text/color-field/color-field.tsx`      |
| Tests          | `src/form-text/color-field/color-field.test.tsx` |

**Signature**

```ts
interface IColorFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  pickerLabel?: string | undefined;
}
```

**Description** : props de `ColorField`.

**Paramètres** (props)

- `pickerLabel` (optionnel) : nom accessible du sélecteur de couleur natif. Par défaut : « Choisir la couleur ».
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IColorFieldProps } from "@etiennea20/adr-react/form";

const props: IColorFieldProps<ICategoryForm> = { name: "color", label: "Couleur" };
```

### `CurrencyField`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `form-text`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                           |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/form-text/currency-field/currency-field.tsx`      |
| Tests          | `src/form-text/currency-field/currency-field.test.tsx` |

**Signature**

```ts
function CurrencyField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: ICurrencyFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de montant : `NumberField` avec le symbole de la monnaie, deux décimales et un minimum de 0 par défaut. La valeur du formulaire est un `number` en unités (12,5 pour 12,50 €). À utiliser pour un prix, une caution, un plafond.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`ICurrencyFieldProps`](#icurrencyfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { CurrencyField } from "@etiennea20/adr-react/form";

<CurrencyField name="deposit" label="Caution" helperText="Rendue au retour du livre" />;
```

### `ICurrencyFieldProps`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `form-text`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                           |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/form-text/currency-field/currency-field.tsx`      |
| Tests          | `src/form-text/currency-field/currency-field.test.tsx` |

**Signature**

```ts
interface ICurrencyFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends Omit<INumberFieldProps<TValues, TName>, "unit" | "decimals"> {
  symbol?: string | undefined;
  decimals?: number | undefined;
}
```

**Description** : props de `CurrencyField`.

**Paramètres** (props)

- `symbol` (optionnel) : symbole de la monnaie, affiché à la fin du champ. Par défaut : « € ».
- `decimals` (optionnel) : nombre de décimales (arrondi à la sortie du champ). Par défaut 2.
- et les props de [`INumberFieldProps`](#inumberfieldprops) (sauf celles redéfinies ou retirées ici).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ICurrencyFieldProps } from "@etiennea20/adr-react/form";

const props: ICurrencyFieldProps<ILoanForm> = { name: "deposit", label: "Caution" };
```

### `EmailField`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `form-text`                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                     |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/form-text/email-field/email-field.tsx`      |
| Tests          | `src/form-text/email-field/email-field.test.tsx` |

**Signature**

```ts
function EmailField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IEmailFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ d'adresse e-mail : clavier adapté sur mobile, saisie automatique, sans correction orthographique, espaces retirés en début et fin à la sortie du champ. À utiliser pour toute adresse e-mail ; la validation reste celle du schéma (`z.email()`, ou `isEmail` d'adr-misc).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IEmailFieldProps`](#iemailfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { EmailField } from "@etiennea20/adr-react/form";

<EmailField name="email" label="Adresse e-mail" required />;
```

### `IEmailFieldProps`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `form-text`                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                     |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/form-text/email-field/email-field.tsx`      |
| Tests          | `src/form-text/email-field/email-field.test.tsx` |

**Signature**

```ts
interface IEmailFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  autoComplete?: string | undefined;
}
```

**Description** : props de `EmailField`.

**Paramètres** (props)

- `autoComplete` (optionnel) : indice de saisie automatique. Par défaut : `email` (`username` pour un identifiant).
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IEmailFieldProps } from "@etiennea20/adr-react/form";

const props: IEmailFieldProps<IMemberForm> = { name: "email", label: "Adresse e-mail" };
```

### `FormattedTextField`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `form-text`                                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                                       |
| Statut         | stable                                                             |
| Depuis         | 0.3.0                                                              |
| Source         | `src/form-text/formatted-text-field/formatted-text-field.tsx`      |
| Tests          | `src/form-text/formatted-text-field/formatted-text-field.test.tsx` |

**Signature**

```ts
function FormattedTextField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IFormattedTextFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ dont la valeur enregistrée diffère du texte affiché : la saisie est libre (pas de saut du curseur), la valeur est extraite à chaque frappe par `parse`, et le texte est remis en forme par `format` à la sortie du champ. À utiliser pour un identifiant à présentation fixe (ISBN, numéro de dossier, plaque) ; `SiretField`, `IbanField` et `PostalCodeField` en sont des exemples prêts à l'emploi.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IFormattedTextFieldProps`](#iformattedtextfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { FormattedTextField } from "@etiennea20/adr-react/form";

<FormattedTextField
  name="reference"
  label="Référence"
  parse={(text) => text.replace(/\W/g, "").toUpperCase()}
  format={(value) => value.replace(/(.{4})(?=.)/g, "$1-")}
/>;
```

### `IFormattedTextFieldProps`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `form-text`                                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                                       |
| Statut         | stable                                                             |
| Depuis         | 0.3.0                                                              |
| Source         | `src/form-text/formatted-text-field/formatted-text-field.tsx`      |
| Tests          | `src/form-text/formatted-text-field/formatted-text-field.test.tsx` |

**Signature**

```ts
interface IFormattedTextFieldProps<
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

**Description** : props de `FormattedTextField`.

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
import type { IFormattedTextFieldProps } from "@etiennea20/adr-react/form";

const props: IFormattedTextFieldProps<IForm> = {
  name: "isbn",
  label: "ISBN",
  parse: (text) => text.replace(/[^\dX]/gi, ""),
  format: (value) => value,
};
```

### `IbanField`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `form-text`                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                   |
| Statut         | stable                                         |
| Depuis         | 0.3.0                                          |
| Source         | `src/form-text/iban-field/iban-field.tsx`      |
| Tests          | `src/form-text/iban-field/iban-field.test.tsx` |

**Signature**

```ts
function IbanField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IIbanFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ d'IBAN : valeur enregistrée compacte en majuscules, présentation par groupes de quatre caractères à la sortie du champ (`formatIban` d'adr-misc). À utiliser pour des coordonnées bancaires ; la validation (clé de contrôle) reste celle du schéma : `z.string().refine(isIban, "IBAN invalide")` avec `isIban` d'adr-misc.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IIbanFieldProps`](#iibanfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { IbanField } from "@etiennea20/adr-react/form";

<IbanField name="iban" label="IBAN" required />;
```

### `IIbanFieldProps`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `form-text`                                    |
| Point d'entrée | `@etiennea20/adr-react/form`                   |
| Statut         | stable                                         |
| Depuis         | 0.3.0                                          |
| Source         | `src/form-text/iban-field/iban-field.tsx`      |
| Tests          | `src/form-text/iban-field/iban-field.test.tsx` |

**Signature**

```ts
type IIbanFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;
```

**Description** : props de `IbanField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IIbanFieldProps } from "@etiennea20/adr-react/form";

const props: IIbanFieldProps<IPaymentForm> = { name: "iban", label: "IBAN" };
```

### `NumberField`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `form-text`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                       |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/form-text/number-field/number-field.tsx`      |
| Tests          | `src/form-text/number-field/number-field.test.tsx` |

**Signature**

```ts
function NumberField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: INumberFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ numérique dont la valeur de formulaire est un `number` (ou `null` si vide) : saisie à la française (virgule ou point, espaces ignorés), clavier décimal sur mobile, bornes et arrondi appliqués à la sortie du champ, unité affichée. À utiliser pour une quantité, une mesure ou un montant (voir aussi `CurrencyField`, `PercentField`). Le champ n'utilise pas `type="number"` : il accepte la virgule et ne change pas la valeur à la molette de la souris.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`INumberFieldProps`](#inumberfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { NumberField } from "@etiennea20/adr-react/form";

<NumberField name="weight" label="Poids" unit="kg" min={0} decimals={2} />;
```

### `INumberFieldProps`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `form-text`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                       |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/form-text/number-field/number-field.tsx`      |
| Tests          | `src/form-text/number-field/number-field.test.tsx` |

**Signature**

```ts
interface INumberFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  min?: number | undefined;
  max?: number | undefined;
  decimals?: number | undefined;
  unit?: ReactNode;
}
```

**Description** : props de `NumberField`.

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
import type { INumberFieldProps } from "@etiennea20/adr-react/form";

const props: INumberFieldProps<IBookForm> = {
  name: "pageCount",
  label: "Pages",
  min: 1,
  decimals: 0,
};
```

### `OtpField`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `form-text`                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                 |
| Statut         | stable                                       |
| Depuis         | 0.3.0                                        |
| Source         | `src/form-text/otp-field/otp-field.tsx`      |
| Tests          | `src/form-text/otp-field/otp-field.test.tsx` |

**Signature**

```ts
function OtpField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IOtpFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de code à usage unique (validation par SMS ou e-mail) : une case par caractère, passage automatique à la case suivante, retour arrière vers la précédente, et collage du code entier depuis n'importe quelle case. La valeur du formulaire est le code complet (texte). À utiliser pour un code de vérification court. Chaque case a un nom accessible (« Caractère 2 sur 6 ») et la première accepte la saisie automatique `one-time-code`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IOtpFieldProps`](#iotpfieldprops).

**Retour** : le groupe de cases.

**Erreurs** : aucune.

**Exemple**

```tsx
import { OtpField } from "@etiennea20/adr-react/form";

<OtpField name="code" label="Code reçu par SMS" length={6} required />;
```

### `IOtpFieldProps`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `form-text`                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                 |
| Statut         | stable                                       |
| Depuis         | 0.3.0                                        |
| Source         | `src/form-text/otp-field/otp-field.tsx`      |
| Tests          | `src/form-text/otp-field/otp-field.test.tsx` |

**Signature**

```ts
interface IOtpFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  length?: number | undefined;
  numeric?: boolean | undefined;
}
```

**Description** : props de `OtpField`.

**Paramètres** (props)

- `length` (optionnel) : nombre de caractères du code. Par défaut 6.
- `numeric` (optionnel) : N'accepte que des chiffres (clavier numérique). Par défaut `true`.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IOtpFieldProps } from "@etiennea20/adr-react/form";

const props: IOtpFieldProps<IVerifyForm> = { name: "code", label: "Code reçu par SMS", length: 6 };
```

### `PasswordField`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `form-text`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                           |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/form-text/password-field/password-field.tsx`      |
| Tests          | `src/form-text/password-field/password-field.test.tsx` |

**Signature**

```ts
function PasswordField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IPasswordFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de mot de passe avec un bouton pour afficher ou masquer la saisie (état annoncé par `aria-pressed`) et, en option, une jauge de robustesse. À utiliser pour la connexion (`autoComplete="current-password"`) et la création d'un mot de passe (`autoComplete="new-password"`, `showStrength`). La règle d'acceptation reste celle du schéma (`isStrongPassword` d'adr-misc).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IPasswordFieldProps`](#ipasswordfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { PasswordField } from "@etiennea20/adr-react/form";

<PasswordField name="password" label="Mot de passe" autoComplete="new-password" showStrength />;
```

### `IPasswordFieldProps`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `form-text`                                            |
| Point d'entrée | `@etiennea20/adr-react/form`                           |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/form-text/password-field/password-field.tsx`      |
| Tests          | `src/form-text/password-field/password-field.test.tsx` |

**Signature**

```ts
interface IPasswordFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  autoComplete?: "new-password" | "current-password" | undefined;
  showStrength?: boolean | IPasswordRules | undefined;
}
```

**Description** : props de `PasswordField`.

**Paramètres** (props)

- `autoComplete` (optionnel) : indice de saisie automatique : `new-password` (création, le gestionnaire de mots de passe en propose un) ou `current-password` (connexion). Par défaut : `current-password`.
- `showStrength` (optionnel) : affiche une jauge de robustesse (`getPasswordStrength` d'adr-misc) : `true` pour les règles par défaut, ou les règles à appliquer. Par défaut `false`.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IPasswordFieldProps } from "@etiennea20/adr-react/form";

const props: IPasswordFieldProps<ISignUpForm> = {
  name: "password",
  label: "Mot de passe",
  showStrength: true,
};
```

### `PercentField`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-text`                                          |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-text/percent-field/percent-field.tsx`      |
| Tests          | `src/form-text/percent-field/percent-field.test.tsx` |

**Signature**

```ts
function PercentField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IPercentFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de pourcentage : `NumberField` avec l'unité « % », borné entre 0 et 100 par défaut. La valeur du formulaire est le pourcentage lui-même (12,5 pour 12,5 %), pas une fraction. À utiliser pour un taux, une remise, une part.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IPercentFieldProps`](#ipercentfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { PercentField } from "@etiennea20/adr-react/form";

<PercentField name="rate" label="Remise" decimals={1} />;
```

### `IPercentFieldProps`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `form-text`                                          |
| Point d'entrée | `@etiennea20/adr-react/form`                         |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/form-text/percent-field/percent-field.tsx`      |
| Tests          | `src/form-text/percent-field/percent-field.test.tsx` |

**Signature**

```ts
type IPercentFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = Omit<INumberFieldProps<TValues, TName>, "unit">;
```

**Description** : props de `PercentField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IPercentFieldProps } from "@etiennea20/adr-react/form";

const props: IPercentFieldProps<IDiscountForm> = { name: "rate", label: "Remise" };
```

### `PhoneField`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `form-text`                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                     |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/form-text/phone-field/phone-field.tsx`      |
| Tests          | `src/form-text/phone-field/phone-field.test.tsx` |

**Signature**

```ts
function PhoneField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IPhoneFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de numéro de téléphone : clavier numérique sur mobile, saisie automatique, et mise en forme française par paires à la sortie du champ (`formatPhoneNumber` d'adr-misc). À utiliser pour un numéro de téléphone ; la validation reste celle du schéma (par exemple `z.string().refine(isPhoneNumberFr)`).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IPhoneFieldProps`](#iphonefieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { PhoneField } from "@etiennea20/adr-react/form";

<PhoneField name="phone" label="Téléphone" helperText="Portable ou fixe" />;
```

### `IPhoneFieldProps`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `form-text`                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                     |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/form-text/phone-field/phone-field.tsx`      |
| Tests          | `src/form-text/phone-field/phone-field.test.tsx` |

**Signature**

```ts
interface IPhoneFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  formatOnBlur?: boolean | undefined;
}
```

**Description** : props de `PhoneField`.

**Paramètres** (props)

- `formatOnBlur` (optionnel) : met en forme un numéro français à la sortie du champ (« 06 12 34 56 78 », « +33 6 12 34 56 78 ») ; un autre numéro est laissé tel quel. Par défaut `true`.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IPhoneFieldProps } from "@etiennea20/adr-react/form";

const props: IPhoneFieldProps<IMemberForm> = { name: "phone", label: "Téléphone" };
```

### `PostalCodeField`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-text`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-text/postal-code-field/postal-code-field.tsx`      |
| Tests          | `src/form-text/postal-code-field/postal-code-field.test.tsx` |

**Signature**

```ts
function PostalCodeField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IPostalCodeFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de code postal français : clavier numérique, saisie automatique `postal-code`, cinq chiffres au plus (les espaces et lettres tapés sont ignorés). À utiliser dans une adresse en France ; la validation reste celle du schéma (`isPostalCodeFr` d'adr-misc).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IPostalCodeFieldProps`](#ipostalcodefieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { PostalCodeField } from "@etiennea20/adr-react/form";

<PostalCodeField name="postalCode" label="Code postal" required />;
```

### `IPostalCodeFieldProps`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `form-text`                                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                                 |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/form-text/postal-code-field/postal-code-field.tsx`      |
| Tests          | `src/form-text/postal-code-field/postal-code-field.test.tsx` |

**Signature**

```ts
type IPostalCodeFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;
```

**Description** : props de `PostalCodeField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IPostalCodeFieldProps } from "@etiennea20/adr-react/form";

const props: IPostalCodeFieldProps<IAddressForm> = { name: "postalCode", label: "Code postal" };
```

### `SearchField`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `form-text`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                       |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/form-text/search-field/search-field.tsx`      |
| Tests          | `src/form-text/search-field/search-field.test.tsx` |

**Signature**

```ts
function SearchField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: ISearchFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de recherche : loupe décorative, bouton pour vider le champ, et `onSearch` appelé une fois la frappe terminée (anti-rebond), pour ne pas lancer une requête par caractère. À utiliser pour la recherche globale d'une liste (paramètre `q` du contrat de liste), dans un formulaire de filtres.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`ISearchFieldProps`](#isearchfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { SearchField } from "@etiennea20/adr-react/form";

<SearchField name="q" label="Rechercher un livre" onSearch={(q) => navigate({ search: { q } })} />;
```

### `ISearchFieldProps`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `form-text`                                        |
| Point d'entrée | `@etiennea20/adr-react/form`                       |
| Statut         | stable                                             |
| Depuis         | 0.3.0                                              |
| Source         | `src/form-text/search-field/search-field.tsx`      |
| Tests          | `src/form-text/search-field/search-field.test.tsx` |

**Signature**

```ts
interface ISearchFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  onSearch?: ((value: string) => void) | undefined;
  debounceMs?: number | undefined;
  clearLabel?: string | undefined;
}
```

**Description** : props de `SearchField`.

**Paramètres** (props)

- `onSearch` (optionnel) : appelé avec le texte recherché, une fois la frappe terminée (voir `debounceMs`).
- `debounceMs` (optionnel) : délai sans frappe avant d'appeler `onSearch`, en millisecondes. Par défaut 300.
- `clearLabel` (optionnel) : nom accessible du bouton qui vide le champ. Par défaut : « Effacer la recherche ».
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ISearchFieldProps } from "@etiennea20/adr-react/form";

const props: ISearchFieldProps<IFilters> = { name: "q", label: "Rechercher", onSearch: setQuery };
```

### `SiretField`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `form-text`                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                     |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/form-text/siret-field/siret-field.tsx`      |
| Tests          | `src/form-text/siret-field/siret-field.test.tsx` |

**Signature**

```ts
function SiretField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: ISiretFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de numéro SIRET : clavier numérique, valeur enregistrée sans espaces (14 chiffres au plus), présentation « 732 829 320 00074 » à la sortie du champ. À utiliser pour identifier un établissement ; la validation (clé de Luhn) reste celle du schéma : `z.string().refine(isSiret, "SIRET invalide")` avec `isSiret` d'adr-misc.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`ISiretFieldProps`](#isiretfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { SiretField } from "@etiennea20/adr-react/form";

<SiretField name="siret" label="SIRET" required />;
```

### `ISiretFieldProps`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `form-text`                                      |
| Point d'entrée | `@etiennea20/adr-react/form`                     |
| Statut         | stable                                           |
| Depuis         | 0.3.0                                            |
| Source         | `src/form-text/siret-field/siret-field.tsx`      |
| Tests          | `src/form-text/siret-field/siret-field.test.tsx` |

**Signature**

```ts
type ISiretFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;
```

**Description** : props de `SiretField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { ISiretFieldProps } from "@etiennea20/adr-react/form";

const props: ISiretFieldProps<IPublisherForm> = { name: "siret", label: "SIRET" };
```

### `TextAreaField`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-text`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-text/text-area-field/text-area-field.tsx`      |
| Tests          | `src/form-text/text-area-field/text-area-field.test.tsx` |

**Signature**

```ts
function TextAreaField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: ITextAreaFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : zone de texte sur plusieurs lignes, qui grandit avec son contenu, reliée à react-hook-form, avec un compteur de caractères quand une longueur maximale est fixée. À utiliser pour un texte long (résumé, commentaire, motif). Pour une ligne : `TextInputField`.

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`ITextAreaFieldProps`](#itextareafieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { TextAreaField } from "@etiennea20/adr-react/form";

<TextAreaField name="summary" label="Résumé" maxLength={2000} minRows={4} maxRows={12} />;
```

### `ITextAreaFieldProps`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `form-text`                                              |
| Point d'entrée | `@etiennea20/adr-react/form`                             |
| Statut         | stable                                                   |
| Depuis         | 0.3.0                                                    |
| Source         | `src/form-text/text-area-field/text-area-field.tsx`      |
| Tests          | `src/form-text/text-area-field/text-area-field.test.tsx` |

**Signature**

```ts
interface ITextAreaFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  minRows?: number | undefined;
  maxRows?: number | undefined;
  maxLength?: number | undefined;
  showCounter?: boolean | undefined;
}
```

**Description** : props de `TextAreaField`.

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
import type { ITextAreaFieldProps } from "@etiennea20/adr-react/form";

const props: ITextAreaFieldProps<IBookForm> = { name: "summary", label: "Résumé", minRows: 4 };
```

### `TextInputField`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `form-text`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                               |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/form-text/text-input-field/text-input-field.tsx`      |
| Tests          | `src/form-text/text-input-field/text-input-field.test.tsx` |

**Signature**

```ts
function TextInputField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: ITextInputFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ de texte sur une ligne relié à react-hook-form : libellé, texte d'aide remplacé par l'erreur (du schéma ou du serveur), obligatoire, lecture seule, compteur de caractères. À utiliser pour toute saisie libre courte (titre, nom, référence). Pour un texte long : `TextAreaField` ; pour un format précis : `EmailField`, `PhoneField`, `FormattedTextField`….

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`ITextInputFieldProps`](#itextinputfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { TextInputField } from "@etiennea20/adr-react/form";

<TextInputField name="title" label="Titre" required maxLength={200} showCounter />;
```

### `ITextInputFieldProps`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `form-text`                                                |
| Point d'entrée | `@etiennea20/adr-react/form`                               |
| Statut         | stable                                                     |
| Depuis         | 0.3.0                                                      |
| Source         | `src/form-text/text-input-field/text-input-field.tsx`      |
| Tests          | `src/form-text/text-input-field/text-input-field.test.tsx` |

**Signature**

```ts
interface ITextInputFieldProps<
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

**Description** : props de `TextInputField`.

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
import type { ITextInputFieldProps } from "@etiennea20/adr-react/form";

const props: ITextInputFieldProps<IBookForm> = { name: "title", label: "Titre", maxLength: 200 };
```

### `UrlField`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `form-text`                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                 |
| Statut         | stable                                       |
| Depuis         | 0.3.0                                        |
| Source         | `src/form-text/url-field/url-field.tsx`      |
| Tests          | `src/form-text/url-field/url-field.test.tsx` |

**Signature**

```ts
function UrlField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IUrlFieldProps<TValues, TName>,
): ReactElement;
```

**Description** : champ d'adresse web : clavier adapté sur mobile, sans correction orthographique, et `https://` ajouté si l'utilisateur l'omet (« exemple.fr » devient « https://exemple.fr »). À utiliser pour un site ou un lien ; la validation reste celle du schéma (`z.url()`, ou `isUrl` d'adr-misc).

**Paramètres**

- `TValues` (générique) : valeurs du formulaire.
- `TName` (générique) : chemin du champ.
- `props` : voir [`IUrlFieldProps`](#iurlfieldprops).

**Retour** : le champ.

**Erreurs** : aucune.

**Exemple**

```tsx
import { UrlField } from "@etiennea20/adr-react/form";

<UrlField name="website" label="Site web" placeholder="https://exemple.fr" />;
```

### `IUrlFieldProps`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `form-text`                                  |
| Point d'entrée | `@etiennea20/adr-react/form`                 |
| Statut         | stable                                       |
| Depuis         | 0.3.0                                        |
| Source         | `src/form-text/url-field/url-field.tsx`      |
| Tests          | `src/form-text/url-field/url-field.test.tsx` |

**Signature**

```ts
interface IUrlFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  addProtocol?: boolean | undefined;
}
```

**Description** : props de `UrlField`.

**Paramètres** (props)

- `addProtocol` (optionnel) : ajoute `https://` à la sortie du champ quand la saisie n'a pas de protocole. Par défaut `true`.
- et les props communes à tous les champs : voir [`IFieldBaseProps`](#ifieldbaseprops).

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```tsx
import type { IUrlFieldProps } from "@etiennea20/adr-react/form";

const props: IUrlFieldProps<IPublisherForm> = { name: "website", label: "Site web" };
```

## ui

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
} as const;
type EAdrAccent = (typeof EAdrAccent)[keyof typeof EAdrAccent];
```

**Description** : palettes d'accent des conventions d'UI adr (skill `adr-ui-design`) : corail par défaut, puis une couleur par section (bleu pour adr-react, rouge pour adr-nest, vert pour adr-misc). À passer à `createAdrTheme` ou `AdrThemeProvider` : l'accent devient la couleur `primary` du thème MUI (boutons principaux, champ actif, liens, focus). Un seul accent par écran.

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

**Description** : crée le thème MUI des conventions d'UI adr (skill `adr-ui-design`) : neutres chauds, un accent, mode clair et sombre, typographie système, aucune ombre ni ripple, cibles de 44 px, focus visible et liens soulignés. Le thème utilise les variables CSS de MUI et contient les deux modes. Le mode actif est celui de l'attribut `data-theme` de `<html>` (`"light"` par défaut, `"dark"`), posé par l'application avant le rendu comme le prévoient les conventions : le thème du système n'est jamais suivi. À fournir à `AdrThemeProvider` (recommandé) ou au `ThemeProvider` de MUI.

**Paramètres**

- `options` : accent et surcharges MUI facultatives.

**Retour** : le thème MUI.

**Erreurs** : aucune.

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
  overrides?: ThemeOptions | undefined;
}
```

**Description** : options de `createAdrTheme`.

**Paramètres** (membres)

- `accent` (optionnel) : palette d'accent (couleur `primary`). Par défaut : corail.
- `overrides` (optionnel) : options MUI fusionnées après celles du thème adr (typographie, composants, points de rupture…), pour adapter le thème à une application sans le réécrire.

**Retour** : sans objet (type).

**Erreurs** : aucune.

**Exemple**

```ts
import { EAdrAccent } from "@etiennea20/adr-react/mui";
import type { IAdrThemeOptions } from "@etiennea20/adr-react/mui";

const options: IAdrThemeOptions = { accent: EAdrAccent.NEST };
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

**Erreurs**

- {.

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
