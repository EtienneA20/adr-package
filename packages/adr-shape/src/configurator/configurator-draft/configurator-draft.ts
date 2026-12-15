import type { IShapeDocument } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { stableStringify } from "../../serialize";
import type { IConfiguratorState } from "../configurator-state";

/** Marque d'un brouillon, pour reconnaître un texte qui n'en est pas un. */
const DRAFT_FORMAT = "adr-shape-configurator-draft";
/** Version du format de brouillon. */
const DRAFT_VERSION = 1;

/**
 * Brouillon d'un configurateur : document en cours et état, pour reprendre plus tard.
 *
 * @example
 * ```ts
 * const draft: IConfiguratorDraft = { document, state, savedAt: new Date().toISOString() };
 * ```
 * @since 0.1.0
 */
export interface IConfiguratorDraft {
  /** Document en cours. */
  readonly document: IShapeDocument;
  /** État du configurateur. */
  readonly state: IConfiguratorState;
  /** Date d'enregistrement (ISO 8601), fournie par l'appelant : le cœur ne lit pas l'horloge. */
  readonly savedAt: string;
}

/**
 * Sérialise un brouillon en JSON déterministe (mêmes règles que `stableStringify`).
 *
 * @param draft - Brouillon.
 * @returns Le texte, à confier au stockage de l'application.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si le document contient une valeur non
 * sérialisable (métadonnée `Date`, nombre non fini…).
 * @example
 * ```ts
 * localStorage.setItem("brouillon", serializeDraft({ document, state, savedAt: new Date().toISOString() }));
 * ```
 * @since 0.1.0
 */
export function serializeDraft(draft: IConfiguratorDraft): string {
  return stableStringify({
    format: DRAFT_FORMAT,
    version: DRAFT_VERSION,
    savedAt: draft.savedAt,
    state: draft.state,
    document: draft.document,
  });
}

/**
 * Erreur de brouillon illisible.
 *
 * @param reason - Raison.
 * @returns L'erreur.
 */
function invalidDraft(reason: string): ShapeError {
  return new ShapeError(EShapeErrorCode.INVALID_DRAFT, `Brouillon illisible : ${reason}.`);
}

/**
 * Indique si une valeur est un objet simple.
 *
 * @param value - Valeur.
 * @returns `true` pour un objet non nul qui n'est pas un tableau.
 */
function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Indique si une valeur est un dictionnaire de chaînes.
 *
 * @param value - Valeur.
 * @returns `true` si toutes les valeurs sont des chaînes.
 */
function isStringRecord(value: unknown): value is Readonly<Record<string, string>> {
  return isRecord(value) && Object.values(value).every((item) => typeof item === "string");
}

/**
 * Indique si une valeur a la forme d'un état de configurateur.
 *
 * @param value - Valeur.
 * @returns `true` pour un état bien formé.
 */
function isState(value: unknown): value is IConfiguratorState {
  return (
    isRecord(value) &&
    typeof value.activeStepId === "string" &&
    isStringRecord(value.visited) &&
    isStringRecord(value.validated)
  );
}

/**
 * Relit un brouillon écrit par {@link serializeDraft}. Le texte vient d'un stockage, donc
 * n'est pas fiable : la structure est vérifiée et le document passe par `parseDocument`
 * (`parseShapeDocument` de `@etiennea20/adr-shape/schema`, qui migre et valide).
 *
 * @param text - Texte relu.
 * @param parseDocument - Lecture validée du document brut.
 * @returns Le brouillon.
 * @throws {@link ShapeError} `INVALID_DRAFT` si le texte n'est pas du JSON ou n'a pas la
 * forme d'un brouillon ; les erreurs de `parseDocument` (`INVALID_DOCUMENT`…) sont propagées.
 * @example
 * ```ts
 * import { parseShapeDocument } from "@etiennea20/adr-shape/schema";
 *
 * const draft = parseDraft(text, parseShapeDocument);
 * ```
 * @since 0.1.0
 */
export function parseDraft(
  text: string,
  parseDocument: (input: unknown) => IShapeDocument,
): IConfiguratorDraft {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw invalidDraft("le texte n'est pas du JSON");
  }
  if (!isRecord(raw) || raw.format !== DRAFT_FORMAT || raw.version !== DRAFT_VERSION) {
    throw invalidDraft("format inconnu");
  }
  const { savedAt, state } = raw;
  if (typeof savedAt !== "string" || !isState(state)) throw invalidDraft("état invalide");
  return { document: parseDocument(raw.document), state, savedAt };
}
