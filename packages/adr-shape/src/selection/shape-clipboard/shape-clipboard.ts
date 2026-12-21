import { valueOf } from "../../assert";
import { EShapeCommandType, type ShapeCommand } from "../../command";
import type { IIdOptions } from "../../create";
import {
  type IFreePlacement,
  type IPart,
  type IShapeDocument,
  resolvePlacements,
} from "../../document";
import { idGeneratorOf } from "../../id";
import type { IMaterial } from "../../material";
import { type IVec2, vec2, vec2Add } from "../../vector";
import { batchOf } from "../batch-of";
import { freeEquivalent } from "../free-equivalent";
import { ESelectionKind } from "../selection-kind";
import type { Selection } from "../selection-model";

/** Décalage par défaut des pièces collées (mm) : visibles à côté de l'original. */
const DEFAULT_PASTE_OFFSET = vec2(10, -10);

/**
 * Pièces copiées, indépendantes de leur document d'origine et sérialisables en JSON
 * (presse-papiers du système, autre onglet).
 *
 * @example
 * ```ts
 * const clipboard: IShapeClipboard | undefined = copySelection(document, selection);
 * ```
 * @since 0.2.0
 */
export interface IShapeClipboard {
  /** Pièces, placées librement là où elles étaient dessinées. */
  readonly parts: readonly (IPart & { readonly placement: IFreePlacement })[];
  /** Matériaux qu'elles utilisent. */
  readonly materials: readonly IMaterial[];
}

/**
 * Options de `pasteCommand`.
 *
 * @example
 * ```ts
 * const options: IPasteOptions = { offset: vec2(0, 0) }; // coller sur place
 * ```
 * @since 0.2.0
 */
export interface IPasteOptions extends IIdOptions {
  /** Décalage des pièces collées (mm, défaut (10, -10)). */
  readonly offset?: IVec2;
}

/**
 * Matériaux désignés par l'apparence d'une pièce.
 *
 * @param part - Pièce.
 * @returns Les identifiants.
 */
function materialIds({ appearance }: IPart): readonly (string | undefined)[] {
  if (!appearance) return [];
  const { materialId, zoneMaterials, patterns } = appearance;
  return [materialId, ...Object.values(zoneMaterials), ...patterns.map((each) => each.materialId)];
}

/**
 * Copie les pièces sélectionnées (verrouillées comprises), avec leurs matériaux. Les ancres, les
 * segments et les poignées sélectionnés sont ignorés, comme les cotes.
 *
 * @param document - Document.
 * @param selection - Sélection.
 * @returns Les pièces copiées, ou `undefined` sans pièce sélectionnée.
 * @throws {@link ShapeError} Voir `resolvePlacements`.
 * @example
 * ```ts
 * const clipboard = copySelection(document, selection); // Ctrl+C
 * const command = clipboard && pasteCommand(document, clipboard); // Ctrl+V
 * ```
 * @since 0.2.0
 */
export function copySelection(
  document: IShapeDocument,
  selection: Selection,
): IShapeClipboard | undefined {
  const matrices = resolvePlacements(document);
  const selected = new Set(
    selection.flatMap((item) => (item.kind === ESelectionKind.PART ? [item.partId] : [])),
  );
  const parts = document.parts
    .filter(({ id }) => selected.has(id))
    .map((part) => ({ ...part, placement: freeEquivalent(valueOf(matrices, part.id)) }));
  if (parts.length === 0) return undefined;
  const used = new Set(parts.flatMap(materialIds));
  return { parts, materials: document.materials.filter(({ id }) => used.has(id)) };
}

/**
 * Commande qui colle des pièces copiées à la fin du document : nouveaux identifiants, pièces
 * déverrouillées et décalées. Les matériaux absents du document sont ajoutés ; un matériau de
 * même identifiant déjà présent est gardé tel quel.
 *
 * @param document - Document qui reçoit les pièces.
 * @param clipboard - Pièces copiées par `copySelection`.
 * @param options - Décalage et générateur d'identifiants.
 * @returns La commande (un `BATCH` s'il y en a plusieurs), ou `undefined` sans pièce.
 * @example
 * ```ts
 * const command = pasteCommand(document, clipboard, { offset: vec2(20, 0) });
 * if (command) state = execute(state, command);
 * ```
 * @since 0.2.0
 */
export function pasteCommand(
  document: IShapeDocument,
  clipboard: IShapeClipboard,
  options: IPasteOptions = {},
): ShapeCommand | undefined {
  const createId = idGeneratorOf(options);
  const offset = options.offset ?? DEFAULT_PASTE_OFFSET;
  const known = new Set(document.materials.map(({ id }) => id));
  const materials = clipboard.materials
    .filter(({ id }) => !known.has(id))
    .map((material): ShapeCommand => ({ type: EShapeCommandType.SET_MATERIAL, material }));
  const parts = clipboard.parts.map((part): ShapeCommand => {
    const { placement } = part;
    const position = vec2Add(placement.position, offset);
    return {
      type: EShapeCommandType.ADD_PART,
      part: { ...part, id: createId(), locked: false, placement: { ...placement, position } },
    };
  });
  return batchOf([...materials, ...parts]);
}
