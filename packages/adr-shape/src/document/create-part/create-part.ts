import type { IIdOptions } from "../../create";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { idGeneratorOf } from "../../id";
import type { IPartAppearance } from "../../material";
import type { IContour, IEdgeRange, INamedPoint } from "../../path";
import type { PartVolume } from "../../volume";
import { freePlacement } from "../free-placement";
import type { IPart } from "../part";
import type { Placement } from "../placement";

/** Nom par défaut d'une pièce. */
const DEFAULT_PART_NAME = "Pièce";

/**
 * Options de `createPart`.
 *
 * @example
 * ```ts
 * const options: ICreatePartOptions = { name: "Lame", namedPoints: [junction] };
 * ```
 * @since 0.1.0
 */
export interface ICreatePartOptions extends IIdOptions {
  /** Identifiant (défaut : produit par `createId`). */
  readonly id?: string;
  /** Nom affiché (défaut « Pièce »). */
  readonly name?: string;
  /** Points nommés (défaut : aucun). */
  readonly namedPoints?: readonly INamedPoint[];
  /** Plages de bord (défaut : aucune). */
  readonly edgeRanges?: readonly IEdgeRange[];
  /** Placement (défaut : libre, à l'origine). */
  readonly placement?: Placement;
  /** Pièce verrouillée dans l'éditeur (défaut `false`). */
  readonly locked?: boolean;
  /** Métadonnées (défaut : aucune). */
  readonly metadata?: Readonly<Record<string, unknown>>;
  /** Volume (défaut : aucun, pièce plane). */
  readonly volume?: PartVolume;
  /** Apparence (défaut : aucune, matériaux d'aperçu). */
  readonly appearance?: IPartAppearance;
}

/**
 * Vérifie que des repères ont des noms uniques.
 *
 * @param marks - Points nommés ou plages de bord.
 * @param label - Nature des repères, pour le message.
 * @throws {@link ShapeError} `DUPLICATE_ID` au premier nom répété.
 */
function assertUniqueNames(marks: readonly { readonly name: string }[], label: string): void {
  const seen = new Set<string>();
  for (const { name } of marks) {
    if (seen.has(name)) {
      throw new ShapeError(
        EShapeErrorCode.DUPLICATE_ID,
        `Le nom de ${label} « ${name} » est utilisé plusieurs fois dans la pièce.`,
        { name },
      );
    }
    seen.add(name);
  }
}

/**
 * Champs facultatifs d'une pièce, présents seulement s'ils sont fournis
 * (`exactOptionalPropertyTypes`).
 *
 * @param options - Options de la pièce.
 * @returns Le volume et l'apparence fournis.
 */
function optionalFields({
  volume,
  appearance,
}: ICreatePartOptions): Pick<IPart, "volume" | "appearance"> {
  return {
    ...(volume === undefined ? {} : { volume }),
    ...(appearance === undefined ? {} : { appearance }),
  };
}

/**
 * Crée une pièce à partir d'un contour (coordonnées locales). Les repères ne sont pas
 * confrontés au contour ici : `validateDocument` signale ceux dont l'ancre n'existe pas.
 *
 * @param contour - Contour de la pièce.
 * @param options - Identifiant, nom, repères, placement, verrou, métadonnées et volume.
 * @returns La pièce.
 * @throws {@link ShapeError} `DUPLICATE_ID` si deux points nommés, ou deux plages de bord,
 * portent le même nom.
 * @example
 * ```ts
 * const plate = createPart(createContour(createRectanglePath(vec2(0, 0), 120, 80)), {
 *   name: "Plaque",
 * });
 * ```
 * @since 0.1.0
 */
export function createPart(contour: IContour, options: ICreatePartOptions = {}): IPart {
  const namedPoints = options.namedPoints ?? [];
  const edgeRanges = options.edgeRanges ?? [];
  assertUniqueNames(namedPoints, "point nommé");
  assertUniqueNames(edgeRanges, "plage de bord");
  return {
    id: options.id ?? idGeneratorOf(options)(),
    name: options.name ?? DEFAULT_PART_NAME,
    contour,
    namedPoints,
    edgeRanges,
    placement: options.placement ?? freePlacement(),
    locked: options.locked ?? false,
    metadata: options.metadata ?? {},
    ...optionalFields(options),
  };
}
