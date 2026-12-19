# @etiennea20/adr-misc

## 0.8.0

### Minor Changes

- [#65](https://github.com/EtienneA20/adr-package/pull/65) [`c2defa3`](https://github.com/EtienneA20/adr-package/commit/c2defa379c65ffda1b62c7d5e5b1ce9227cd6017) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Nouvelle catégorie `keyboard` : raccourcis clavier indépendants du DOM. `parseShortcut` analyse
  une combinaison (`mod+shift+z`, alias `ctrl`, `cmd`, `option`, `esc`, `plus`…),
  `matchShortcut` la compare à une frappe (`mod` vaut Ctrl ou Cmd, repli sur `code` pour Alt sur
  Mac), `findShortcut` trouve l'action liée à une frappe et `formatShortcut` l'affiche
  (« Ctrl+Maj+Z », ou « ⇧⌘Z » sur Apple).

## 0.7.1

### Patch Changes

- [#52](https://github.com/EtienneA20/adr-package/pull/52) [`14adf2b`](https://github.com/EtienneA20/adr-package/commit/14adf2b5425be7b6ebfe2a4cbcf996f1811c1337) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Corrige des expressions régulières au coût quadratique (ReDoS, alertes CodeQL « Polynomial regular expression ») : `joinUrl`, `getUrlParts`, `parseNumber`, `sanitizeFileName`, `toTitleCase`, `truncate` et les fonctions de la catégorie `file` (adr-misc), ainsi que le rafraîchissement du cache après une écriture des hooks `useHttp*` (adr-react). Une longue saisie piégée bloquait le thread plusieurs secondes, voire plusieurs minutes ; le traitement est désormais linéaire, sans changement de comportement.

## 0.7.0

### Minor Changes

- [#49](https://github.com/EtienneA20/adr-package/pull/49) [`37f5481`](https://github.com/EtienneA20/adr-package/commit/37f5481a9554814c5d6a575582ae0678592e6056) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Ajoute `defineSortOptions` (et les types `ISortOption`, `ISortOptions`) dans
  `@etiennea20/adr-misc/contract` : tris nommés proposés à l'utilisateur, vérifiés contre le
  contrat de liste, avec les options du champ de choix, `sortOf`, `labelOf` et `keyOf`.

## 0.6.0

### Minor Changes

- [#48](https://github.com/EtienneA20/adr-package/pull/48) [`b17f9ae`](https://github.com/EtienneA20/adr-package/commit/b17f9aec788491a002ebcb7a6e28b017672a4f61) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Ajoute trois sous-chemins pour écrire une API hors NestJS (Next.js, Hono…) avec le même contrat
  de liste et les mêmes erreurs qu'adr-nest :

  - `@etiennea20/adr-misc/criteria` : la couche de critères de liste, venue d'adr-nest
    (`toListCriteria`, `toPage`, `applyCriteriaInMemory`, `andCriteria`, `ListQueryConfigError`
    et leurs types), plus `resolveColumns`, désormais public.
  - `@etiennea20/adr-misc/server` : routes HTTP à l'API Fetch standard (`withApiHandler`,
    `parseJsonBody`, `parseListQuery`, `toProblemResponse`, `getRequestId`, `createApiError`,
    `notFoundError`, `validationError`, `invalidQueryError`, `toApiErrorIssues`), au format
    d'erreur RFC 9457 du contrat.
  - `@etiennea20/adr-misc/drizzle` : `toDrizzleWhere` et `toDrizzleOrderBy` traduisent les
    critères pour Drizzle ORM (SQLite, PostgreSQL). `drizzle-orm` est une peerDependency
    optionnelle.

  Corrige aussi `applyCriteriaInMemory` : une valeur absente ou illisible satisfaisait `gt` et
  `gte` face à une date. Enfin, le build CJS partage désormais le code commun entre sous-chemins :
  `instanceof ApiRequestError` fonctionne d'un sous-chemin à l'autre.

- [#48](https://github.com/EtienneA20/adr-package/pull/48) [`db9d962`](https://github.com/EtienneA20/adr-package/commit/db9d96235cb886bb05d41e2744da96dcdcbf2a43) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Ajoute `defineEnumLabels` (libellés, options de champ et `labelOf` d'une énumération, un
  libellé exigé pour chaque valeur), `EColorMode`, `COLOR_MODE_KEY` et `parseColorMode` (mode
  d'affichage clair / sombre mémorisé par cookie ou `localStorage`), et `optionalTrimmedString`
  dans `/contract` (texte facultatif nettoyé, vide converti en `null`).

## 0.5.1

### Patch Changes

- [#44](https://github.com/EtienneA20/adr-package/pull/44) [`0a5e3d0`](https://github.com/EtienneA20/adr-package/commit/0a5e3d06f3488b9f3697db1d6ea8a70458b96f78) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Publication publique sous licence MIT : le package est désormais publié sur npmjs.com (installation sans configuration ni token, avec provenance) et reste disponible en miroir sur GitHub Packages.

## 0.5.0

### Minor Changes

- [#31](https://github.com/EtienneA20/adr-package/pull/31) [`607d7f3`](https://github.com/EtienneA20/adr-package/commit/607d7f3bd1502f4a3be6251600fca07d6fa2d5a3) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Ajoute au sous-chemin `/contract` l'erreur typée du front `ApiRequestError` (statut, code, problèmes par champ, `requestId`, erreur d'origine en `cause`) et sa garde `isApiRequestError` (reconnaît aussi une copie du module), `toApiError` (normalise le corps d'une réponse d'erreur, avec une erreur générique en français déduite du statut si le corps n'est pas au format), `IApiErrorContext` et la constante `REQUEST_ID_HEADER`.

- [#34](https://github.com/EtienneA20/adr-package/pull/34) [`2ad7f93`](https://github.com/EtienneA20/adr-package/commit/2ad7f931a1668ef8d1d07d4f76e1e74c2766b868) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Ajoute le sous-chemin `@etiennea20/adr-misc/permissions` (aucune dépendance) : types des règles de permission sérialisables, `applicableRules`, `allowsResource`, `canPerform`, `SUBJECT_REFERENCE_PREFIX` et `PERMISSION_WILDCARDS`, avec la même évaluation qu'adr-nest (test de parité), pour masquer côté front les actions interdites. Ajoute `getContentDispositionFileName` (nom d'un fichier téléchargé, `filename*` en UTF-8 prioritaire).

## 0.4.0

### Minor Changes

- [#17](https://github.com/EtienneA20/adr-package/pull/17) [`6e4d499`](https://github.com/EtienneA20/adr-package/commit/6e4d49970abc4b31d5c601ed8da172cf34672d04) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Ajoute `isSpreadsheetFormula` et `escapeSpreadsheetFormula` (neutralisation des formules dans un export pour tableur). `toCsv` (`escapeFormulas`) s'appuie dessus et neutralise désormais aussi les variantes pleine chasse `＝`, `＋`, `－`, `＠`.

## 0.3.0

### Minor Changes

- [#12](https://github.com/EtienneA20/adr-package/pull/12) [`a38219c`](https://github.com/EtienneA20/adr-package/commit/a38219c27d8395e279dde5e9614371c05ed56d33) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Ajoute le sous-chemin `@etiennea20/adr-misc/contract` (zod ≥ 4 en peerDependency optionnelle) : contrat de liste partagé front / back (`defineListQuery` : filtre en arbre `and` / `or` / `not` sur liste blanche, recherche `q`, tri, pagination par pages, sélection de champs, limites configurables, encodage en paramètres d'URL avec `toListQuerySearchParams`), page de résultats (`pageSchema`) et format d'erreur d'API RFC 9457 (`apiErrorSchema`, `EApiErrorCode`). L'entrée principale ne dépend pas de zod.

## 0.2.1

### Patch Changes

- [#10](https://github.com/EtienneA20/adr-package/pull/10) [`86f85a8`](https://github.com/EtienneA20/adr-package/commit/86f85a88a335b3ce5235cbb84fc2063a1b621441) Thanks [@EtienneA20](https://github.com/EtienneA20)! - La commande d'installation des skills (`adr-nest-skills`, `adr-misc-skills`) n'installe que le skill du package et vérifie sa présence avant de copier.

## 0.2.0

### Minor Changes

- [#4](https://github.com/EtienneA20/adr-package/pull/4) [`ba01a3c`](https://github.com/EtienneA20/adr-package/commit/ba01a3c1a8f66817c03aa9e7551bda279451b3c6) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Ajoute environ 200 utilitaires répartis en 19 catégories : assertions et gestion d'erreurs
  (`core`), gardes de type (`guards`), types utilitaires (`types`), fonctions d'ordre supérieur
  (`function`), asynchrone (`async` : `retry`, `debounce`, `withTimeout`…), tableaux (`array`),
  objets (`object`), chaînes (`string`) et casse (`case`), calculs (`math`), aléatoire
  (`random`), parsing (`parsing` : nombres, dates, durées, CSV), formatage français (`format`),
  dates (`date` : jours fériés, jours ouvrés), énumérations (`enums`), validation (`validation` :
  email, SIRET, IBAN, NIR…), URL (`url`), fichiers (`file`) et couleurs (`color`).

## 0.1.0

### Minor Changes

- [`6bfd107`](https://github.com/EtienneA20/adr-package/commit/6bfd107004a99c75dc8e8295c45112fd147f2eb4) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Première version de `@etiennea20/adr-misc` : structure du package et utilitaire `invariant`.
