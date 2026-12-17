import { useMemo, type ReactElement } from "react";
import { Arrow, Layer, Line, Stage, Text } from "react-konva";

import type { IPart } from "../../document";
import { type IMaterial, resolveMaterial } from "../../material";
import { sectionPart, type IMeshOptions } from "../../mesh";
import type { ILineSegment } from "../../transform";
import type { IVec2 } from "../../vector";
import { DEFAULT_CANVAS_THEME, type ICanvasTheme } from "../canvas-theme";
import {
  sectionLayout,
  sectionThickness,
  type ISectionLayout,
  type ISectionThickness,
} from "../section-layout";

/** Marges autour de la coupe (px) : place des cotes à gauche et à droite. */
const MARGIN: IVec2 = { x: 64, y: 16 };
/** Écart entre la coupe et une flèche de cote (px). */
const DIMENSION_GAP = 10;

/**
 * Propriétés de {@link SectionView}.
 *
 * @example
 * ```tsx
 * const props: ISectionViewProps = { part, line, width: 480, height: 160 };
 * ```
 * @since 0.1.0
 */
export interface ISectionViewProps {
  /** Pièce coupée. */
  readonly part: IPart;
  /** Droite de coupe, dans le repère de la pièce (mm), de longueur non nulle. */
  readonly line: ILineSegment;
  /** Largeur (px). */
  readonly width: number;
  /** Hauteur (px). */
  readonly height: number;
  /** Apparence (défaut : `DEFAULT_CANVAS_THEME`). */
  readonly theme?: ICanvasTheme;
  /** Réglages du maillage coupé. */
  readonly meshOptions?: IMeshOptions;
  /** Affiche les cotes de l'épaisseur maximale et au bord (défaut `true`). */
  readonly showThickness?: boolean;
  /** Texte d'une épaisseur (mm) ; défaut : « 4,5 mm ». */
  readonly formatLength?: (value: number) => string;
  /** Nom accessible (défaut « Coupe de la pièce ») ; les épaisseurs y sont ajoutées. */
  readonly label?: string;
  /**
   * Matériau de la pièce : sa couleur effective remplit la coupe (par exemple
   * `partZoneMaterial(document, part, ESurfaceZone.TOP)`) ; défaut `theme.colors.partFill`.
   */
  readonly material?: IMaterial;
}

/**
 * Épaisseur au format français, en millimètres, deux décimales au plus.
 *
 * @param value - Épaisseur (mm).
 * @returns Le texte.
 */
function defaultFormat(value: number): string {
  return `${String(Number(value.toFixed(2)) + 0).replace(".", ",")} mm`;
}

/**
 * Coupe calculée sans lever : une pièce invalide n'a pas de coupe.
 *
 * @param part - Pièce.
 * @param line - Droite de coupe.
 * @param meshOptions - Réglages du maillage.
 * @returns Les polygones, vides si la coupe est impossible.
 */
function safeSection(
  part: IPart,
  line: ILineSegment,
  meshOptions: IMeshOptions | undefined,
): readonly (readonly IVec2[])[] {
  try {
    return sectionPart(part, line, meshOptions).polygons;
  } catch {
    return [];
  }
}

/**
 * Cote verticale : double flèche et valeur.
 *
 * @param props - Épaisseur, mise en page, côté du texte, thème et format.
 * @returns La cote.
 */
function ThicknessDimension(props: {
  readonly thickness: ISectionThickness;
  readonly layout: ISectionLayout;
  readonly side: -1 | 1;
  readonly theme: ICanvasTheme;
  readonly text: string;
}): ReactElement {
  const { thickness, layout, side, theme } = props;
  const top = layout.toScreen({ x: thickness.x, y: thickness.top });
  const bottom = layout.toScreen({ x: thickness.x, y: thickness.bottom });
  const x = top.x + side * DIMENSION_GAP;
  const color = theme.colors.dimension;
  return (
    <>
      <Arrow
        name="thickness"
        points={[x, top.y, x, bottom.y]}
        pointerAtBeginning
        pointerLength={4}
        pointerWidth={4}
        stroke={color}
        fill={color}
        strokeWidth={1}
      />
      <Text
        text={props.text}
        x={side < 0 ? x - 4 - 120 : x + 4}
        width={120}
        align={side < 0 ? "right" : "left"}
        y={(top.y + bottom.y) / 2 - theme.sizes.fontSize / 2}
        fontSize={theme.sizes.fontSize}
        fontFamily={theme.fontFamily}
        fill={color}
      />
    </>
  );
}

/** Ce que dessine la vue en coupe. */
interface ISectionModel {
  /** Mise en page, absente sans coupe. */
  readonly layout: ISectionLayout | undefined;
  /** Épaisseur au premier bord. */
  readonly edge: ISectionThickness | undefined;
  /** Épaisseur maximale, absente si elle est égale à celle du bord. */
  readonly max: ISectionThickness | undefined;
  /** Nom accessible, épaisseurs comprises. */
  readonly label: string;
}

/**
 * Mise en page, cotes et nom accessible d'une coupe.
 *
 * @param polygons - Polygones de la coupe.
 * @param props - Propriétés de la vue.
 * @param format - Texte d'une épaisseur.
 * @returns Le modèle.
 */
function sectionModel(
  polygons: readonly (readonly IVec2[])[],
  props: ISectionViewProps,
  format: (value: number) => string,
): ISectionModel {
  const label = props.label ?? "Coupe de la pièce";
  if (polygons.length === 0) return { layout: undefined, edge: undefined, max: undefined, label };
  const layout = sectionLayout(polygons, props.width, props.height, MARGIN);
  if (props.showThickness === false) return { layout, edge: undefined, max: undefined, label };
  const { edge, max } = sectionThickness(polygons);
  const size = (value: ISectionThickness | undefined): number =>
    value ? value.top - value.bottom : Number.NaN;
  const distinct = max && !(Math.abs(size(max) - size(edge)) <= 1e-6) ? max : undefined;
  const parts = [
    ...(edge ? [`au bord ${format(size(edge))}`] : []),
    ...(distinct ? [`maximale ${format(size(distinct))}`] : []),
  ];
  return {
    layout,
    edge,
    max: distinct,
    label: parts.length > 0 ? `${label} (épaisseur ${parts.join(", ")})` : label,
  };
}

/**
 * Vue en coupe d'une pièce : section par le plan vertical qui contient `line` (épaisseur,
 * profils de bord, loft), cadrée et à la même échelle sur les deux axes, avec les cotes de
 * l'épaisseur au premier bord rencontré et de l'épaisseur maximale. La coupe vient du maillage
 * de la pièce (`sectionPart`) ; une pièce invalide n'affiche rien.
 *
 * À utiliser à côté de l'éditeur ou du configurateur pour contrôler un profil de bord.
 *
 * @param props - Pièce, droite de coupe, taille, apparence et accessibilité.
 * @returns La vue en coupe.
 * @example
 * ```tsx
 * <SectionView part={blade} line={{ from: vec2(40, -20), to: vec2(40, 30) }} width={480} height={160} />
 * ```
 * @since 0.1.0
 */
export function SectionView(props: ISectionViewProps): ReactElement {
  const { part, line, meshOptions } = props;
  const theme = props.theme ?? DEFAULT_CANVAS_THEME;
  const format = props.formatLength ?? defaultFormat;
  const polygons = useMemo(() => safeSection(part, line, meshOptions), [part, line, meshOptions]);
  const { layout, edge, max, label } = sectionModel(polygons, props, format);
  const fill = props.material ? resolveMaterial(props.material).color : theme.colors.partFill;
  return (
    <div role="img" aria-label={label}>
      <Stage width={props.width} height={props.height}>
        <Layer listening={false}>
          {layout
            ? polygons.map((polygon, index) => (
                <Line
                  key={index}
                  name="section"
                  points={polygon.flatMap((point) => {
                    const { x, y } = layout.toScreen(point);
                    return [x, y];
                  })}
                  closed
                  fill={fill}
                  stroke={theme.colors.part}
                  strokeWidth={theme.sizes.strokeWidth}
                />
              ))
            : null}
          {layout && edge ? (
            <ThicknessDimension
              thickness={edge}
              layout={layout}
              side={-1}
              theme={theme}
              text={format(edge.top - edge.bottom)}
            />
          ) : null}
          {layout && max ? (
            <ThicknessDimension
              thickness={max}
              layout={layout}
              side={1}
              theme={theme}
              text={format(max.top - max.bottom)}
            />
          ) : null}
        </Layer>
      </Stage>
    </div>
  );
}
