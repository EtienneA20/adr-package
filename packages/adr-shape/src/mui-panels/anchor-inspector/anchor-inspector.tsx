import { FormControlLabel, MenuItem, Stack, Switch, TextField, Typography } from "@mui/material";
import { type ReactElement, useId } from "react";

import { EShapeCommandType, type ShapeCommand } from "../../command";
import type { IPart } from "../../document";
import { EHandleSide } from "../../edit";
import { NumberField, useExecuteSafely, PanelSection } from "../../mui-shared";
import { type IShapePanelProps, useShapeUiLocale } from "../../mui-theme";
import { EAnchorKind, findPathOfAnchor, type IAnchor } from "../../path";
import { useSelection, useShapeDocument } from "../../react";
import { ESelectionKind, type Selection } from "../../selection";
import { degreesToRadians, type ELengthUnit, radiansToDegrees } from "../../units";
import { vec2, vec2Angle, vec2Length, type IVec2 } from "../../vector";
import { CornerFields } from "../corner-fields";
import { HoleFields } from "../hole-fields";

/** Ancre inspectée et sa pièce. */
interface IInspectedAnchor {
  readonly part: IPart;
  readonly anchor: IAnchor;
}

/**
 * Ancre visée par une sélection d'un seul élément (l'ancre, ou l'une de ses poignées).
 *
 * @param parts - Pièces du document.
 * @param selection - Sélection courante.
 * @returns L'ancre et sa pièce, ou `undefined`.
 */
function inspectedAnchor(
  parts: readonly IPart[],
  selection: Selection,
): IInspectedAnchor | undefined {
  const [item] = selection;
  if (selection.length !== 1 || !item || item.kind === ESelectionKind.PART) return undefined;
  const part = parts.find((candidate) => candidate.id === item.partId);
  const path = part && findPathOfAnchor(part.contour, item.anchorId);
  const anchor = path?.anchors.find((candidate) => candidate.id === item.anchorId);
  return part && anchor ? { part, anchor } : undefined;
}

/** Props des champs d'une poignée. */
interface IHandleFieldsProps {
  readonly title: string;
  readonly handle: IVec2;
  readonly unit: ELengthUnit;
  readonly disabled: boolean;
  readonly onCommit: (handle: IVec2) => void;
}

/**
 * Longueur et angle d'une poignée : la forme polaire se lit mieux que deux composantes.
 *
 * @param props - Poignée, unité et validation.
 * @returns Le groupe de champs, nommé par son titre.
 */
function HandleFields({
  title,
  handle,
  unit,
  disabled,
  onCommit,
}: IHandleFieldsProps): ReactElement {
  const locale = useShapeUiLocale();
  const id = useId();
  const length = vec2Length(handle);
  const angle = radiansToDegrees(vec2Angle(handle));
  const polar = (nextLength: number, nextAngle: number): IVec2 => {
    const radians = degreesToRadians(nextAngle);
    return vec2(nextLength * Math.cos(radians), nextLength * Math.sin(radians));
  };
  return (
    <Stack role="group" aria-labelledby={id} spacing={1}>
      <Typography id={id} variant="caption" color="text.secondary">
        {title}
      </Typography>
      <Stack direction="row" spacing={1}>
        <NumberField
          label={locale.anchor.length}
          value={length}
          unit={unit}
          min={0}
          disabled={disabled}
          onCommit={(value) => {
            onCommit(polar(value, angle));
          }}
        />
        <NumberField
          label={locale.anchor.angle}
          value={angle}
          decimals={1}
          disabled={disabled}
          onCommit={(value) => {
            onCommit(polar(length, value));
          }}
        />
      </Stack>
    </Stack>
  );
}

/**
 * Panneau de saisie d'une ancre sélectionnée : position X / Y (repère de sa pièce, unité
 * d'affichage du document), type (coin, lisse, symétrique, vif), verrou, et pour une ancre
 * courbe la longueur et l'angle de chaque poignée. Un coin s'arrondit ou se chanfreine, et une
 * ancre de trou répète ce trou en série. Chaque champ valide à la sortie ou sur
 * Entrée, en une commande annulable. Une ancre ou une pièce verrouillée se lit sans se
 * modifier. Sans ancre sélectionnée, le panneau l'explique. À placer sous un
 * `ShapeEditorProvider` (`ShapeEditor` l'affiche par défaut).
 *
 * @param props - Voir {@link IShapePanelProps}.
 * @returns Le panneau.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * <ShapeEditorProvider document={document}>
 *   <ShapeCanvas />
 *   <AnchorInspector />
 * </ShapeEditorProvider>;
 * ```
 * @since 0.1.0
 */
export function AnchorInspector({ sx }: IShapePanelProps): ReactElement {
  const locale = useShapeUiLocale();
  const { document } = useShapeDocument();
  const { selection } = useSelection();
  const target = inspectedAnchor(document.parts, selection);
  return (
    <PanelSection title={locale.anchor.title} sx={sx}>
      {target ? (
        <AnchorFields {...target} unit={document.displayUnit} />
      ) : (
        <Typography variant="body2" color="text.secondary">
          {locale.anchor.empty}
        </Typography>
      )}
    </PanelSection>
  );
}

/** Ancre inspectée, avec son unité d'affichage et l'exécution de ses commandes. */
interface IAnchorFieldsProps extends IInspectedAnchor {
  readonly unit: ELengthUnit;
}

/**
 * Exécute une commande sur l'ancre inspectée.
 *
 * @param target - Pièce et ancre.
 * @returns La fonction d'exécution, qui complète la commande par la référence de l'ancre.
 */
function useAnchorCommand(
  target: IInspectedAnchor,
): (command: AnchorCommand, label: string) => void {
  const run = useExecuteSafely();
  return (command, label) => {
    run(
      { ...command, partId: target.part.id, anchorId: target.anchor.id },
      {
        label,
      },
    );
  };
}

/** Commande d'ancre sans sa référence (pièce, ancre). */
type AnchorCommand = DistributiveOmit<
  Extract<ShapeCommand, { readonly anchorId: string; readonly partId: string }>,
  "partId" | "anchorId"
>;

/**
 * `Omit` appliqué à chaque membre d'une union.
 *
 * @typeParam T - Union.
 * @typeParam K - Clés retirées.
 */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/**
 * Position X / Y de l'ancre.
 *
 * @param props - Ancre et unité.
 * @returns Les deux champs.
 */
function PositionFields(props: IAnchorFieldsProps): ReactElement {
  const { part, anchor, unit } = props;
  const locale = useShapeUiLocale();
  const execute = useAnchorCommand(props);
  const frozen = part.locked || anchor.locked === true;
  const move = (position: IVec2): void => {
    execute({ type: EShapeCommandType.MOVE_ANCHOR, position }, locale.editor.actions.move);
  };
  const { x, y } = anchor.position;
  return (
    <Stack direction="row" spacing={1}>
      <NumberField
        label={locale.anchor.x}
        value={x}
        unit={unit}
        disabled={frozen}
        onCommit={(next) => {
          move(vec2(next, y));
        }}
      />
      <NumberField
        label={locale.anchor.y}
        value={y}
        unit={unit}
        disabled={frozen}
        onCommit={(next) => {
          move(vec2(x, next));
        }}
      />
    </Stack>
  );
}

/**
 * Type de l'ancre et verrou.
 *
 * @param props - Ancre.
 * @returns Le choix du type et l'interrupteur du verrou.
 */
function KindAndLockFields(props: IAnchorFieldsProps): ReactElement {
  const { part, anchor } = props;
  const locale = useShapeUiLocale();
  const execute = useAnchorCommand(props);
  return (
    <>
      <TextField
        select
        size="small"
        label={locale.anchor.kind}
        value={anchor.kind}
        disabled={part.locked || anchor.locked === true}
        onChange={(event) => {
          const kind = event.target.value as EAnchorKind;
          execute(
            { type: EShapeCommandType.SET_ANCHOR_KIND, kind },
            locale.editor.actions.convertAnchor,
          );
        }}
      >
        {Object.values(EAnchorKind).map((kind) => (
          <MenuItem key={kind} value={kind}>
            {locale.anchor.kinds[kind]}
          </MenuItem>
        ))}
      </TextField>
      <FormControlLabel
        label={locale.anchor.locked}
        control={
          <Switch
            checked={anchor.locked === true}
            disabled={part.locked}
            onChange={(_event, locked) => {
              execute({ type: EShapeCommandType.SET_ANCHOR_LOCKED, locked }, locale.anchor.locked);
            }}
          />
        }
      />
    </>
  );
}

/**
 * Champs d'une ancre inspectée : position, type, verrou et poignées d'une ancre courbe.
 *
 * @param props - Ancre, pièce et unité d'affichage.
 * @returns Les champs.
 */
function AnchorFields(props: IAnchorFieldsProps): ReactElement {
  const { part, anchor, unit } = props;
  const locale = useShapeUiLocale();
  const execute = useAnchorCommand(props);
  const frozen = part.locked || anchor.locked === true;
  const isHole = part.contour.holes.some((hole) => hole.anchors.includes(anchor));
  const setHandle = (side: EHandleSide) => (handle: IVec2) => {
    execute({ type: EShapeCommandType.SET_HANDLE, side, handle }, locale.editor.actions.move);
  };
  return (
    <Stack spacing={1.5}>
      <PositionFields {...props} />
      <KindAndLockFields {...props} />
      {anchor.kind !== EAnchorKind.SHARP && (
        <>
          <HandleFields
            title={locale.anchor.handleIn}
            handle={anchor.handleIn}
            unit={unit}
            disabled={frozen}
            onCommit={setHandle(EHandleSide.IN)}
          />
          <HandleFields
            title={locale.anchor.handleOut}
            handle={anchor.handleOut}
            unit={unit}
            disabled={frozen}
            onCommit={setHandle(EHandleSide.OUT)}
          />
        </>
      )}
      {(anchor.kind === EAnchorKind.SHARP || anchor.kind === EAnchorKind.CORNER) && (
        <CornerFields partId={part.id} anchorId={anchor.id} unit={unit} disabled={frozen} />
      )}
      {isHole && <HoleFields key={part.id} part={part} anchorId={anchor.id} unit={unit} />}
    </Stack>
  );
}
