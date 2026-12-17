import { assertArgument } from "../../assert";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IMaterial } from "../material";
import type { IMaterialCatalog, IMaterialQuery, IMaterialSummary } from "../material-catalog";

/**
 * Options de `createMemoryCatalog` : vignettes et étiquettes, par identifiant de matériau.
 *
 * @example
 * ```ts
 * const options: ICreateMemoryCatalogOptions = {
 *   thumbnails: { noyer: "/textures/noyer-128.webp" },
 *   tags: { noyer: ["bois", "foncé"] },
 * };
 * ```
 * @since 0.1.0
 */
export interface ICreateMemoryCatalogOptions {
  /** Vignette de chaque matériau (URL ou data URL). */
  readonly thumbnails?: Readonly<Record<string, string>>;
  /** Étiquettes de chaque matériau. */
  readonly tags?: Readonly<Record<string, readonly string[]>>;
}

/**
 * Texte comparable : minuscules, sans accents (décomposition NFD puis retrait des diacritiques).
 *
 * @param text - Texte.
 * @returns Le texte normalisé.
 */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/**
 * Indique si un résumé répond à une requête (texte dans le nom ou une étiquette, toutes les
 * étiquettes exigées).
 *
 * @param summary - Résumé.
 * @param query - Requête.
 * @returns `true` s'il y répond.
 */
function matches(summary: IMaterialSummary, { text, tags = [] }: IMaterialQuery): boolean {
  const words = [summary.name, ...summary.tags].map(normalize);
  const textMatch = text === undefined || words.some((word) => word.includes(normalize(text)));
  const wanted = new Set(summary.tags.map(normalize));
  return textMatch && tags.every((tag) => wanted.has(normalize(tag)));
}

/**
 * Vérifie le rang et la taille d'une page.
 *
 * @param query - Requête.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si l'un n'est pas un entier positif ou nul.
 */
function assertPage({ offset = 0, limit = 0 }: IMaterialQuery): void {
  assertArgument(
    Number.isInteger(offset) && offset >= 0,
    "offset",
    offset,
    "un entier positif ou nul",
  );
  assertArgument(Number.isInteger(limit) && limit >= 0, "limit", limit, "un entier positif ou nul");
}

/**
 * Crée un catalogue en mémoire sur une liste de matériaux : recherche sans casse ni accents
 * dans les noms et les étiquettes, filtre par étiquettes, pagination. À utiliser pour une démo
 * ou une petite liste fixe ; au-delà, implémenter `IMaterialCatalog` sur l'API de
 * l'application. Les résultats gardent l'ordre de la liste.
 *
 * @param materials - Matériaux, d'identifiants uniques.
 * @param options - Vignettes et étiquettes.
 * @returns Le catalogue. `list` rejette avec `INVALID_ARGUMENT` si `offset` ou `limit` n'est
 * pas un entier positif ou nul ; `load` rejette avec `MATERIAL_NOT_FOUND` pour un identifiant
 * inconnu.
 * @throws {@link ShapeError} `DUPLICATE_ID` si deux matériaux ont le même identifiant.
 * @example
 * ```ts
 * const catalog = createMemoryCatalog([walnut, oak, brass], { tags: { laiton: ["métal"] } });
 * const { items } = await catalog.list({ text: "chene" }); // trouve « Chêne »
 * ```
 * @since 0.1.0
 */
export function createMemoryCatalog(
  materials: readonly IMaterial[],
  options: ICreateMemoryCatalogOptions = {},
): IMaterialCatalog {
  const byId = new Map<string, IMaterial>();
  for (const material of materials) {
    if (byId.has(material.id)) {
      throw new ShapeError(EShapeErrorCode.DUPLICATE_ID, `Matériau « ${material.id} » répété.`, {
        id: material.id,
      });
    }
    byId.set(material.id, material);
  }
  const summaries = materials.map(({ id, name, color }): IMaterialSummary => {
    const thumbnail = options.thumbnails?.[id];
    return {
      id,
      name,
      color,
      tags: options.tags?.[id] ?? [],
      ...(thumbnail === undefined ? {} : { thumbnail }),
    };
  });
  return {
    list: (query = {}) =>
      new Promise((resolve) => {
        assertPage(query);
        const found = summaries.filter((summary) => matches(summary, query));
        const start = query.offset ?? 0;
        const end = query.limit === undefined ? undefined : start + query.limit;
        resolve({ items: found.slice(start, end), total: found.length });
      }),
    load: (id) =>
      new Promise((resolve) => {
        const material = byId.get(id);
        if (material === undefined) {
          throw new ShapeError(EShapeErrorCode.MATERIAL_NOT_FOUND, `Aucun matériau « ${id} ».`, {
            materialId: id,
          });
        }
        resolve(material);
      }),
  };
}
