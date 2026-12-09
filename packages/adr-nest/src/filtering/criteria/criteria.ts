import type { FieldDefinitions } from "@etiennea20/adr-misc/contract";
import * as criteria from "@etiennea20/adr-misc/criteria";

// Couche de critères déplacée dans `@etiennea20/adr-misc/criteria` (0.6.0) pour servir aussi
// hors NestJS (Next.js, Hono, Drizzle). Ces alias gardent les imports existants depuis
// `@etiennea20/adr-nest/filtering` : ce sont les mêmes fonctions, classes et types.

/**
 * Critères de liste neutres vis-à-vis de l'ORM, produits par `ListQuery` / `parseListQuery`.
 * Même type que `IListCriteria` de `@etiennea20/adr-misc/criteria` (voir sa documentation).
 *
 * @example
 * ```ts
 * const rows = await repository.find({ where: criteria.where, skip: criteria.skip, take: criteria.take });
 * ```
 * @since 0.2.0
 */
export type IListCriteria = criteria.IListCriteria;

/**
 * Nœud de l'arbre de critères : une condition ou un groupe `and`, `or`, `not`. Même type que
 * `CriteriaNode` de `@etiennea20/adr-misc/criteria`.
 *
 * @example
 * ```ts
 * const node: CriteriaNode = { or: [{ path: "title", op: "contains", value: "dune", caseSensitive: false }] };
 * ```
 * @since 0.2.0
 */
export type CriteriaNode = criteria.CriteriaNode;

/**
 * Condition de critères : chemin de colonne, opérateur et valeur validée. Même type que
 * `ICriteriaCondition` de `@etiennea20/adr-misc/criteria`.
 *
 * @example
 * ```ts
 * const condition: ICriteriaCondition = { path: "author.name", op: "eq", value: "Zola", caseSensitive: false };
 * ```
 * @since 0.2.0
 */
export type ICriteriaCondition = criteria.ICriteriaCondition;

/**
 * Critère de tri : chemin de colonne et sens. Même type que `ICriteriaOrder` de
 * `@etiennea20/adr-misc/criteria`.
 *
 * @example
 * ```ts
 * const order: ICriteriaOrder = { path: "publishedAt", direction: "desc" };
 * ```
 * @since 0.2.0
 */
export type ICriteriaOrder = criteria.ICriteriaOrder;

/**
 * Valeur d'une condition de critères (les dates du contrat sont des `Date`). Même type que
 * `CriteriaValue` de `@etiennea20/adr-misc/criteria`.
 *
 * @example
 * ```ts
 * const value: CriteriaValue = new Date("2026-01-01");
 * ```
 * @since 0.2.0
 */
export type CriteriaValue = criteria.CriteriaValue;

/**
 * Options de conversion d'une requête de liste en critères (chemins de colonnes). Même type que
 * `IListCriteriaOptions` de `@etiennea20/adr-misc/criteria`.
 *
 * @typeParam T - Définitions des champs du contrat.
 * @example
 * ```ts
 * const options: IListCriteriaOptions<typeof bookFields> = { columns: { authorName: "author.name" } };
 * ```
 * @since 0.2.0
 */
export type IListCriteriaOptions<T extends FieldDefinitions = FieldDefinitions> =
  criteria.IListCriteriaOptions<T>;

/**
 * Convertit une requête de liste **validée** en critères neutres vis-à-vis de l'ORM. Même
 * fonction que `toListCriteria` de `@etiennea20/adr-misc/criteria`.
 *
 * À utiliser quand la requête a été validée autrement que par `ListQuery` (message de file,
 * appel interne).
 *
 * @typeParam T - Définitions des champs du contrat.
 * @param definition - Contrat de liste (`defineListQuery`).
 * @param query - Requête validée par `definition.schema` ou `definition.searchParamsSchema`.
 * @param options - Chemins de colonnes.
 * @returns Les critères de liste.
 * @throws {@link ListQueryConfigError} Si `options.columns` cite un champ absent du contrat ou un chemin invalide.
 * @example
 * ```ts
 * const criteria = toListCriteria(bookListQuery, bookListQuery.schema.parse(message.payload));
 * ```
 * @since 0.2.0
 */
export const toListCriteria: typeof criteria.toListCriteria = criteria.toListCriteria;

/**
 * Construit la page de résultats (`IPage`) à partir des lignes lues avec `criteria.take` (une
 * ligne de plus que la taille de page). Même fonction que `toPage` de
 * `@etiennea20/adr-misc/criteria`.
 *
 * @typeParam T - Type d'un élément.
 * @param rows - Lignes lues (au plus `criteria.take`).
 * @param criteria - Critères de la requête.
 * @param total - Nombre total d'éléments, si le comptage a été fait.
 * @returns La page de résultats.
 * @example
 * ```ts
 * return toPage(rows, criteria, criteria.withTotal ? await prisma.book.count() : undefined);
 * ```
 * @since 0.2.0
 */
export const toPage: typeof criteria.toPage = criteria.toPage;

/**
 * Applique des critères de liste à un tableau en mémoire : filtre, tri, pagination et total.
 * Même fonction que `applyCriteriaInMemory` de `@etiennea20/adr-misc/criteria`.
 *
 * @typeParam T - Type d'un élément.
 * @param items - Éléments (non modifiés).
 * @param criteria - Critères de la requête.
 * @returns La page de résultats, avec `total` si `criteria.withTotal`.
 * @example
 * ```ts
 * @Get()
 * list(@ListQuery(bookListQuery) criteria: IListCriteria): IPage<IBook> {
 *   return applyCriteriaInMemory(this.books.findAll(), criteria);
 * }
 * ```
 * @since 0.2.0
 */
export const applyCriteriaInMemory: typeof criteria.applyCriteriaInMemory =
  criteria.applyCriteriaInMemory;

/**
 * Ajoute une condition **de confiance** du serveur aux critères d'une requête client
 * (combinaison par `and`), par exemple le périmètre de `PermissionsService.scope`. Même
 * fonction que `andCriteria` de `@etiennea20/adr-misc/criteria`.
 *
 * @param criteria - Critères issus de la requête client.
 * @param condition - Condition imposée par le serveur.
 * @returns De nouveaux critères (les critères d'origine ne sont pas modifiés).
 * @example
 * ```ts
 * const scoped = andCriteria(criteria, this.permissions.scope(user, "read", "loan"));
 * ```
 * @since 0.2.0
 */
export const andCriteria: typeof criteria.andCriteria = criteria.andCriteria;

/**
 * Erreur de configuration d'une liste côté serveur, levée **au démarrage** (déclaration du
 * décorateur `ListQuery`), jamais à cause d'une requête client. Même classe que
 * `ListQueryConfigError` de `@etiennea20/adr-misc/criteria` (`instanceof` fonctionne avec l'une
 * ou l'autre).
 *
 * @example
 * ```ts
 * // Lève ListQueryConfigError : « isbn » n'est pas un champ du contrat.
 * ListQuery(bookListQuery, { columns: { isbn: "isbn13" } });
 * ```
 * @since 0.2.0
 */
export const ListQueryConfigError: typeof criteria.ListQueryConfigError =
  criteria.ListQueryConfigError;

/** Instance de {@link ListQueryConfigError}. */
export type ListQueryConfigError = criteria.ListQueryConfigError;
