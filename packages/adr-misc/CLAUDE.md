# CLAUDE.md : `@etiennea20/adr-misc`

Complète le `CLAUDE.md` racine (à lire d'abord), puis lire `SKILLS.md` de ce package.

## Rôle

Utilitaires partagés front et back : assertions, gardes et types utilitaires, asynchrone,
tableaux, objets, chaînes, calculs, parsing et formatage français (dates avec dayjs, durées,
nombres), dates (jours fériés, jours ouvrés), énumérations, validation, URL, fichiers, couleurs,
raccourcis clavier. Consommé par des applications React et par `@etiennea20/adr-nest` côté
serveur.

## Contraintes d'environnement

- Doit fonctionner **à l'identique dans le navigateur et dans Node** : aucune API propre à un
  environnement (`window`, `document`, `process`, `Buffer`, `node:*`, `fs`…). Le tsconfig
  n'inclut ni `DOM` ni les types Node : leur utilisation échoue au typecheck.
- **Aucune dépendance React ni NestJS.**
- Fonctions pures autant que possible, sans état global ni effet de bord à l'import
  (`sideEffects: false`).
- Tout ce qui dépend de l'heure courante accepte une date de référence en paramètre (ou
  s'appuie sur `dayjs()`) pour rester testable avec `vi.setSystemTime()`.

## Build

- tsup, `platform: "neutral"`, sorties ESM (`dist/index.js`) + CJS (`dist/index.cjs`) + types
  (`.d.ts` / `.d.cts`). Pas de bannière `"use client"`.
- Points d'entrée : `@etiennea20/adr-misc` (`src/index.ts`), `@etiennea20/adr-misc/contract`
  (`src/contract/index.ts`, zod), `@etiennea20/adr-misc/criteria` (`src/criteria/index.ts`, zod :
  critères de liste neutres vis-à-vis de l'ORM, réexportés par adr-nest),
  `@etiennea20/adr-misc/server` (`src/server/index.ts`, zod : routes HTTP à l'API Fetch),
  `@etiennea20/adr-misc/drizzle` (`src/drizzle/index.ts`, drizzle-orm : adaptateurs des
  critères) et
  `@etiennea20/adr-misc/permissions` (`src/permissions/index.ts`, sans dépendance : sous-chemin
  pour isoler le contrat de permissions partagé avec adr-nest et adr-react).
- `splitting: true` (ESM **et** CJS) : le code partagé entre sous-chemins va dans des chunks
  communs. Sans cela, chaque point d'entrée CJS embarque sa copie des classes
  (`ApiRequestError`) et `instanceof` échoue d'un sous-chemin à l'autre.
- **Règle des sous-chemins** (comme adr-react) : une catégorie qui importe une peerDependency
  **optionnelle** a son propre sous-chemin et n'est **jamais** réexportée par `src/index.ts`.
  Ajouter un sous-chemin = modifier **ensemble** `exports` (package.json), `entry` et
  `external` (tsup.config.ts), `optionalPeers` (eslint.config.js), `entryPoints` du plugin
  typedoc (`apps/docs/docusaurus.config.ts`), ce fichier et `SKILLS.md`. Demander avant d'en
  créer un.

## dayjs

- `dayjs` est une **peerDependency** (`^1.11.0`) et une devDependency pour les tests ; il est
  marqué `external` dans tsup (jamais embarqué).
- Raison : les plugins dayjs (`dayjs.extend(utc)`…) modifient l'instance importée. Si le package
  embarquait sa propre copie, les plugins configurés par le projet consommateur ne
  s'appliqueraient pas à nos fonctions, et inversement.
- Une fonction qui a besoin d'un plugin l'active elle-même (`dayjs.extend` est idempotent) et le
  documente dans son TSDoc (`@remarks`).

## zod (sous-chemin `contract`)

- `zod` est une peerDependency **optionnelle** (`^4.0.0`, `peerDependenciesMeta`), en
  devDependency via le `catalog` pour les tests, `external` dans tsup. Seuls `src/contract/**`,
  `src/criteria/**` et `src/server/**` peuvent l'importer (ESLint `optionalPeers`).
- Raison (comme dayjs) : une seule instance de zod partagée avec le projet, qui porte sa
  configuration globale (`z.config(z.locales.fr())`) ; aucun coût pour qui n'utilise que
  l'entrée principale.
- Import depuis `"zod"` (API classique de zod 4). Les messages propres au contrat (liste
  blanche, limites) sont en français ; les messages génériques de zod suivent la locale
  configurée par le projet.
- Un dépassement de limite porte `params.code = EApiErrorCode.QUERY_LIMIT_EXCEEDED` sur le
  problème zod : le serveur en déduit le code d'erreur d'API.
- Le format d'erreur (`EApiErrorCode`, `ApiError`, `API_ERROR_CONTENT_TYPE`) est reproduit dans
  `@etiennea20/adr-nest` (entrée principale sans zod) ; un test d'adr-nest vérifie qu'ils
  restent identiques : modifier les deux ensemble.

## Catégories

| Dossier            | Contenu                                                                       |
| ------------------ | ----------------------------------------------------------------------------- |
| `src/core/`        | Assertions (`invariant`, `assertNever`…) et gestion d'erreurs (`Result`)      |
| `src/guards/`      | Gardes de type (`isDefined`, `isPlainObject`…)                                |
| `src/types/`       | Types utilitaires uniquement (`DeepPartial`, `Brand`…)                        |
| `src/function/`    | Fonctions d'ordre supérieur (`once`, `memoize`, `pipe`…)                      |
| `src/async/`       | Promesses et minuteries (`retry`, `debounce`, `withTimeout`…)                 |
| `src/array/`       | Tableaux, toujours immuables (`chunk`, `groupBy`, `sortBy`…)                  |
| `src/object/`      | Objets, toujours immuables (`pick`, `deepMerge`, `isEqual`…)                  |
| `src/string/`      | Chaînes : recherche, troncature, échappement, pluriel français                |
| `src/case/`        | Changement de casse (`toCamelCase`, `toKebabCase`…)                           |
| `src/math/`        | Calculs numériques (`clamp`, `round`, `median`…)                              |
| `src/random/`      | Aléatoire à générateur injectable, UUID                                       |
| `src/parsing/`     | Lecture de saisies : nombres, booléens, dates (dayjs), durées, JSON, CSV      |
| `src/format/`      | Formatage français : nombres, monnaie, dates, durées, tailles, téléphone      |
| `src/date/`        | Calculs de dates (dayjs) : jours fériés, jours ouvrés, semaine ISO, âge       |
| `src/enums/`       | Énumérations `as const` préfixées par `E` + type du même nom (voir racine)    |
| `src/validation/`  | Prédicats de validation : email, téléphone, SIRET, IBAN, NIR, mot de passe    |
| `src/url/`         | Query strings et assemblage d'URL (sans `URL`, absent de la lib ES2022)       |
| `src/file/`        | Noms de fichiers et types MIME (aucune API de système de fichiers)            |
| `src/color/`       | Couleurs hexadécimales, mélange, contraste WCAG                               |
| `src/keyboard/`    | Raccourcis clavier : analyse, comparaison aux frappes, affichage              |
| `src/contract/`    | Contrat de liste (zod) et format d'erreur d'API, sous-chemin `./contract`     |
| `src/criteria/`    | Critères de liste neutres vis-à-vis de l'ORM, sous-chemin `./criteria`        |
| `src/server/`      | Routes HTTP à l'API Fetch (`Request` / `Response`), sous-chemin `./server`    |
| `src/drizzle/`     | Critères de liste traduits pour Drizzle ORM, sous-chemin `./drizzle`          |
| `src/permissions/` | Règles de permission sérialisables et évaluation, sous-chemin `./permissions` |

Une catégorie n'est créée (dossier + `index.ts` + réexport dans `src/index.ts`) qu'avec son
premier élément. Si une catégorie dépasse une quinzaine d'éléments, proposer de la diviser.

- **Aucun import entre catégories** (sauf besoin réel, à justifier) : chaque catégorie reste
  autonome et lisible seule. Exception justifiée : `contract` réutilise `ESortDirection`
  (`enums`) pour garder une seule valeur de sens de tri ; `criteria` lit le contrat (`contract`) ;
  `server` s'appuie sur `contract`, `criteria` et `createUuid` (`random`).
- Les globales communes au navigateur et à Node mais absentes de la lib ES2022 (minuteries,
  `crypto`) passent par un helper privé typé sur `globalThis` (`src/async/timers/`,
  `src/random/crypto/`), lu à chaque appel pour rester compatible avec `vi.useFakeTimers()`.
- Ce qui dépend de l'heure courante accepte une date de référence ; ce qui est aléatoire
  accepte un générateur `random: () => number` (défaut `Math.random`).

## API Fetch (sous-chemin `server`)

- `Request`, `Response`, `Headers`, `URL` et `URLSearchParams` sont standard (navigateur, Node ≥ 18,
  Deno, Bun, edge) mais absents de la lib ES2022 : `src/server/fetch-api.d.ts` déclare le
  sous-ensemble utilisé, pour la compilation seulement. Les types publiés référencent les
  globales du projet consommateur (DOM ou `@types/node`), compatibles avec `NextRequest`.
- ESLint (`no-restricted-globals`) interdit ces globales hors de `src/server/**`.
- Erreurs identiques à adr-nest (statuts, codes, titres) : modifier les deux ensemble.
- Ne pas se fier à `instanceof ApiRequestError` pour une erreur venue d'ailleurs : `isApiRequestError`.

## Drizzle (sous-chemin `drizzle`)

- `drizzle-orm` est une peerDependency **optionnelle** (`>=0.40.0 <1.0.0`), `external` dans
  tsup (`/^drizzle-orm/`) ; chaque sous-module importé (`drizzle-orm/sqlite-core`…) est déclaré
  dans `optionalPeers`.
- Tests sur une vraie base SQLite en mémoire (`drizzle-orm/better-sqlite3`, `better-sqlite3`
  en devDependency, script de build autorisé dans `allowBuilds`) : chaque cas compare le
  résultat SQL à celui d'`applyCriteriaInMemory`, référence de sémantique. PostgreSQL : texte
  SQL vérifié avec `PgDialect().sqlToQuery`. Pas de `@types/better-sqlite3` (types Node).
- Écarts assumés et documentés avec l'évaluation en mémoire : `ne` / `nin` excluent `NULL`,
  SQLite ne replie la casse qu'en ASCII, tri SQL binaire (et non `localeCompare("fr")`).

## Permissions (sous-chemin `permissions`)

- L'évaluateur reproduit celui d'adr-nest (`src/permissions/evaluate-permissions`), dont le point
  d'entrée principal ne peut pas dépendre d'adr-misc (peerDependency optionnelle) : le test
  `permissions-parity.test.ts` d'adr-nest joue les mêmes cas sur les deux. Modifier les deux
  ensemble, et tout nouveau cas dans les deux sens (accordé, refusé).
- Échec fermé : sujet absent, rôles mal typés, référence absente du sujet → pas de droit.

## Tests

- Environnement Vitest `node` (le code doit aussi fonctionner dans le navigateur : ne pas s'en
  servir pour utiliser des API Node).
- Dates : figer le temps (`vi.useFakeTimers()` + `vi.setSystemTime(new Date("2026-01-15T10:00:00Z"))`)
  et préciser le fuseau horaire attendu dans le test.

## Élément de référence

`src/core/invariant/` : modèle à suivre (TSDoc complet, `@throws`, tests nominal / limites /
erreurs, entrée SKILLS.md).
