import type Konva from "konva";
import type { ReactNode } from "react";
import { Circle, Group, Line, Rect, Shape, Text } from "react-konva";

import type { IDimensionArrow } from "../../dimension";
import type { IAnchor } from "../../path";
import { EIssueSeverity } from "../../validate";
import { type IVec2, vec2Add, vec2Perp, vec2Scale } from "../../vector";
import type {
  IAnchorRenderProps,
  ICanvasRenderers,
  IDimensionRenderProps,
  IGuideRenderProps,
  IHandleRenderProps,
  IIssueRenderProps,
  IPartRenderProps,
} from "../canvas-renderers";
import type { ICanvasTheme } from "../canvas-theme";
import { traceContour } from "../trace-contour";

/** Largeur de la boîte d'un texte de cote, centrée sur sa position (pixels). */
const TEXT_BOX = 400;

/**
 * Couleur du contour d'une pièce selon son état.
 *
 * @param props - Données du rendu.
 * @returns La couleur.
 */
function partStroke({ part, selected, hovered, theme }: IPartRenderProps): string {
  if (selected) return theme.colors.selection;
  if (hovered) return theme.colors.hover;
  return part.locked ? theme.colors.partLocked : theme.colors.part;
}

/**
 * Remplissage d'une pièce : carte de couleur du matériau, répétée tous les `textureSize` mm
 * dans le repère de la pièce (comme en 3D) ; sinon couleur du matériau, ou du thème.
 *
 * Le motif est posé en coordonnées du document : origine et rotation suivent le placement de
 * la pièce, et l'échelle verticale est retournée car le repère du document a y vers le haut
 * (l'image apparaît à l'endroit).
 *
 * @param props - Données du rendu.
 * @returns Les propriétés de remplissage de la forme.
 */
function partFillConfig({ fill, matrix, theme }: IPartRenderProps): Konva.ShapeConfig {
  if (fill?.image === undefined) return { fill: fill?.color ?? theme.colors.partFill };
  const { image, textureSize, textureRotation } = fill;
  const angle = Math.atan2(matrix.b, matrix.a) + textureRotation;
  return {
    fillPriority: "pattern",
    fillPatternImage: image,
    fillPatternRepeat: "repeat",
    fillPatternX: matrix.e,
    fillPatternY: matrix.f,
    fillPatternRotation: (angle * 180) / Math.PI,
    fillPatternScaleX: textureSize / image.width,
    fillPatternScaleY: -textureSize / image.height,
  };
}

/** Couleur neutre de la multiplication : elle laisse la carte de couleur inchangée. */
const NEUTRAL_TINT = "#ffffff";

/**
 * Couleur à multiplier à la carte de couleur d'une pièce texturée, comme le fait la 3D
 * (`toThreeMaterial`) : la couleur de base teintée du matériau. Rien sans carte, ni pour le
 * blanc, neutre.
 *
 * @param props - Données du rendu.
 * @returns La couleur, ou `undefined`.
 */
function textureTint({ fill }: IPartRenderProps): string | undefined {
  if (fill?.image === undefined || fill.color.toLowerCase() === NEUTRAL_TINT) return undefined;
  return fill.color;
}

/**
 * Remplit le tracé courant de la carte de couleur, multipliée par la couleur du matériau
 * (opération `multiply` : sur la carte opaque, le résultat est le produit des deux), puis
 * trace le contour par-dessus, pour que le trait garde sa couleur.
 *
 * @param context - Contexte Konva, tracé en cours.
 * @param shape - Forme dessinée.
 * @param tint - Couleur multipliée.
 */
function fillTinted(context: Konva.Context, shape: Konva.Shape, tint: string): void {
  context.fillShape(shape);
  context.save();
  context.setAttr("globalCompositeOperation", "multiply");
  context.setAttr("fillStyle", tint);
  context.fill("evenodd");
  context.restore();
  context.strokeShape(shape);
}

/**
 * Pièce : contour et trous en Bézier natives, remplissage `evenodd` (matériau de la pièce ou
 * thème ; carte de couleur multipliée par la couleur du matériau), en coordonnées du document
 * (épaisseur de trait constante à l'écran).
 *
 * @param props - Données du rendu.
 * @returns Le nœud.
 */
function renderPart(props: IPartRenderProps): ReactNode {
  const { part, matrix, selected, theme } = props;
  const tint = textureTint(props);
  const draw = (context: Konva.Context, shape: Konva.Shape): void => {
    context.beginPath();
    traceContour(context, part.contour, matrix);
    if (tint === undefined) context.fillStrokeShape(shape);
    else fillTinted(context, shape, tint);
  };
  return (
    <Shape
      key={part.id}
      name="part"
      id={part.id}
      sceneFunc={draw}
      {...partFillConfig(props)}
      fillRule="evenodd"
      stroke={partStroke(props)}
      strokeWidth={selected ? theme.sizes.selectionWidth : theme.sizes.strokeWidth}
      strokeScaleEnabled={false}
      perfectDrawEnabled={false}
      listening={false}
    />
  );
}

/**
 * Remplissage d'une ancre : sélection, verrou (couleur des pièces verrouillées) ou neutre.
 *
 * @param anchor - Ancre.
 * @param selected - Ancre sélectionnée.
 * @param theme - Thème.
 * @returns La couleur.
 */
function anchorFill(anchor: IAnchor, selected: boolean, theme: ICanvasTheme): string {
  if (selected) return theme.colors.selection;
  return anchor.locked ? theme.colors.partLocked : theme.colors.anchorFill;
}

/**
 * Ancre : carré centré, plein de la couleur de sélection si elle est sélectionnée, de
 * la couleur des pièces verrouillées si elle est verrouillée.
 *
 * @param props - Données du rendu.
 * @returns Le nœud.
 */
function renderAnchor({
  partId,
  anchor,
  position,
  selected,
  hovered,
  theme,
}: IAnchorRenderProps): ReactNode {
  const size = theme.sizes.anchor;
  return (
    <Rect
      key={`${partId}/${anchor.id}`}
      name="anchor"
      x={position.x - size / 2}
      y={position.y - size / 2}
      width={size}
      height={size}
      fill={anchorFill(anchor, selected, theme)}
      stroke={hovered ? theme.colors.hover : theme.colors.anchor}
      strokeWidth={1}
      listening={false}
    />
  );
}

/**
 * Poignée : trait depuis l'ancre et disque à l'extrémité.
 *
 * @param props - Données du rendu.
 * @returns Le nœud.
 */
function renderHandle({
  partId,
  anchorId,
  side,
  from,
  to,
  selected,
  hovered,
  theme,
}: IHandleRenderProps): ReactNode {
  return (
    <Group key={`${partId}/${anchorId}/${side}`} name="handle" listening={false}>
      <Line points={[from.x, from.y, to.x, to.y]} stroke={theme.colors.handle} strokeWidth={1} />
      <Circle
        x={to.x}
        y={to.y}
        radius={theme.sizes.handle / 2}
        fill={selected ? theme.colors.selection : theme.colors.anchorFill}
        stroke={hovered ? theme.colors.hover : theme.colors.handle}
        strokeWidth={1}
      />
    </Group>
  );
}

/**
 * Points d'une flèche pleine dont la pointe est `tip`.
 *
 * @param arrow - Flèche (direction unitaire vers la pointe).
 * @param length - Longueur (pixels).
 * @returns Les points du triangle, à plat.
 */
function arrowPoints({ tip, direction }: IDimensionArrow, length: number): number[] {
  const base = vec2Add(tip, vec2Scale(direction, -length));
  const side = vec2Scale(vec2Perp(direction), length * 0.35);
  const points: IVec2[] = [tip, vec2Add(base, side), vec2Add(base, vec2Scale(side, -1))];
  return points.flatMap(({ x, y }) => [x, y]);
}

/**
 * Cote : lignes d'attache, ligne de cote, flèches et texte au-dessus de la ligne.
 *
 * @param props - Données du rendu.
 * @returns Le nœud.
 */
function renderDimension({ dimension, geometry, text, theme }: IDimensionRenderProps): ReactNode {
  const color = theme.colors.dimension;
  const lines = [...geometry.extensionLines, geometry.line];
  const { fontSize } = theme.sizes;
  return (
    <Group key={dimension.id} name="dimension" listening={false}>
      {lines.map(([from, to], index) => (
        <Line key={index} points={[from.x, from.y, to.x, to.y]} stroke={color} strokeWidth={1} />
      ))}
      {geometry.arrows.map((arrow, index) => (
        <Line
          key={`arrow-${String(index)}`}
          points={arrowPoints(arrow, fontSize * 0.8)}
          closed
          fill={color}
        />
      ))}
      <Text
        x={geometry.textPosition.x}
        y={geometry.textPosition.y}
        rotation={(geometry.textAngle * 180) / Math.PI}
        width={TEXT_BOX}
        offsetX={TEXT_BOX / 2}
        offsetY={fontSize + 2}
        align="center"
        text={text}
        fontSize={fontSize}
        fontFamily={theme.fontFamily}
        fill={color}
      />
    </Group>
  );
}

/**
 * Aide d'aimantation : cercle sur une cible ponctuelle, trait pointillé sinon.
 *
 * @param props - Données du rendu.
 * @returns Le nœud.
 */
function renderGuide({ guide, from, to, theme }: IGuideRenderProps): ReactNode {
  const key = `${guide.kind}:${String(from.x)},${String(from.y)}:${String(to.x)},${String(to.y)}`;
  const color = theme.colors.guide;
  if (from.x === to.x && from.y === to.y) {
    return (
      <Circle
        key={key}
        name="guide"
        x={from.x}
        y={from.y}
        radius={5}
        stroke={color}
        strokeWidth={1.5}
        listening={false}
      />
    );
  }
  return (
    <Line
      key={key}
      name="guide"
      points={[from.x, from.y, to.x, to.y]}
      stroke={color}
      strokeWidth={1}
      dash={[4, 4]}
      listening={false}
    />
  );
}

/**
 * Problème : anneau de la couleur de sa gravité.
 *
 * @param props - Données du rendu.
 * @returns Le nœud.
 */
function renderIssue({ issue, position, theme }: IIssueRenderProps): ReactNode {
  const color = issue.severity === EIssueSeverity.ERROR ? theme.colors.error : theme.colors.warning;
  const key = `${issue.partId}:${issue.code}:${String(position.x)},${String(position.y)}`;
  return (
    <Circle
      key={key}
      name="issue"
      x={position.x}
      y={position.y}
      radius={7}
      stroke={color}
      strokeWidth={2}
      listening={false}
    />
  );
}

/**
 * Rendus par défaut de chaque élément du canevas.
 *
 * @internal
 */
export const DEFAULT_RENDERERS: Required<ICanvasRenderers> = {
  part: renderPart,
  anchor: renderAnchor,
  handle: renderHandle,
  dimension: renderDimension,
  guide: renderGuide,
  issue: renderIssue,
};
