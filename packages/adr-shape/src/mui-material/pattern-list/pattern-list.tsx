import { interpolate } from "@etiennea20/adr-misc";
import { TooltipIconButton } from "@etiennea20/adr-react/mui";
import { Stack, Typography } from "@mui/material";
import type { ReactElement } from "react";

import { EShapeCommandType } from "../../command";
import type { IPart } from "../../document";
import type { ISurfacePattern } from "../../material";
import { DeleteIcon } from "../../mui-icons";
import { NumberField, useExecuteSafely } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { useShapeDocument } from "../../react";

/**
 * En-tête d'un motif : identifiant, zones et plages, bouton de retrait.
 *
 * @param props - Motif, lecture seule, retrait.
 * @returns L'en-tête.
 */
function PatternHeader(props: {
  readonly pattern: ISurfacePattern;
  readonly disabled: boolean;
  readonly onRemove: () => void;
}): ReactElement {
  const locale = useShapeUiLocale().material;
  const { pattern } = props;
  return (
    <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
      <div>
        <Typography variant="subtitle2">{pattern.id}</Typography>
        <Typography variant="body2" color="text.secondary">
          {interpolate(locale.patternSummary, {
            zones: pattern.zones.map((zone) => locale.zones[zone]).join(", "),
            ranges: pattern.edgeRanges?.join(", ") ?? locale.allEdges,
          })}
        </Typography>
      </div>
      <TooltipIconButton
        label={interpolate(locale.removePattern, { name: pattern.id })}
        icon={<DeleteIcon fontSize="small" />}
        color="error"
        disabled={props.disabled}
        onClick={props.onRemove}
      />
    </Stack>
  );
}

/**
 * Un motif : résumé, champs et retrait.
 *
 * @param props - Motif, lecture seule, modification, retrait.
 * @returns L'élément de liste.
 */
function PatternItem(props: {
  readonly pattern: ISurfacePattern;
  readonly disabled: boolean;
  readonly onChange: (changes: Partial<ISurfacePattern>) => void;
  readonly onRemove: () => void;
}): ReactElement {
  const locale = useShapeUiLocale().material;
  const { displayUnit } = useShapeDocument().document;
  const { pattern, disabled, onChange } = props;
  return (
    <Stack component="li" spacing={1}>
      <PatternHeader pattern={pattern} disabled={disabled} onRemove={props.onRemove} />
      <Stack direction="row" spacing={1}>
        <NumberField
          label={locale.patternWidth}
          value={pattern.width}
          unit={displayUnit}
          disabled={disabled}
          onCommit={(width) => {
            onChange({ width });
          }}
        />
        <NumberField
          label={locale.patternStep}
          value={pattern.step}
          unit={displayUnit}
          disabled={disabled}
          onCommit={(step) => {
            onChange({ step });
          }}
        />
        <NumberField
          label={locale.patternStrength}
          value={pattern.strength}
          decimals={2}
          min={0}
          disabled={disabled}
          onCommit={(strength) => {
            onChange({ strength });
          }}
        />
      </Stack>
    </Stack>
  );
}

/**
 * Motifs de surface d'une pièce : résumé (zones, plages), largeur, période et relief
 * modifiables, retrait. Chaque modification remplace l'apparence de la pièce
 * (`SET_PART_APPEARANCE`, annulable). Un motif s'ajoute par l'application, qui fournit sa
 * carte de normales.
 *
 * @param props - Pièce éditée.
 * @returns La liste.
 * @internal
 */
export function PatternList({ part }: { readonly part: IPart }): ReactElement {
  const locale = useShapeUiLocale().material;
  const run = useExecuteSafely();
  const { appearance } = part;
  if (appearance === undefined || appearance.patterns.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {locale.noPatterns}
      </Typography>
    );
  }
  const { patterns } = appearance;
  const replace = (next: readonly ISurfacePattern[]): void => {
    run({
      type: EShapeCommandType.SET_PART_APPEARANCE,
      partId: part.id,
      appearance: { ...appearance, patterns: next },
    });
  };
  return (
    <Stack spacing={2} component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
      {patterns.map((pattern, index) => (
        <PatternItem
          key={pattern.id}
          pattern={pattern}
          disabled={part.locked}
          onChange={(changes) => {
            replace(patterns.map((item, i) => (i === index ? { ...item, ...changes } : item)));
          }}
          onRemove={() => {
            replace(patterns.filter((_, i) => i !== index));
          }}
        />
      ))}
    </Stack>
  );
}
