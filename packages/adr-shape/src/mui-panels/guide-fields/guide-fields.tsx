import { interpolate } from "@etiennea20/adr-misc";
import { TooltipIconButton } from "@etiennea20/adr-react/mui";
import { Button, Stack, Typography } from "@mui/material";
import { type ReactElement, useId } from "react";

import { EAxis } from "../../edit";
import { AddIcon, DeleteIcon } from "../../mui-icons";
import { NumberField } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { type IRulerGuide, useShapeEditor, useShapeEditorStore } from "../../react";

/**
 * Repères de l'éditeur : ajout, position exacte et suppression, sans passer par les règles du
 * canevas (clavier, lecteur d'écran).
 *
 * @returns Les champs.
 * @internal
 */
export function GuideFields(): ReactElement {
  const locale = useShapeUiLocale().grid;
  const store = useShapeEditorStore();
  const guides = useShapeEditor((state) => state.rulerGuides);
  const unit = useShapeEditor((state) => state.editor.document.displayUnit);
  const id = useId();
  const replace = (guide: IRulerGuide, ...next: readonly IRulerGuide[]): void => {
    store.setRulerGuides(guides.flatMap((each) => (each === guide ? next : [each])));
  };
  const add = (axis: EAxis) => () => {
    store.setRulerGuides([...guides, { id: store.createId(), axis, position: 0 }]);
  };
  return (
    <Stack role="group" aria-labelledby={id} spacing={1}>
      <Typography id={id} variant="caption" color="text.secondary">
        {locale.guides}
      </Typography>
      {guides.map((guide, rank) => {
        const index = rank + 1;
        const isVertical = guide.axis === EAxis.X;
        return (
          <Stack key={guide.id} direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <NumberField
              label={interpolate(isVertical ? locale.guideX : locale.guideY, { index })}
              value={guide.position}
              unit={unit}
              onCommit={(position) => {
                replace(guide, { ...guide, position });
              }}
            />
            <TooltipIconButton
              label={interpolate(locale.removeGuide, { index })}
              icon={<DeleteIcon fontSize="small" />}
              color="error"
              onClick={() => {
                replace(guide);
              }}
            />
          </Stack>
        );
      })}
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
        <Button size="small" startIcon={<AddIcon />} onClick={add(EAxis.X)}>
          {locale.addVertical}
        </Button>
        <Button size="small" startIcon={<AddIcon />} onClick={add(EAxis.Y)}>
          {locale.addHorizontal}
        </Button>
      </Stack>
    </Stack>
  );
}
