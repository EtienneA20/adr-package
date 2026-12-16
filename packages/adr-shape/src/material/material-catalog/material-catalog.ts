import type { IMaterial } from "../material";

/**
 * Résumé d'un matériau dans un catalogue : ce qu'affiche une liste de choix, sans charger le
 * matériau complet.
 *
 * @example
 * ```ts
 * const summary: IMaterialSummary = { id: "noyer", name: "Noyer", tags: ["bois"] };
 * ```
 * @since 0.1.0
 */
export interface IMaterialSummary {
  /** Identifiant, passé à `IMaterialCatalog.load`. */
  readonly id: string;
  /** Nom affiché. */
  readonly name: string;
  /** Vignette (URL ou data URL) ; absente : l'interface affiche la couleur. */
  readonly thumbnail?: string;
  /** Couleur de repli de la vignette, `#rgb` ou `#rrggbb`. */
  readonly color?: string;
  /** Étiquettes (familles, usages), pour filtrer. */
  readonly tags: readonly string[];
}

/**
 * Requête d'un catalogue : texte, étiquettes et page.
 *
 * @example
 * ```ts
 * const query: IMaterialQuery = { text: "chêne", tags: ["bois"], limit: 24 };
 * ```
 * @since 0.1.0
 */
export interface IMaterialQuery {
  /** Texte cherché dans le nom et les étiquettes, sans tenir compte de la casse ni des accents. */
  readonly text?: string;
  /** Étiquettes exigées, toutes. */
  readonly tags?: readonly string[];
  /** Rang du premier résultat (0 par défaut). */
  readonly offset?: number;
  /** Nombre maximal de résultats (tous par défaut). */
  readonly limit?: number;
}

/**
 * Page de résultats d'un catalogue.
 *
 * @example
 * ```ts
 * const { items, total } = await catalog.list({ limit: 24 });
 * ```
 * @since 0.1.0
 */
export interface IMaterialPage {
  /** Résumés de la page. */
  readonly items: readonly IMaterialSummary[];
  /** Nombre total de résultats de la requête, toutes pages confondues. */
  readonly total: number;
}

/**
 * Catalogue de matériaux : la bibliothèque n'impose aucune source de données. L'application
 * l'implémente sur son API, sa base ou un fichier ; `createMemoryCatalog` en fournit un en
 * mémoire. `MaterialPicker` et `useMaterialCatalog` s'en servent.
 *
 * @example
 * ```ts
 * const catalog: IMaterialCatalog = {
 *   list: (query) => fetchJson(`/api/materials?${toSearch(query)}`),
 *   load: (id) => fetchJson(`/api/materials/${id}`),
 * };
 * ```
 * @since 0.1.0
 */
export interface IMaterialCatalog {
  /**
   * Liste les matériaux qui répondent à une requête.
   *
   * @param query - Requête (tous les matériaux si absente).
   * @returns La page de résultats.
   */
  list(query?: IMaterialQuery): Promise<IMaterialPage>;
  /**
   * Charge un matériau complet.
   *
   * @param id - Identifiant d'un résumé.
   * @returns Le matériau.
   */
  load(id: string): Promise<IMaterial>;
}
