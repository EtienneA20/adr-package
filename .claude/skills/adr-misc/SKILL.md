---
name: adr-misc
description: "À utiliser pour développer ou utiliser @etiennea20/adr-misc : utilitaires TypeScript partagés front / back : assertions, erreurs, gardes, types utilitaires, async (retry, debounce, timeout), tableaux, objets, chaînes, calculs, aléatoire, parsing (nombres, dates dayjs, durées, CSV), formatage français, jours fériés et ouvrés, énumérations, validation (email, SIRET, IBAN, NIR), URL, fichiers, couleurs, raccourcis clavier. Sous-chemins : /contract (zod), contrat de liste front / back (filtre, tri, pagination, champs) et erreurs d'API RFC 9457 ; /criteria, critères de liste neutres et filtre en mémoire ; /server, routes HTTP à l'API Fetch (Next.js, Hono) avec erreurs, corps et listes validés ; /drizzle, filtre et tri de liste pour Drizzle ORM (SQLite, PostgreSQL) ; /permissions, règles de permission et leur évaluation. Donne l'inventaire des éléments publics, leur signature, leurs erreurs et un exemple d'utilisation."
metadata:
  generated-by: adr-package/install-skills
  source: packages/adr-misc/SKILLS.md
---

<!-- Généré par `pnpm run install:skills` à partir de packages/adr-misc/SKILLS.md, ne pas modifier à la main. -->

# @etiennea20/adr-misc

Utilitaires sans dépendance d'environnement, utilisables dans le navigateur comme dans Node
(ESM et CJS). Aucune dépendance React ni NestJS.

- Points d'entrée : `@etiennea20/adr-misc` (tout sauf les sous-chemins),
  `@etiennea20/adr-misc/contract` (contrat de liste et format d'erreur d'API ; exige `zod` ≥ 4,
  peerDependency optionnelle), `@etiennea20/adr-misc/criteria` (critères de liste neutres
  vis-à-vis de l'ORM, `toPage`, filtre en mémoire ; `zod`), `@etiennea20/adr-misc/server`
  (routes HTTP à l'API Fetch standard : `withApiHandler`, `parseJsonBody`, `parseListQuery`,
  erreurs d'API ; `zod`), `@etiennea20/adr-misc/drizzle` (`toDrizzleWhere`, `toDrizzleOrderBy` ;
  exige `drizzle-orm`, peerDependency optionnelle) et `@etiennea20/adr-misc/permissions` (règles de permission
  sérialisables et leur évaluation, sans dépendance, identique à celle d'adr-nest).
- Serveur hors NestJS (Next.js, Hono…) : `/server` produit les mêmes erreurs d'API que
  adr-nest, `/criteria` la même couche de critères (adr-nest la réexporte) et `/drizzle` la
  traduit en SQL.
- `dayjs` est une peerDependency : le projet consommateur l'installe et configure ses plugins
  (`dayjs.extend`) une seule fois ; les fonctions du package utilisent cette même instance.
- Conventions : fonctions pures et immuables, formats français par défaut (`fr-FR`, `EUR`,
  `DD/MM/YYYY`), date de référence et générateur aléatoire injectables pour les tests.
- Avant d'écrire un helper générique dans un projet consommateur, chercher ici un équivalent.

## Catégories

- [core](reference.md#core) : assertions et gestion d'erreurs (`assertDefined`, `assertNever`, `getErrorMessage`, `invariant`, `Result`, `toError`, `tryCatch`, `tryCatchAsync`)
- [guards](reference.md#guards) : gardes de type (`isBoolean`, `isDefined`, `isEmpty`, `isFunction`, `isKeyOf`, `isNil`, `isNonEmptyArray`, `isNonEmptyString`, `isNumber`, `isObject`, `isPlainObject`, `isPromiseLike`, `isString`, `isValidDate`)
- [types](reference.md#types) : types utilitaires (`Brand`, `DeepPartial`, `DeepReadonly`, `KeysOfType`, `Maybe`, `MaybePromise`, `Mutable`, `NonEmptyArray`, `Nullable`, `PartialBy`, `Prettify`, `Primitive`, `RequiredBy`, `ValueOf`)
- [function](reference.md#function) : fonctions d'ordre supérieur (`identity`, `IMemoizedFunction`, `IMemoizeOptions`, `memoize`, `negate`, `noop`, `once`, `pipe`)
- [async](reference.md#async) : promesses, minuteries et concurrence (`createDeferred`, `debounce`, `IDebouncedFunction`, `IDeferred`, `IRetryOptions`, `IThrottledFunction`, `IWaitUntilOptions`, `mapConcurrent`, `retry`, `sleep`, `throttle`, `TimeoutError`, `waitUntil`, `withTimeout`)
- [array](reference.md#array) : tableaux (`chunk`, `compact`, `countBy`, `difference`, `groupBy`, `intersection`, `ISortByCriterion`, `keyBy`, `moveItem`, `partition`, `range`, `sortBy`, `SortByCriterion`, `SortByValue`, `toggleItem`, `unique`, `uniqueBy`, `zip`)
- [object](reference.md#object) : objets (`deepClone`, `deepMerge`, `DeepMergePatch`, `flattenObject`, `getPath`, `invert`, `IRemoveUndefinedOptions`, `isEqual`, `mapValues`, `ObjectEntry`, `omit`, `omitBy`, `PathValue`, `pick`, `pickBy`, `removeUndefined`, `setPath`, `typedEntries`, `unflattenObject`)
- [string](reference.md#string) : chaînes de caractères (`IGetInitialsOptions`, `IHighlightSegment`, `IInterpolateOptions`, `IMaskStringOptions`, `IPluralizeOptions`, `ISlugifyOptions`, `ITruncateOptions`, `InterpolateValues`, `compareStrings`, `countWords`, `escapeHtml`, `escapeRegExp`, `escapeSpreadsheetFormula`, `getInitials`, `highlightMatches`, `interpolate`, `isSpreadsheetFormula`, `maskString`, `matchesSearch`, `normalizeWhitespace`, `pluralize`, `removeAccents`, `slugify`, `truncate`, `unescapeHtml`)
- [case](reference.md#case) : changement de casse (`ICapitalizeOptions`, `IToTitleCaseOptions`, `capitalize`, `toCamelCase`, `toConstantCase`, `toKebabCase`, `toPascalCase`, `toSnakeCase`, `toTitleCase`, `uncapitalize`)
- [math](reference.md#math) : calculs numériques (`average`, `clamp`, `inRange`, `lerp`, `maxBy`, `median`, `minBy`, `percentage`, `round`, `roundToStep`, `sum`, `sumBy`)
- [random](reference.md#random) : aléatoire et identifiants (`createSeededRandom`, `createUuid`, `IRandomStringOptions`, `randomFloat`, `randomInt`, `randomItem`, `randomString`, `sample`, `shuffle`)
- [parsing](reference.md#parsing) : lecture de saisies : nombres, booléens, dates, durées, JSON, CSV (`IParseCsvOptions`, `IParseNumberOptions`, `IToCsvOptions`, `parseBoolean`, `parseCsv`, `parseDate`, `parseDuration`, `parseInteger`, `parseNumber`, `safeJsonParse`, `toCsv`)
- [format](reference.md#format) : formatage français : nombres, monnaie, dates, durées, tailles (`IFormatBytesOptions`, `IFormatCurrencyOptions`, `IFormatDateOptions`, `IFormatDurationOptions`, `IFormatFullNameOptions`, `IFormatIbanOptions`, `IFormatListOptions`, `IFormatNumberOptions`, `IFormatOrdinalOptions`, `IFormatPercentOptions`, `IFormatPhoneNumberOptions`, `IFormatRelativeTimeOptions`, `IPersonName`, `formatBytes`, `formatCurrency`, `formatDate`, `formatDateTime`, `formatDuration`, `formatFullName`, `formatIban`, `formatList`, `formatNumber`, `formatOrdinal`, `formatPercent`, `formatPhoneNumber`, `formatRelativeTime`)
- [date](reference.md#date) : calculs de dates : jours fériés, jours ouvrés, semaines, âge (`addBusinessDays`, `countBusinessDays`, `getAge`, `getDateRange`, `getEasterDate`, `getIsoWeek`, `getPublicHolidaysFr`, `getSchoolYear`, `IDateBetweenOptions`, `IPublicHoliday`, `IPublicHolidayOptions`, `isBusinessDay`, `ISchoolYearOptions`, `isDateBetween`, `isPublicHolidayFr`, `isWeekend`, `toIsoDate`)
- [enums](reference.md#enums) : énumérations et helpers associés (`COLOR_MODE_KEY`, `defineEnumLabels`, `EColorMode`, `EDurationMs`, `EHttpMethod`, `EHttpStatus`, `EMimeType`, `EMonth`, `ESortDirection`, `EWeekDay`, `getEnumKey`, `getEnumKeys`, `getEnumValues`, `IEnumLabels`, `isEnumValue`, `MONTH_LABELS`, `parseColorMode`, `WEEK_DAY_LABELS`)
- [validation](reference.md#validation) : validation : email, téléphone, SIRET, IBAN, NIR, mot de passe (`EPasswordCriterion`, `getPasswordStrength`, `IIsUrlOptions`, `IPasswordRules`, `IPasswordStrength`, `isEmail`, `isFrenchVatNumber`, `isHexColor`, `isIban`, `isIpv4`, `isLuhnValid`, `isNir`, `isPhoneNumberFr`, `isPostalCodeFr`, `isSiren`, `isSiret`, `isStrongPassword`, `isUrl`, `isUuid`)
- [url](reference.md#url) : URL et query strings (`buildQueryString`, `buildUrl`, `getUrlParts`, `IBuildQueryStringOptions`, `isAbsoluteUrl`, `IUrlParts`, `joinUrl`, `ParsedQueryString`, `parseQueryString`, `QueryParams`, `QueryParamValue`)
- [file](reference.md#file) : noms de fichiers et types MIME (`changeFileExtension`, `getContentDispositionFileName`, `getFileBaseName`, `getFileExtension`, `getFileName`, `getMimeType`, `ISanitizeFileNameOptions`, `isImageFile`, `sanitizeFileName`)
- [color](reference.md#color) : couleurs et contraste (`darkenColor`, `getContrastRatio`, `getLuminance`, `getReadableTextColor`, `hexToRgb`, `IReadableTextColorOptions`, `IRgbColor`, `IStringToColorOptions`, `lightenColor`, `mixColors`, `rgbToHex`, `stringToColor`, `withAlpha`)
- [keyboard](reference.md#keyboard) : raccourcis clavier : analyse, comparaison aux frappes, table d'actions, affichage (`findShortcut`, `formatShortcut`, `IFormatShortcutOptions`, `IKeyStroke`, `IShortcut`, `matchShortcut`, `parseShortcut`, `ShortcutBindings`)
- [contract](reference.md#contract) : contrat de liste et format d'erreur d'API, sous-chemin `/contract` (`API_ERROR_CONTENT_TYPE`, `ApiError`, `ApiErrorIssue`, `apiErrorIssueSchema`, `apiErrorSchema`, `ApiRequestError`, `DEFAULT_LIST_QUERY_LIMITS`, `defineListQuery`, `defineSortOptions`, `EApiErrorCode`, `EFieldType`, `EFilterOperator`, `FIELD_TYPE_OPERATORS`, `FieldDefinitions`, `FilterableField`, `FilterNode`, `FilterScalar`, `FilterValue`, `IApiErrorContext`, `IFieldDefinition`, `IFilterAndGroup`, `IFilterCondition`, `IFilterNotGroup`, `IFilterOrGroup`, `IListQuery`, `IListQueryDefaults`, `IListQueryDefinition`, `IListQueryLimits`, `IListQueryOptions`, `IOptionalTrimmedStringOptions`, `IPage`, `IResolvedField`, `isApiRequestError`, `isFilterCondition`, `ISortItem`, `ISortOption`, `ISortOptions`, `ListQueryInput`, `optionalTrimmedString`, `pageSchema`, `REQUEST_ID_HEADER`, `SelectableField`, `SortableField`, `toApiError`, `toListQuerySearchParams`)
- [criteria](reference.md#criteria) : critères de liste neutres vis-à-vis de l'ORM, sous-chemin `/criteria` (`andCriteria`, `applyCriteriaInMemory`, `CriteriaNode`, `CriteriaValue`, `ICriteriaCondition`, `ICriteriaOrder`, `IListCriteria`, `IListCriteriaOptions`, `ListQueryConfigError`, `resolveColumns`, `toListCriteria`, `toPage`)
- [server](reference.md#server) : routes HTTP à l'API Fetch standard au format d'erreur du contrat, sous-chemin `/server` (`createApiError`, `getRequestId`, `IApiHandlerOptions`, `ICreateApiErrorOptions`, `invalidQueryError`, `IProblemResponseOptions`, `ISchemaIssue`, `IUnexpectedErrorContext`, `ListQueryInputSource`, `notFoundError`, `parseJsonBody`, `parseListQuery`, `toApiErrorIssues`, `toProblemResponse`, `validationError`, `withApiHandler`)
- [drizzle](reference.md#drizzle) : adaptateurs Drizzle ORM des critères de liste (SQLite, PostgreSQL), sous-chemin `/drizzle` (`EDrizzleDialect`, `IDrizzleCriteriaOptions`, `toDrizzleOrderBy`, `toDrizzleWhere`)
- [permissions](reference.md#permissions) : règles de permission sérialisables et leur évaluation, sous-chemin `/permissions` (`allowsResource`, `applicableRules`, `canPerform`, `IPermissionRequest`, `IPermissionRule`, `IPermissionsDefinition`, `IPermissionSubject`, `PERMISSION_WILDCARDS`, `PermissionConditionValue`, `SUBJECT_REFERENCE_PREFIX`)

## Retrouver un élément

- L'inventaire complet est dans [reference.md](reference.md) : une entrée
  `` ### `NomExporté` `` par élément public (signature, paramètres, retour, erreurs, exemple,
  point d'entrée, statut, version d'introduction, fichiers source et test).
- Importer uniquement depuis le « Point d'entrée » indiqué, jamais depuis un chemin interne.
- Les chemins « Source » et « Tests » sont relatifs au package (`packages/adr-misc/`
  dans le monorepo adr-package).
- Pour modifier le package : lire d'abord `packages/adr-misc/CLAUDE.md` et le
  `CLAUDE.md` racine du monorepo.
