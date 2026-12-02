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
- `form-core` (`@etiennea20/adr-react/form`) : formulaire, soumission et erreurs
  - [`applyApiErrorToForm`](#applyapierrortoform)
  - [`IApplyApiErrorOptions`](#iapplyapierroroptions)
  - [`SERVER_ERROR_KEY`](#server_error_key)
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
