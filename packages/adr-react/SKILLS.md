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
  - `@etiennea20/adr-react/routing` : utilitaires de routing (`@tanstack/react-router`).
- Les erreurs d'API suivent le format de `@etiennea20/adr-misc/contract` (RFC 9457) : la couche
  fetch rejette des `ApiRequestError`, les formulaires posent `errors[].path` sur les champs,
  `ApiErrorAlert` affiche le reste avec le `requestId` copiable.
- Le mode clair ou sombre suit l'attribut `data-theme` de `<html>`, posé par l'application.
- Tous les modules sont marqués `"use client"` (compatibles React Server Components).

## Table des matières

- `content-display` (`@etiennea20/adr-react/mui`) : affichage de contenu
  - [`ApiErrorAlert`](#apierroralert)
  - [`IApiErrorAlertProps`](#iapierroralertprops)
  - [`CopyableText`](#copyabletext)
  - [`ICopyableTextProps`](#icopyabletextprops)
- `form-core` (`@etiennea20/adr-react/form`) : formulaire, soumission, erreurs, boutons, sections
  - [`applyApiErrorToForm`](#applyapierrortoform)
  - [`IApplyApiErrorOptions`](#iapplyapierroroptions)
  - [`SERVER_ERROR_KEY`](#server_error_key)
  - [`FieldArray`](#fieldarray)
  - [`IFieldArrayItem`](#ifieldarrayitem)
  - [`IFieldArrayProps`](#ifieldarrayprops)
  - [`Form`](#form)
  - [`IFormProps`](#iformprops)
  - [`FormActions`](#formactions)
  - [`IFormActionsProps`](#iformactionsprops)
  - [`FormErrorSummary`](#formerrorsummary)
  - [`IFormErrorSummaryProps`](#iformerrorsummaryprops)
  - [`FormSection`](#formsection)
  - [`IFormSectionProps`](#iformsectionprops)
  - [`ResetButton`](#resetbutton)
  - [`IResetButtonProps`](#iresetbuttonprops)
  - [`standardSchemaResolver`](#standardschemaresolver)
  - [`IStandardSchemaIssue`](#istandardschemaissue)
  - [`IStandardSchema`](#istandardschema)
  - [`SubmitButton`](#submitbutton)
  - [`ISubmitButtonProps`](#isubmitbuttonprops)
  - [`useFormField`](#useformfield)
  - [`IFieldBaseProps`](#ifieldbaseprops)
  - [`IFormFieldState`](#iformfieldstate)
  - [`useUnsavedChangesWarning`](#useunsavedchangeswarning)
- `form-text` (`@etiennea20/adr-react/form`) : champs de texte et de nombres
  - [`ColorField`](#colorfield)
  - [`IColorFieldProps`](#icolorfieldprops)
  - [`CurrencyField`](#currencyfield)
  - [`ICurrencyFieldProps`](#icurrencyfieldprops)
  - [`EmailField`](#emailfield)
  - [`IEmailFieldProps`](#iemailfieldprops)
  - [`FormattedTextField`](#formattedtextfield)
  - [`IFormattedTextFieldProps`](#iformattedtextfieldprops)
  - [`IbanField`](#ibanfield)
  - [`IIbanFieldProps`](#iibanfieldprops)
  - [`NumberField`](#numberfield)
  - [`INumberFieldProps`](#inumberfieldprops)
  - [`OtpField`](#otpfield)
  - [`IOtpFieldProps`](#iotpfieldprops)
  - [`PasswordField`](#passwordfield)
  - [`IPasswordFieldProps`](#ipasswordfieldprops)
  - [`PercentField`](#percentfield)
  - [`IPercentFieldProps`](#ipercentfieldprops)
  - [`PhoneField`](#phonefield)
  - [`IPhoneFieldProps`](#iphonefieldprops)
  - [`PostalCodeField`](#postalcodefield)
  - [`IPostalCodeFieldProps`](#ipostalcodefieldprops)
  - [`SearchField`](#searchfield)
  - [`ISearchFieldProps`](#isearchfieldprops)
  - [`SiretField`](#siretfield)
  - [`ISiretFieldProps`](#isiretfieldprops)
  - [`TextAreaField`](#textareafield)
  - [`ITextAreaFieldProps`](#itextareafieldprops)
  - [`TextInputField`](#textinputfield)
  - [`ITextInputFieldProps`](#itextinputfieldprops)
  - [`UrlField`](#urlfield)
  - [`IUrlFieldProps`](#iurlfieldprops)
- [ui](#ui) : interface générique
  - [`VisuallyHidden`](#visuallyhidden)
  - [`IVisuallyHiddenProps`](#ivisuallyhiddenprops)
- `theme` (`@etiennea20/adr-react/mui`) : thème MUI des conventions d'UI
  - [`AdrThemeProvider`](#adrthemeprovider)
  - [`IAdrThemeProviderProps`](#iadrthemeproviderprops)
  - [`createAdrTheme`](#createadrtheme)
  - [`IAdrThemeOptions`](#iadrthemeoptions)
  - [`EAdrAccent`](#eadraccent)
- `crud` : utilitaires de modèle CRUD (aucun élément pour l'instant)
- `filters` : méthodes de filtre (aucun élément pour l'instant)
- `fetch` (`@etiennea20/adr-react/fetch`) : erreurs d'API pour Axios et TanStack Query
  - [`installApiErrorInterceptor`](#installapierrorinterceptor)
  - [`toApiRequestError`](#toapirequesterror)
  - [`createApiQueryClient`](#createapiqueryclient)
  - [`shouldRetryApiError`](#shouldretryapierror)
  - [`ApiQueryError`](#apiqueryerror)
- `routing` (`@etiennea20/adr-react/routing`) : utilitaires de routing TanStack Router (aucun
  élément pour l'instant)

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
