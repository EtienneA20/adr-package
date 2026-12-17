import type { ReactNode } from "react";

import type { IDimensionGeometry } from "../../dimension";
import type { Dimension, IDocumentIssue, IPart } from "../../document";
import type { EHandleSide } from "../../edit";
import type { IAnchor } from "../../path";
import type { ISnapGuide } from "../../snap";
import type { IMatrix2D } from "../../transform";
import type { IVec2 } from "../../vector";
import type { ICanvasTheme } from "../canvas-theme";

/**
 * Remplissage d'une pièce par le matériau de sa face haute (`resolveMaterial`) : couleur
 * effective et, une fois chargée, carte de couleur à l'échelle réelle. Le rendu par défaut
 * multiplie la carte par la couleur, comme la 3D.
 *
 * @example
 * ```tsx
 * const fillOf = ({ fill, theme }: IPartRenderProps) => fill?.color ?? theme.colors.partFill;
 * ```
 * @since 0.1.0
 */
export interface IPartFill {
  /** Couleur effective du matériau, `#rrggbb` (teinte appliquée). */
  readonly color: string;
  /** Carte de couleur, présente une fois l'image chargée. */
  readonly image?: HTMLImageElement;
  /** Côté d'une répétition de la carte (mm). */
  readonly textureSize: number;
  /** Rotation de la carte dans le repère de la pièce (radians). */
  readonly textureRotation: number;
}

/**
 * Données du rendu d'une pièce. Le rendu est placé dans un groupe en **coordonnées du
 * document** (mm, y vers le haut) : il ne se refait pas quand la vue défile ou zoome. Les
 * épaisseurs de trait se donnent en pixels avec `strokeScaleEnabled={false}`.
 *
 * @example
 * ```tsx
 * const part = ({ part, matrix, theme }: IPartRenderProps) => <MyPart key={part.id} part={part} matrix={matrix} />;
 * ```
 * @since 0.1.0
 */
export interface IPartRenderProps {
  /** Pièce. */
  readonly part: IPart;
  /** Placement de la pièce (repère de la pièce → document). */
  readonly matrix: IMatrix2D;
  /** Vrai si la pièce entière est sélectionnée. */
  readonly selected: boolean;
  /** Vrai si la pièce est survolée. */
  readonly hovered: boolean;
  /** Thème. */
  readonly theme: ICanvasTheme;
  /** Remplissage par le matériau de la pièce ; absent : sans matériau ou matériaux masqués. */
  readonly fill?: IPartFill;
}

/**
 * Données du rendu d'une ancre (pixels de l'écran).
 *
 * @example
 * ```tsx
 * const anchor = ({ position, selected }: IAnchorRenderProps) => <Circle x={position.x} y={position.y} radius={selected ? 5 : 3} />;
 * ```
 * @since 0.1.0
 */
export interface IAnchorRenderProps {
  /** Pièce de l'ancre. */
  readonly partId: string;
  /** Ancre (coordonnées de la pièce). */
  readonly anchor: IAnchor;
  /** Position à l'écran (pixels). */
  readonly position: IVec2;
  /** Vrai si l'ancre est sélectionnée. */
  readonly selected: boolean;
  /** Vrai si l'ancre est survolée. */
  readonly hovered: boolean;
  /** Thème. */
  readonly theme: ICanvasTheme;
}

/**
 * Données du rendu d'une poignée (pixels de l'écran).
 *
 * @example
 * ```tsx
 * const handle = ({ from, to }: IHandleRenderProps) => <Line points={[from.x, from.y, to.x, to.y]} stroke="gray" />;
 * ```
 * @since 0.1.0
 */
export interface IHandleRenderProps {
  /** Pièce de l'ancre. */
  readonly partId: string;
  /** Ancre de la poignée. */
  readonly anchorId: string;
  /** Côté de la poignée. */
  readonly side: EHandleSide;
  /** Position de l'ancre à l'écran. */
  readonly from: IVec2;
  /** Extrémité de la poignée à l'écran. */
  readonly to: IVec2;
  /** Vrai si la poignée est sélectionnée. */
  readonly selected: boolean;
  /** Vrai si la poignée est survolée. */
  readonly hovered: boolean;
  /** Thème. */
  readonly theme: ICanvasTheme;
}

/**
 * Données du rendu d'une cote : sa géométrie déjà convertie en pixels de l'écran (y vers le
 * bas, `textAngle` en radians dans le sens de l'écran, toujours lisible) et son texte.
 *
 * @example
 * ```tsx
 * const dimension = ({ geometry, text }: IDimensionRenderProps) => <Text x={geometry.textPosition.x} y={geometry.textPosition.y} text={text} />;
 * ```
 * @since 0.1.0
 */
export interface IDimensionRenderProps {
  /** Cote. */
  readonly dimension: Dimension;
  /** Géométrie à l'écran ; `value` reste en mm. */
  readonly geometry: IDimensionGeometry;
  /** Texte affiché (« Largeur : 120 mm »). */
  readonly text: string;
  /** Thème. */
  readonly theme: ICanvasTheme;
}

/**
 * Données du rendu d'une aide d'aimantation (pixels de l'écran).
 *
 * @example
 * ```tsx
 * const guide = ({ from, to }: IGuideRenderProps) => <Line points={[from.x, from.y, to.x, to.y]} dash={[4, 4]} stroke="orange" />;
 * ```
 * @since 0.1.0
 */
export interface IGuideRenderProps {
  /** Aide (coordonnées du document). */
  readonly guide: ISnapGuide;
  /** Début à l'écran. */
  readonly from: IVec2;
  /** Fin à l'écran (égale au début pour une cible ponctuelle). */
  readonly to: IVec2;
  /** Thème. */
  readonly theme: ICanvasTheme;
}

/**
 * Données du rendu d'un problème de validation localisé.
 *
 * @example
 * ```tsx
 * const issue = ({ position, issue }: IIssueRenderProps) => <Circle x={position.x} y={position.y} radius={6} stroke={issue.severity === "error" ? "red" : "orange"} />;
 * ```
 * @since 0.1.0
 */
export interface IIssueRenderProps {
  /** Problème. */
  readonly issue: IDocumentIssue;
  /** Position à l'écran. */
  readonly position: IVec2;
  /** Thème. */
  readonly theme: ICanvasTheme;
}

/**
 * Rendus substituables du canevas : chaque fonction reçoit l'élément, son état et le thème, et
 * renvoie des nœuds react-konva (avec une `key`). Un rendu absent garde celui par défaut.
 *
 * @example
 * ```tsx
 * <ShapeCanvas renderers={{ anchor: ({ position, partId, anchor }) => <Star key={`${partId}/${anchor.id}`} x={position.x} y={position.y} numPoints={5} innerRadius={2} outerRadius={5} fill="gold" /> }} />;
 * ```
 * @since 0.1.0
 */
export interface ICanvasRenderers {
  /** Pièce (coordonnées du document). */
  readonly part?: (props: IPartRenderProps) => ReactNode;
  /** Ancre. */
  readonly anchor?: (props: IAnchorRenderProps) => ReactNode;
  /** Poignée. */
  readonly handle?: (props: IHandleRenderProps) => ReactNode;
  /** Cote. */
  readonly dimension?: (props: IDimensionRenderProps) => ReactNode;
  /** Aide d'aimantation. */
  readonly guide?: (props: IGuideRenderProps) => ReactNode;
  /** Problème de validation. */
  readonly issue?: (props: IIssueRenderProps) => ReactNode;
}
