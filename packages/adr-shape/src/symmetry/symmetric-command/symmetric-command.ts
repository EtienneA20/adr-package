import { defined, itemAt } from "../../assert";
import {
  EShapeCommandType,
  type IChamferCornerCommand,
  type IFilletCornerCommand,
  type IMoveAnchorCommand,
  type IRemoveAnchorCommand,
  type ISetAnchorKindCommand,
  type ISetHandleCommand,
  type ShapeCommand,
} from "../../command";
import type { IPart, IShapeDocument } from "../../document";
import { EHandleSide } from "../../edit";
import { anchorIndex, EAnchorKind, findPathOfAnchor, type IAnchor } from "../../path";
import { applyToPoint, applyToVector, type IMatrix2D, mirrorMatrix } from "../../transform";
import { DEFAULT_SYMMETRY_TOLERANCE } from "../../units";
import { vec2Add, vec2Scale, vec2Sub } from "../../vector";
import { mirrorPartner } from "../mirror-partner";
import type { ISymmetryAxis } from "../symmetry-axis";

/** Commandes d'ancre reportées sur la partenaire. */
type AnchorCommand =
  | IMoveAnchorCommand
  | ISetHandleCommand
  | ISetAnchorKindCommand
  | IRemoveAnchorCommand
  | IFilletCornerCommand
  | IChamferCornerCommand;

const MIRRORED_TYPES: ReadonlySet<ShapeCommand["type"]> = new Set([
  EShapeCommandType.MOVE_ANCHOR,
  EShapeCommandType.SET_HANDLE,
  EShapeCommandType.SET_ANCHOR_KIND,
  EShapeCommandType.REMOVE_ANCHOR,
  EShapeCommandType.FILLET_CORNER,
  EShapeCommandType.CHAMFER_CORNER,
]);

/** Pièce, axe et cibles déjà servies pendant la construction d'une commande symétrique. */
interface IMirrorContext {
  readonly symmetry: ISymmetryAxis;
  readonly part: IPart;
  readonly matrix: IMatrix2D;
  readonly tolerance: number;
  /** Cibles (type, ancre, côté) déjà modifiées : la première commande d'une paire l'emporte. */
  readonly claimed: Set<string>;
}

/**
 * Commandes élémentaires d'une commande (les lots sont dépliés, récursivement).
 *
 * @param command - Commande.
 * @returns Les commandes élémentaires, dans l'ordre d'application.
 */
function flatten(command: ShapeCommand): ShapeCommand[] {
  return command.type === EShapeCommandType.BATCH ? command.commands.flatMap(flatten) : [command];
}

/**
 * Indique si une commande modifie une ancre de la pièce symétrique.
 *
 * @param command - Commande.
 * @param partId - Pièce symétrique.
 * @returns `true` pour une commande d'ancre de cette pièce.
 */
function isAnchorCommand(command: ShapeCommand, partId: string): command is AnchorCommand {
  return MIRRORED_TYPES.has(command.type) && (command as AnchorCommand).partId === partId;
}

/**
 * Clé de la cible d'une commande d'ancre.
 *
 * @param type - Type de commande.
 * @param anchorId - Ancre.
 * @param side - Côté, pour une poignée.
 * @returns La clé.
 */
function targetKey(type: AnchorCommand["type"], anchorId: string, side?: EHandleSide): string {
  return JSON.stringify([type, anchorId, side ?? null]);
}

/**
 * Partenaire modifiable d'une ancre : absente si elle n'existe pas ou si elle est verrouillée.
 *
 * @param context - Contexte.
 * @param anchorId - Ancre modifiée.
 * @returns La partenaire (l'ancre elle-même si elle est sur l'axe), ou `undefined`.
 */
function partnerOf(context: IMirrorContext, anchorId: string): IAnchor | undefined {
  const { contour } = context.part;
  const id = mirrorPartner(contour, anchorId, context.symmetry.axis, context.tolerance);
  if (id === undefined) return undefined;
  const path = defined(findPathOfAnchor(contour, id), "tracé de la partenaire");
  const partner = itemAt(path.anchors, anchorIndex(path, id));
  return partner.locked ? undefined : partner;
}

/**
 * Déplacement d'une ancre et de sa partenaire (position miroir) ; une ancre sur l'axe y reste
 * (projection du point visé sur l'axe).
 *
 * @param command - Déplacement demandé.
 * @param context - Contexte.
 * @returns Les commandes.
 */
function mirrorMove(command: IMoveAnchorCommand, context: IMirrorContext): ShapeCommand[] {
  const partner = partnerOf(context, command.anchorId);
  if (!partner) return [command];
  const target = applyToPoint(context.matrix, command.position);
  if (partner.id === command.anchorId) {
    return [{ ...command, position: vec2Scale(vec2Add(command.position, target), 0.5) }];
  }
  context.claimed.add(targetKey(command.type, partner.id));
  return [command, { ...command, anchorId: partner.id, position: target }];
}

/**
 * Poignée d'une ancre et poignée opposée de sa partenaire (le miroir inverse le sens de
 * parcours : la poignée sortante d'une ancre répond à la poignée entrante de l'autre). Sur
 * l'axe, une ancre lisse garde une tangente perpendiculaire à l'axe, une ancre en coin des
 * poignées symétriques l'une de l'autre.
 *
 * @param command - Poignée demandée.
 * @param context - Contexte.
 * @returns Les commandes.
 */
function mirrorHandle(command: ISetHandleCommand, context: IMirrorContext): ShapeCommand[] {
  const partner = partnerOf(context, command.anchorId);
  if (!partner) return [command];
  const side = command.side === EHandleSide.IN ? EHandleSide.OUT : EHandleSide.IN;
  context.claimed.add(targetKey(command.type, partner.id, side));
  if (partner.id !== command.anchorId) {
    const handle = applyToVector(context.matrix, command.handle);
    return [command, { ...command, anchorId: partner.id, side, handle }];
  }
  const free = partner.kind === EAnchorKind.CORNER || partner.kind === EAnchorKind.SHARP;
  // Composante perpendiculaire à l'axe : le miroir la retourne et garde la composante parallèle.
  const handle = free
    ? command.handle
    : vec2Scale(vec2Sub(command.handle, applyToVector(context.matrix, command.handle)), 0.5);
  return [
    { ...command, handle },
    { ...command, side, handle: applyToVector(context.matrix, handle) },
  ];
}

/**
 * Type, suppression, congé ou chanfrein d'une ancre, répété sur sa partenaire.
 *
 * @param command - Commande demandée.
 * @param context - Contexte.
 * @returns Les commandes.
 */
function mirrorSame(
  command: Exclude<AnchorCommand, IMoveAnchorCommand | ISetHandleCommand>,
  context: IMirrorContext,
): ShapeCommand[] {
  const partner = partnerOf(context, command.anchorId);
  if (!partner || partner.id === command.anchorId) return [command];
  context.claimed.add(targetKey(command.type, partner.id));
  return [command, { ...command, anchorId: partner.id }];
}

/**
 * Commande élémentaire et ses reports.
 *
 * @param command - Commande.
 * @param context - Contexte.
 * @returns Les commandes (aucune si sa cible a déjà été modifiée par le report d'une autre).
 */
function mirrorOne(command: ShapeCommand, context: IMirrorContext): ShapeCommand[] {
  if (!isAnchorCommand(command, context.part.id)) return [command];
  const side = command.type === EShapeCommandType.SET_HANDLE ? command.side : undefined;
  const key = targetKey(command.type, command.anchorId, side);
  if (context.claimed.has(key)) return [];
  context.claimed.add(key);
  if (!findPathOfAnchor(context.part.contour, command.anchorId)) return [command];
  if (command.type === EShapeCommandType.MOVE_ANCHOR) return mirrorMove(command, context);
  if (command.type === EShapeCommandType.SET_HANDLE) return mirrorHandle(command, context);
  return mirrorSame(command, context);
}

/**
 * Complète une commande pour l'édition symétrique : chaque déplacement d'ancre, poignée,
 * changement de type, suppression, congé ou chanfrein de la pièce symétrique est reporté sur
 * l'ancre partenaire ({@link mirrorPartner}), une ancre posée sur l'axe y reste. Dans un lot, la
 * première commande d'une paire l'emporte : sa partenaire suit, sa propre commande est
 * ignorée. Les autres commandes, les ancres sans partenaire et les partenaires verrouillées
 * sont laissées telles quelles ; une insertion d'ancre n'est pas reportée.
 *
 * À appeler juste avant `execute` (le store de `/react` le fait quand l'axe est actif) : le
 * résultat forme une seule entrée d'historique.
 *
 * @param document - Document avant la commande.
 * @param command - Commande demandée.
 * @param symmetry - Axe actif.
 * @param tolerance - Écart maximal pour apparier deux ancres (mm). Par défaut
 * {@link DEFAULT_SYMMETRY_TOLERANCE}.
 * @returns La commande complétée (un `BATCH` si des reports s'ajoutent), ou `command` elle-même
 * si rien n'est à reporter.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la direction de l'axe est nulle.
 * @example
 * ```ts
 * const symmetry = { partId: "corps", axis: { point: vec2(0, 0), direction: vec2(0, 1) } };
 * const move = { type: EShapeCommandType.MOVE_ANCHOR, partId: "corps", anchorId: "a2", position: vec2(12, 30) };
 * state = execute(state, symmetricCommand(state.document, move, symmetry));
 * ```
 * @since 0.1.0
 */
export function symmetricCommand(
  document: IShapeDocument,
  command: ShapeCommand,
  symmetry: ISymmetryAxis,
  tolerance: number = DEFAULT_SYMMETRY_TOLERANCE,
): ShapeCommand {
  const matrix = mirrorMatrix(symmetry.axis);
  const part = document.parts.find(({ id }) => id === symmetry.partId);
  const commands = flatten(command);
  if (!part || !commands.some((each) => isAnchorCommand(each, part.id))) return command;
  const context: IMirrorContext = { symmetry, part, matrix, tolerance, claimed: new Set() };
  const result = commands.flatMap((each) => mirrorOne(each, context));
  if (result.length === 1) return itemAt(result, 0);
  return { type: EShapeCommandType.BATCH, commands: result };
}
