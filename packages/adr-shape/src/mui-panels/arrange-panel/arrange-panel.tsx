import { TooltipIconButton } from "@etiennea20/adr-react/mui";
import { Button, Stack, type SvgIcon, Typography } from "@mui/material";
import { type ReactElement, type ReactNode, useId, useState } from "react";

import { EBooleanOperation } from "../../boolean";
import type { ShapeCommand } from "../../command";
import type { IShapeDocument } from "../../document";
import { EAxis } from "../../edit";
import {
  AlignBottomIcon,
  AlignCenterXIcon,
  AlignCenterYIcon,
  AlignLeftIcon,
  AlignRightIcon,
  AlignTopIcon,
  DistributeXIcon,
  DistributeYIcon,
  IntersectIcon,
  MirrorXIcon,
  MirrorYIcon,
  RotateLeftIcon,
  RotateRightIcon,
  SubtractIcon,
  UnionIcon,
} from "../../mui-icons";
import { NumberField, RefusalText, useGuardedAction, PanelSection } from "../../mui-shared";
import { type IShapePanelProps, useShapeUiLocale } from "../../mui-theme";
import { useSelection, useShapeEditorStore } from "../../react";
import {
  alignSelectionCommand,
  combineSelectionCommand,
  distributeSelectionCommand,
  EAlignment,
  EDistribution,
  ESelectionKind,
  type ISelectionTransform,
  type Selection,
  transformSelectionCommand,
} from "../../selection";
import { degreesToRadians } from "../../units";

/** Composant d'icône. */
type Icon = typeof SvgIcon;

/** Icône de chaque alignement. */
const ALIGNMENT_ICONS: Readonly<Record<EAlignment, Icon>> = {
  [EAlignment.LEFT]: AlignLeftIcon,
  [EAlignment.CENTER_X]: AlignCenterXIcon,
  [EAlignment.RIGHT]: AlignRightIcon,
  [EAlignment.TOP]: AlignTopIcon,
  [EAlignment.CENTER_Y]: AlignCenterYIcon,
  [EAlignment.BOTTOM]: AlignBottomIcon,
};

/** Icône de chaque répartition. */
const DISTRIBUTION_ICONS: Readonly<Record<EDistribution, Icon>> = {
  [EDistribution.HORIZONTAL]: DistributeXIcon,
  [EDistribution.VERTICAL]: DistributeYIcon,
};

/** Icône de chaque combinaison. */
const OPERATION_ICONS: Readonly<Record<EBooleanOperation, Icon>> = {
  [EBooleanOperation.UNION]: UnionIcon,
  [EBooleanOperation.SUBTRACT]: SubtractIcon,
  [EBooleanOperation.INTERSECT]: IntersectIcon,
};

/** Construit une commande à partir du document et de la sélection. */
type CommandBuilder = (document: IShapeDocument, selection: Selection) => ShapeCommand | undefined;

/**
 * Exécution d'une commande d'arrangement : un refus du cœur est annoncé et affiché.
 *
 * @param onMessage - Reçoit le message d'un refus, ou `undefined` quand la commande passe.
 * @returns La fonction d'exécution.
 */
function useArrange(
  onMessage: (message: string | undefined) => void,
): (label: string, build: CommandBuilder) => void {
  const store = useShapeEditorStore();
  const guard = useGuardedAction();
  return (label, build) => {
    onMessage(undefined);
    guard(() => {
      const { editor, selection } = store.getState();
      const command = build(editor.document, selection);
      if (command) {
        store.execute(command, { label });
        store.announce(label);
      } else store.announce(store.locale.announce.nothing);
    }, onMessage);
  };
}

/** Props d'un groupe d'actions. */
interface IArrangeGroupProps {
  readonly title: string;
  readonly children: ReactNode;
}

/**
 * Groupe d'actions nommé par son titre.
 *
 * @param props - Titre et actions.
 * @returns Le groupe.
 */
function ArrangeGroup({ title, children }: IArrangeGroupProps): ReactElement {
  const id = useId();
  return (
    <Stack role="group" aria-labelledby={id} spacing={1}>
      <Typography id={id} variant="caption" color="text.secondary">
        {title}
      </Typography>
      {children}
    </Stack>
  );
}

/** Props des actions : taille de la sélection, et exécution. */
interface IArrangeActionsProps {
  readonly count: number;
  readonly arrange: (label: string, build: CommandBuilder) => void;
}

/**
 * Alignements et répartitions.
 *
 * @param props - Sélection et exécution.
 * @returns Les boutons.
 */
function AlignActions({ count, arrange }: IArrangeActionsProps): ReactElement {
  const locale = useShapeUiLocale().arrange;
  return (
    <ArrangeGroup title={locale.align}>
      <Stack direction="row" sx={{ flexWrap: "wrap" }}>
        {Object.values(EAlignment).map((alignment) => {
          const IconOf = ALIGNMENT_ICONS[alignment];
          const label = locale.alignments[alignment];
          return (
            <TooltipIconButton
              key={alignment}
              label={label}
              icon={<IconOf fontSize="small" />}
              disabled={count < 2}
              onClick={() => {
                arrange(label, (document, selection) =>
                  alignSelectionCommand(document, selection, alignment),
                );
              }}
            />
          );
        })}
        {Object.values(EDistribution).map((distribution) => {
          const IconOf = DISTRIBUTION_ICONS[distribution];
          const label = locale.distributions[distribution];
          return (
            <TooltipIconButton
              key={distribution}
              label={label}
              icon={<IconOf fontSize="small" />}
              disabled={count < 3}
              onClick={() => {
                arrange(label, (document, selection) =>
                  distributeSelectionCommand(document, selection, distribution),
                );
              }}
            />
          );
        })}
      </Stack>
    </ArrangeGroup>
  );
}

/** Props d'une valeur et du bouton qui l'applique. */
interface IValueActionProps {
  readonly label: string;
  readonly suffix: string;
  readonly initial: number;
  readonly min?: number;
  readonly max?: number;
  readonly action: string;
  readonly onApply: (value: number) => void;
}

/**
 * Valeur à saisir, puis à appliquer d'un bouton.
 *
 * @param props - Champ, bouton et action.
 * @returns La ligne.
 */
function ValueAction({ initial, action, onApply, ...field }: IValueActionProps): ReactElement {
  const [value, setValue] = useState(initial);
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
      <NumberField {...field} value={value} decimals={1} onCommit={setValue} />
      <Button
        variant="outlined"
        sx={{ flexShrink: 0 }}
        onClick={() => {
          onApply(value);
        }}
      >
        {action}
      </Button>
    </Stack>
  );
}

/**
 * Rotation, miroir et échelle.
 *
 * @param props - Exécution.
 * @returns Les boutons et les champs.
 */
function TransformActions({ arrange }: Pick<IArrangeActionsProps, "arrange">): ReactElement {
  const locale = useShapeUiLocale().arrange;
  const apply = (label: string, transform: ISelectionTransform) => () => {
    arrange(label, (document, selection) =>
      transformSelectionCommand(document, selection, transform),
    );
  };
  const quick = [
    { label: locale.rotateLeft, IconOf: RotateLeftIcon, transform: { rotation: Math.PI / 2 } },
    { label: locale.rotateRight, IconOf: RotateRightIcon, transform: { rotation: -Math.PI / 2 } },
    { label: locale.mirrorX, IconOf: MirrorXIcon, transform: { mirror: EAxis.X } },
    { label: locale.mirrorY, IconOf: MirrorYIcon, transform: { mirror: EAxis.Y } },
  ];
  return (
    <ArrangeGroup title={locale.transform}>
      <Stack direction="row" sx={{ flexWrap: "wrap" }}>
        {quick.map(({ label, IconOf, transform }) => (
          <TooltipIconButton
            key={label}
            label={label}
            icon={<IconOf fontSize="small" />}
            onClick={apply(label, transform)}
          />
        ))}
      </Stack>
      <ValueAction
        label={locale.angle}
        suffix="°"
        initial={45}
        action={locale.rotate}
        onApply={(angle) => {
          apply(locale.rotate, { rotation: degreesToRadians(angle) })();
        }}
      />
      <ValueAction
        label={locale.scale}
        suffix="%"
        initial={200}
        min={1}
        max={10000}
        action={locale.resize}
        onApply={(percent) => {
          apply(locale.resize, { scale: percent / 100 })();
        }}
      />
    </ArrangeGroup>
  );
}

/**
 * Réunion, soustraction et partie commune de pièces.
 *
 * @param props - Nombre de pièces sélectionnées, et exécution.
 * @returns Les boutons, et l'explication tant qu'ils sont inactifs.
 */
function CombineActions({ count, arrange }: IArrangeActionsProps): ReactElement {
  const locale = useShapeUiLocale().arrange;
  const { createId } = useShapeEditorStore();
  return (
    <ArrangeGroup title={locale.combine}>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
        {Object.values(EBooleanOperation).map((operation) => {
          const IconOf = OPERATION_ICONS[operation];
          const label = locale.operations[operation];
          return (
            <Button
              key={operation}
              size="small"
              variant="outlined"
              startIcon={<IconOf />}
              disabled={count < 2}
              onClick={() => {
                arrange(label, (document, selection) =>
                  combineSelectionCommand(document, selection, operation, { createId }),
                );
              }}
            >
              {label}
            </Button>
          );
        })}
      </Stack>
      {count < 2 && (
        <Typography variant="caption" color="text.secondary">
          {locale.combineHelp}
        </Typography>
      )}
    </ArrangeGroup>
  );
}

/**
 * Panneau d'arrangement de la sélection : aligner et répartir des pièces ou des ancres, les
 * tourner, les retourner, les mettre à l'échelle, et combiner des pièces (réunir, soustraire,
 * partie commune). Chaque action forme une entrée d'historique ; un refus est affiché et annoncé.
 * À placer sous un `ShapeEditorProvider` (`ShapeEditor` l'affiche par défaut).
 *
 * @param props - Voir {@link IShapePanelProps}.
 * @returns Le panneau.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * <ShapeEditorProvider document={document}>
 *   <ShapeCanvas />
 *   <ArrangePanel />
 * </ShapeEditorProvider>;
 * ```
 * @since 0.2.0
 */
export function ArrangePanel({ sx }: IShapePanelProps): ReactElement {
  const locale = useShapeUiLocale().arrange;
  const { selection } = useSelection();
  const [message, setMessage] = useState<string>();
  const arrange = useArrange(setMessage);
  const parts = selection.filter(({ kind }) => kind === ESelectionKind.PART).length;
  const anchors = selection.filter(({ kind }) => kind === ESelectionKind.ANCHOR).length;
  const count = parts || anchors;
  return (
    <PanelSection title={locale.title} sx={sx}>
      {count === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {locale.empty}
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          <AlignActions count={count} arrange={arrange} />
          <TransformActions arrange={arrange} />
          {parts > 0 && <CombineActions count={parts} arrange={arrange} />}
          <RefusalText message={message} />
        </Stack>
      )}
    </PanelSection>
  );
}
