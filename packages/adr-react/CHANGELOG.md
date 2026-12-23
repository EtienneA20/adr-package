# @etiennea20/adr-react

## 0.9.0

### Minor Changes

- [#75](https://github.com/EtienneA20/adr-package/pull/75) [`f4a5b07`](https://github.com/EtienneA20/adr-package/commit/f4a5b070fbaf18dce51bb61a2a162c588ebcf5b2) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Snackbar des requêtes HTTP, palette de projet, et skill `adr-ui-design` sans couleur.

  - Nouveau sous-chemin `@etiennea20/adr-react/http-snackbar` : `HttpSnackbarProvider` affiche le message
    du back après chaque écriture `useHttpPost`, `useHttpPut`, `useHttpPatch`, `useHttpDelete`,
    `useHttpCrud` et `useHttpCrudMutations` (vert 4 s, rouge 6 s). `snackbar: false` la coupe pour un
    hook ; `useSnackbar` affiche un message à la demande.
  - `createAdrTheme({ palette })` : les couleurs du projet remplacent celles d'adr, nuances comprises.
  - Skill `adr-ui-design` : il ne définit plus aucune couleur. Nouvelles règles : rayons imbriqués,
    pulsation de réussite, agrandissement, fondu d'icônes, fin de défilement élastique, balayage,
    arrière-plan flouté des dialogues, taille des cibles, nombre de choix, temps de réponse.
  - `RHFSubmitButton` confirme un envoi réussi par une coche et une pulsation (`confirmSuccess`,
    `successLabel`). `DataTable` dévoile ses lignes au premier affichage et a une fin de défilement
    élastique. Les icônes de `ColorModeToggle`, `CopyableText` et `RHFPasswordField` se croisent en
    fondu. Les `Dialog` du thème floutent la page.

## 0.8.0

### Minor Changes

- [#69](https://github.com/EtienneA20/adr-package/pull/69) [`fde8319`](https://github.com/EtienneA20/adr-package/commit/fde83197d87044426acb94b70876760d9316c8e3) Thanks [@EtienneA20](https://github.com/EtienneA20)! - `NumberField` : nouvelle prop `step`. Les flèches haut et bas changent la valeur d'un pas (Maj :
  dix pas), validée comme une saisie ; le champ devient alors un `spinbutton` qui expose sa valeur
  et ses bornes.

  `SliderField` n'affiche plus de bulle de valeur au-dessus du curseur : elle masquait le libellé,
  qui donne déjà la valeur.

## 0.7.0

### Minor Changes

- [#65](https://github.com/EtienneA20/adr-package/pull/65) [`75481a1`](https://github.com/EtienneA20/adr-package/commit/75481a12070de75a64bf518043175277e8b06ef6) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Nouveaux éléments génériques :

  - catégorie `input` (`/mui`) : `NumberField`, `TextCommitField` et `SliderField`, champs
    contrôlés hors formulaire qui ne valident qu'à la sortie du champ, sur Entrée ou au
    relâchement du curseur (Échap rétablit) ;
  - `TooltipIconButton` (`actions`) : bouton icône avec infobulle, nom accessible et état
    enfoncé ;
  - `TitledSection` (`content-display`) : section titrée hors formulaire, avec actions et
    description ;
  - `downloadBlob` (point d'entrée principal) : téléchargement d'un `Blob` par lien temporaire ;
  - sous-chemin `@etiennea20/adr-react/keyboard` : `useKeyboardShortcuts` (adr-misc ≥ 0.8).

  `RowActions`, `downloadFile` (`/fetch`) et l'export CSV de `DataTable` s'appuient désormais sur
  `TooltipIconButton` et `downloadBlob` : l'URL du fichier n'est révoquée qu'après 40 s, ce qui
  laisse au navigateur le temps de démarrer le téléchargement.

### Patch Changes

- Updated dependencies [[`c2defa3`](https://github.com/EtienneA20/adr-package/commit/c2defa379c65ffda1b62c7d5e5b1ce9227cd6017)]:
  - @etiennea20/adr-misc@0.8.0

## 0.6.0

### Minor Changes

- [#54](https://github.com/EtienneA20/adr-package/pull/54) [`e4ba133`](https://github.com/EtienneA20/adr-package/commit/e4ba133b5063818acbdcd0d0059c5f5090b7e4ad) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Ajoute l'accent violet `EAdrAccent.SHAPE` (section adr-shape) aux conventions d'UI adr : palette
  claire et sombre dans le thème MUI et dans le skill `adr-ui-design`.

## 0.5.1

### Patch Changes

- [#52](https://github.com/EtienneA20/adr-package/pull/52) [`14adf2b`](https://github.com/EtienneA20/adr-package/commit/14adf2b5425be7b6ebfe2a4cbcf996f1811c1337) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Corrige des expressions régulières au coût quadratique (ReDoS, alertes CodeQL « Polynomial regular expression ») : `joinUrl`, `getUrlParts`, `parseNumber`, `sanitizeFileName`, `toTitleCase`, `truncate` et les fonctions de la catégorie `file` (adr-misc), ainsi que le rafraîchissement du cache après une écriture des hooks `useHttp*` (adr-react). Une longue saisie piégée bloquait le thread plusieurs secondes, voire plusieurs minutes ; le traitement est désormais linéaire, sans changement de comportement.
- Updated dependencies [[`14adf2b`](https://github.com/EtienneA20/adr-package/commit/14adf2b5425be7b6ebfe2a4cbcf996f1811c1337)]:
  - @etiennea20/adr-misc@0.7.1

## 0.5.0

### Minor Changes

- [#49](https://github.com/EtienneA20/adr-package/pull/49) [`37f5481`](https://github.com/EtienneA20/adr-package/commit/37f5481a9554814c5d6a575582ae0678592e6056) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Ajoute le sous-chemin `@etiennea20/adr-react/list` (exige `@etiennea20/adr-misc` avec `zod`, et
  `react-hook-form` pour `useListState`) :

  - `useUrlListQuery(definition, adapter)` : requête de liste lue et écrite dans l'URL quel que
    soit le routeur, validée par le contrat, valeurs par défaut retirées de l'URL ;
  - `IUrlAdapter` et `useMemoryUrlAdapter` : adaptateur d'URL et sa version en mémoire (liste sans
    URL, tests) ;
  - `useListState({ defaults, debounce })` : formulaire de filtres, filtres appliqués avec un délai
    par champ, page qui revient à 1 quand les filtres changent, `hasActiveFilters` et `reset`.

  Ajoute le sous-chemin `@etiennea20/adr-react/next` (peerDependency optionnelle `next` ≥ 15) :
  `useNextUrlAdapter`, adaptateur de l'App Router pour `useUrlListQuery`.

  `useListQuery` (`/routing`, TanStack Router) est inchangé.

### Patch Changes

- Updated dependencies [[`37f5481`](https://github.com/EtienneA20/adr-package/commit/37f5481a9554814c5d6a575582ae0678592e6056)]:
  - @etiennea20/adr-misc@0.7.0

## 0.4.0

### Minor Changes

- [#48](https://github.com/EtienneA20/adr-package/pull/48) [`db9d962`](https://github.com/EtienneA20/adr-package/commit/db9d96235cb886bb05d41e2744da96dcdcbf2a43) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Ajoute dans `@etiennea20/adr-react/mui` :

  - `ConfirmDialog` et `useConfirm` : confirmation d'une action (bouton destructif, chargement,
    erreur d'API), contrôlée ou par une promesse ;
  - `RowActions` et `ERowActionKind` : boutons d'action d'une ligne avec icônes intégrées et nom
    accessible qui nomme l'élément ;
  - `ColorModeToggle`, `useColorMode` et `EColorModeStorage` : bascule clair / sombre à deux
    états, mémorisée par cookie (rendu serveur) ou `localStorage`.

  Ajoute `createApiHttpClient` dans `/fetch` (`axios.create` + intercepteur d'erreurs d'API).

  La peerDependency `@etiennea20/adr-misc` passe à `>=0.6.0 <1.0.0`.

- [#46](https://github.com/EtienneA20/adr-package/pull/46) [`e517307`](https://github.com/EtienneA20/adr-package/commit/e517307abb70feee63dd0e4fe83c33a8f8a18aaf) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Ajoute `useHttpCrudMutations` (écritures d'une ressource REST sans liste ni fiche) et expose
  `pendingIds` / `isPending(id)` dans `useHttpCrud` et `useHttpCrudMutations` : identifiants en
  cours de modification ou de suppression, partagés par tous les hooks de la même ressource.
  `RHFPasswordField` accepte `toggleLabel`, `strengthLabel`, `strengthLevels` et `formatStrength`
  pour remplacer ses libellés. Nouvelle page de documentation « Formulaire de connexion ».

- [#46](https://github.com/EtienneA20/adr-package/pull/46) [`48ff94d`](https://github.com/EtienneA20/adr-package/commit/48ff94dbcc93e89b9737e6c3655ee2ea191aa09b) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Ajoute `createRHFFields` (`/form`) et `createRHFDateFields` (`/form-date`) : les champs `RHF*`
  utilisés par un formulaire sont typés une seule fois par ses valeurs (`name` vérifié, `TValue`
  des champs de choix déduit), sans écrire les génériques à chaque champ. Les composants `RHF*`
  restent inchangés.

### Patch Changes

- Updated dependencies [[`b17f9ae`](https://github.com/EtienneA20/adr-package/commit/b17f9aec788491a002ebcb7a6e28b017672a4f61), [`db9d962`](https://github.com/EtienneA20/adr-package/commit/db9d96235cb886bb05d41e2744da96dcdcbf2a43)]:
  - @etiennea20/adr-misc@0.6.0

## 0.3.1

### Patch Changes

- [#44](https://github.com/EtienneA20/adr-package/pull/44) [`0a5e3d0`](https://github.com/EtienneA20/adr-package/commit/0a5e3d06f3488b9f3697db1d6ea8a70458b96f78) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Publication publique sous licence MIT : le package est désormais publié sur npmjs.com (installation sans configuration ni token, avec provenance) et reste disponible en miroir sur GitHub Packages.
- Updated dependencies [[`0a5e3d0`](https://github.com/EtienneA20/adr-package/commit/0a5e3d06f3488b9f3697db1d6ea8a70458b96f78)]:
  - @etiennea20/adr-misc@0.5.1

## 0.3.0

### Minor Changes

- [#33](https://github.com/EtienneA20/adr-package/pull/33) [`88f92cc`](https://github.com/EtienneA20/adr-package/commit/88f92ccd3360a239b02befc8f0113288fcc4d3e8) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Affichage du contenu et listes. `/mui` : `DataTable` relié au contrat de liste (tri simple ou multiple, pagination `IPage` avec ou sans total, recherche `q`, panneau de filtres généré depuis le contrat, colonnes masquables, densité, sélection, ligne cliquable, actions, export CSV, en-tête et première colonne fixés, mise en évidence de ligne et de colonne, rayures ; mode serveur ou local), `AsyncContent`, `EmptyState`, `LoadingState`, `DescriptionList`, `StatusChip`, `TruncatedText`, `Highlight`, `CardGrid`, `PageHeader`, et les valeurs formatées `DateText`, `DateTimeText`, `RelativeTimeText`, `NumberText`, `CurrencyText`, `PercentText`, `BytesText`, `BooleanText`. `/routing` : `listSearchOptions` (`validateSearch` par le contrat, valeurs par défaut retirées des URL).

- [#32](https://github.com/EtienneA20/adr-package/pull/32) [`7046973`](https://github.com/EtienneA20/adr-package/commit/7046973280155c0ce0ee10c536cec4b660f69b82) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Champs de choix (`/form`) : `RHFSelectField`, `RHFMultiSelectField`, `RHFAutocompleteField`, `RHFAsyncAutocompleteField` (options chargées depuis le serveur, anti-rebond, annulation), `RHFTagsField`, `RHFCheckboxField`, `RHFSwitchField`, `RHFCheckboxGroupField`, `RHFRadioGroupField`, `RHFToggleButtonField`, `RHFSliderField`, `RHFRangeSliderField`, `RHFRatingField` et le type `IFieldOption`. Champs de fichier (`/form`) : `RHFFileField`, `RHFFileDropzoneField`, `RHFImageField` (type et taille vérifiés au choix). Champs de date en français (`/form-date`, valeurs en texte ISO) : `RHFDatePickerField`, `RHFTimePickerField`, `RHFDateTimePickerField`, `RHFDateRangePickerField` et `DateLocalizationProvider`.

- [#31](https://github.com/EtienneA20/adr-package/pull/31) [`1674aaa`](https://github.com/EtienneA20/adr-package/commit/1674aaa6c0f2d68964b73cc5db24f6444a427603) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Formulaires (`/form`) : `RHFForm` (soumission des valeurs validées, report des erreurs d'API sur les champs, avertissement de modifications non enregistrées), `RHFError` (erreur globale avec sa référence, liste des champs en erreur avec lien de focus), `RHFSubmitButton`, `RHFResetButton`, `RHFFormActions`, `RHFFormSection`, `RHFFieldArray`, `standardSchemaResolver` (Standard Schema, sans `@hookform/resolvers`), `useFormField` et `IFieldBaseProps` (champs personnalisés), `useUnsavedChangesWarning`. Champs texte et nombres : `RHFTextField`, `RHFTextAreaField`, `RHFPasswordField` (jauge de robustesse), `RHFEmailField`, `RHFUrlField`, `RHFPhoneField`, `RHFNumberField`, `RHFCurrencyField`, `RHFPercentField`, `RHFSearchField`, `RHFFormattedTextField`, `RHFSiretField`, `RHFIbanField`, `RHFPostalCodeField`, `RHFOtpField`, `RHFColorField`. L'erreur globale posée par `applyApiErrorToForm` porte désormais l'identifiant de corrélation (`types.requestId`).

- [#35](https://github.com/EtienneA20/adr-package/pull/35) [`bd9b494`](https://github.com/EtienneA20/adr-package/commit/bd9b4944634f8e63040627fce4a7c4aa5fe6bc21) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Hooks : catégorie `hooks` (`useDisclosure`, `useDebouncedValue`, `useLocalStorage`,
  `useCopyToClipboard`) et catégorie `crud` (`useCrudDisclosure`, `useCrudList`, `useCrudDetail`)
  dans le point d'entrée principal ; hooks de requête Axios + TanStack Query dans
  `@etiennea20/adr-react/fetch` (`HttpProvider`, `useHttpClient`, `httpQueryKey`, `useApiQuery`,
  `useApiMutation`, `useHttpGet`, `useHttpGetList`, `useHttpPost`, `useHttpPut`, `useHttpPatch`,
  `useHttpDelete`, `useHttpCrud`, `useHttpDownload`) ; `useListQuery` dans
  `@etiennea20/adr-react/routing`.

- [#34](https://github.com/EtienneA20/adr-package/pull/34) [`2fd89b9`](https://github.com/EtienneA20/adr-package/commit/2fd89b9c4e7b12139a4fccf27919eb04b35f40bd) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Ajoute le sous-chemin `/permissions` (`PermissionsProvider`, `usePermissions`, `useCan`, `Can` : masquer les actions interdites avec les règles du back), `downloadFile` (`/fetch` : export enregistré sous le nom de `Content-Disposition`, erreur `Blob` convertie en `ApiRequestError`) et `DownloadButton` (`/mui` : message dédié à `EXPORT_LIMIT_EXCEEDED`).

- [#35](https://github.com/EtienneA20/adr-package/pull/35) [`10287cd`](https://github.com/EtienneA20/adr-package/commit/10287cdf2314f16ec7d00e26dd8fd9d0e40dfbb0) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Formulaires : préfixe `RHF` sur tous les composants de formulaire (`RHFForm`, `RHFTextField`,
  `RHFPercentField`…, `FormErrorSummary` devient `RHFError`) et nouveau `RHFFormProvider` (mode
  consultation / édition, valeurs par défaut des champs, brouillon auto-sauvegardé avec
  `RHFDraftAlert`, libellés automatiques dans `RHFError`, soumission depuis un bouton hors du
  `<form>` avec `useRHFFormContext`), `useRHFFieldProps` pour les champs personnalisés et prop
  `variant` sur tous les champs.

- [#31](https://github.com/EtienneA20/adr-package/pull/31) [`16bdc28`](https://github.com/EtienneA20/adr-package/commit/16bdc281fa62bca0a83a1e6cf329b8c6dec50b5c) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Socle MUI et erreurs d'API. Nouveaux sous-chemins et peerDependencies optionnelles : `/mui` (`@mui/material` ^9, emotion, `@etiennea20/adr-misc` ≥ 0.5 et `zod`), `/form` (en plus `react-hook-form` ^7.55), `/form-date` (en plus `@mui/x-date-pickers` ^9 et `dayjs`, encore vide). `/routing` vise désormais `@tanstack/react-router` (^1.120) au lieu de `react-router` (sous-chemin encore vide). Ajouts : thème des conventions d'UI (`AdrThemeProvider`, `createAdrTheme`, `EAdrAccent` ; le mode suit `html[data-theme]`), `ApiErrorAlert` et `CopyableText` (`/mui`), `applyApiErrorToForm` et `SERVER_ERROR_KEY` (`/form`), `installApiErrorInterceptor`, `toApiRequestError`, `shouldRetryApiError`, `createApiQueryClient` et le type `ApiQueryError` (`/fetch`).

### Patch Changes

- Updated dependencies [[`607d7f3`](https://github.com/EtienneA20/adr-package/commit/607d7f3bd1502f4a3be6251600fca07d6fa2d5a3), [`2ad7f93`](https://github.com/EtienneA20/adr-package/commit/2ad7f931a1668ef8d1d07d4f76e1e74c2766b868)]:
  - @etiennea20/adr-misc@0.5.0

## 0.2.0

### Minor Changes

- [#10](https://github.com/EtienneA20/adr-package/pull/10) [`86f85a8`](https://github.com/EtienneA20/adr-package/commit/86f85a88a335b3ce5235cbb84fc2063a1b621441) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Ajoute le skill Claude Code `adr-ui-design` (conventions d'UI : palette, thème par section, mode clair / sombre, composants, responsive) et sa commande d'installation `adr-ui-design-skills` (`--global` pour toute la machine). La commande `adr-react-skills` n'installe plus que le skill `adr-react`.

## 0.1.0

### Minor Changes

- [`39606cb`](https://github.com/EtienneA20/adr-package/commit/39606cb41ebfc29281755a4cfe88e86f8e326ab4) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Première version structurée de `@etiennea20/adr-react` : catégories, sous-chemins `./fetch` et `./routing`, et composant `VisuallyHidden`.
