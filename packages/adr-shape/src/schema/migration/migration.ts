import { SCHEMA_VERSION } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";

/**
 * Migration d'un document brut d'une version du schéma à la suivante.
 *
 * @example
 * ```ts
 * const renameUnit: IMigration = {
 *   from: 1,
 *   to: 2,
 *   migrate: ({ unit, ...rest }) => ({ ...rest, displayUnit: unit }),
 * };
 * ```
 * @since 0.1.0
 */
export interface IMigration {
  /** Version lue. */
  readonly from: number;
  /** Version produite : `from + 1`. */
  readonly to: number;
  /** Transformation du document brut (sans le modifier). */
  readonly migrate: (document: Readonly<Record<string, unknown>>) => Record<string, unknown>;
}

/**
 * Migrations de la bibliothèque, dans l'ordre. Vide tant que le schéma reste à la version 1
 * (D-020) ; une évolution du format y ajoute la migration de la version précédente.
 */
const MIGRATIONS: readonly IMigration[] = [];

/**
 * Lève l'erreur d'une version non prise en charge.
 *
 * @param message - Cause.
 * @param version - Version lue.
 * @throws {@link ShapeError} `UNSUPPORTED_SCHEMA_VERSION`, toujours.
 */
function unsupported(message: string, version: unknown): never {
  throw new ShapeError(EShapeErrorCode.UNSUPPORTED_SCHEMA_VERSION, message, {
    version,
    supported: SCHEMA_VERSION,
  });
}

/**
 * Lit la version d'un document brut.
 *
 * @param input - Document brut.
 * @returns Le document et sa version.
 * @throws {@link ShapeError} `INVALID_DOCUMENT` si l'entrée n'est pas un objet ;
 * `UNSUPPORTED_SCHEMA_VERSION` si la version est absente, invalide ou postérieure.
 */
function versioned(input: unknown): {
  readonly document: Readonly<Record<string, unknown>>;
  readonly version: number;
} {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new ShapeError(EShapeErrorCode.INVALID_DOCUMENT, "Le document doit être un objet JSON.", {
      received: Array.isArray(input) ? "array" : typeof input,
    });
  }
  const document = input as Readonly<Record<string, unknown>>;
  const version = document.schemaVersion;
  if (typeof version !== "number" || !Number.isInteger(version)) {
    unsupported("Version du schéma absente ou invalide.", version);
  }
  if (version > SCHEMA_VERSION) {
    unsupported(
      `Version du schéma ${String(version)} postérieure à la version prise en charge (${String(SCHEMA_VERSION)}).`,
      version,
    );
  }
  return { document, version };
}

/**
 * Porte un document brut (JSON relu) à la version courante du schéma (`SCHEMA_VERSION`) en
 * enchaînant les migrations, une version à la fois. Le document n'est pas validé : voir
 * `parseShapeDocument`.
 *
 * @param input - Document brut.
 * @param migrations - Migrations disponibles (défaut : celles de la bibliothèque).
 * @returns Le document brut à la version courante (l'entrée elle-même s'il y est déjà).
 * @throws {@link ShapeError} `INVALID_DOCUMENT` si l'entrée n'est pas un objet ;
 * `UNSUPPORTED_SCHEMA_VERSION` si `schemaVersion` est absente, n'est pas un entier, est
 * postérieure à la version courante ou n'a pas de chemin de migration.
 * @example
 * ```ts
 * const raw = migrateDocument(JSON.parse(text));
 * ```
 * @since 0.1.0
 */
export function migrateDocument(
  input: unknown,
  migrations: readonly IMigration[] = MIGRATIONS,
): unknown {
  const { version, document: original } = versioned(input);
  let document = original;
  for (let current = version; current < SCHEMA_VERSION; current += 1) {
    const migration = migrations.find(({ from }) => from === current);
    if (migration?.to !== current + 1) {
      unsupported(`Aucune migration de la version ${String(current)} à la suivante.`, current);
    }
    document = { ...migration.migrate(document), schemaVersion: migration.to };
  }
  return document;
}
