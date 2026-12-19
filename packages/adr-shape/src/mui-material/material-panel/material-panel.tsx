import { interpolate } from "@etiennea20/adr-misc";
import { TitledSection } from "@etiennea20/adr-react/mui";
import { Button, Divider, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { type ReactElement, useState } from "react";

import { EShapeCommandType } from "../../command";
import type { IPart } from "../../document";
import type { IMaterialCatalog } from "../../material";
import { useExecuteSafely } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { useSelection, useShapeDocument } from "../../react";
import {
  assignCommand,
  assignMaterial,
  MATERIAL_ZONES,
  type MaterialTarget,
  targetMaterialId,
} from "../appearance-update";
import { MaterialPicker } from "../material-picker";
import { MaterialSettings } from "../material-settings";
import { PatternList } from "../pattern-list";

/**
 * Propriétés de {@link MaterialPanel}.
 *
 * @example
 * ```tsx
 * const props: IMaterialPanelProps = { catalog };
 * ```
 * @since 0.1.0
 */
export interface IMaterialPanelProps {
  /** Catalogue où choisir les matériaux (mémoïsé par l'application). */
  readonly catalog: IMaterialCatalog;
}

/**
 * Choix de la cible : toute la pièce ou une zone.
 *
 * @param props - Cible, lecture seule, changement.
 * @returns Le champ.
 */
function TargetField(props: {
  readonly value: MaterialTarget;
  readonly onChange: (target: MaterialTarget) => void;
}): ReactElement {
  const locale = useShapeUiLocale().material;
  return (
    <TextField
      select
      size="small"
      label={locale.zone}
      value={props.value}
      onChange={(event) => {
        props.onChange(event.target.value as MaterialTarget);
      }}
    >
      <MenuItem value="part">{locale.wholePart}</MenuItem>
      {MATERIAL_ZONES.map((zone) => (
        <MenuItem key={zone} value={zone}>
          {locale.zones[zone]}
        </MenuItem>
      ))}
    </TextField>
  );
}

/**
 * Matériau d'une pièce : cible, matériau courant, catalogue, réglages et motifs.
 *
 * @param props - Pièce et catalogue.
 * @returns Les champs.
 */
function PartMaterialFields(props: {
  readonly part: IPart;
  readonly catalog: IMaterialCatalog;
}): ReactElement {
  const { part, catalog } = props;
  const locale = useShapeUiLocale().material;
  const { document } = useShapeDocument();
  const run = useExecuteSafely();
  const [target, setTarget] = useState<MaterialTarget>("part");
  const materialId = targetMaterialId(part, target);
  const material = document.materials.find(({ id }) => id === materialId);
  return (
    <Stack spacing={1.5}>
      <TargetField value={target} onChange={setTarget} />
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}>
        <Typography variant="body2">
          {material ? interpolate(locale.current, { name: material.name }) : locale.none}
        </Typography>
        {materialId !== undefined && (
          <Button
            size="small"
            disabled={part.locked}
            onClick={() => {
              run({
                type: EShapeCommandType.SET_PART_APPEARANCE,
                partId: part.id,
                appearance: assignMaterial(part, target, undefined),
              });
            }}
          >
            {locale.remove}
          </Button>
        )}
      </Stack>
      <MaterialPicker
        catalog={catalog}
        disabled={part.locked}
        {...(materialId === undefined ? {} : { value: materialId })}
        onChange={(chosen) => {
          run(assignCommand(document, part, target, chosen));
        }}
      />
      {material && <MaterialSettings part={part} target={target} material={material} />}
      <Divider />
      <Typography variant="subtitle2" component="h3">
        {locale.patterns}
      </Typography>
      <PatternList part={part} />
    </Stack>
  );
}

/**
 * Panneau du matériau de la pièce sélectionnée : choix de la cible (toute la pièce ou une
 * zone : faces, flancs, profils, extrémités), du matériau dans le catalogue (copié dans le
 * document par `SET_MATERIAL`, désigné par `SET_PART_APPEARANCE`, en une commande annulable),
 * de sa teinte et de sa finition (partagées par toutes les pièces qui l'utilisent ; « Dupliquer
 * pour cette pièce » en fait une copie propre), et réglage des motifs de surface. Les champs
 * d'une pièce verrouillée sont en lecture seule. À placer sous un `ShapeEditorProvider`
 * (`ShapeEditor` l'affiche quand il reçoit un catalogue).
 *
 * @param props - Voir {@link IMaterialPanelProps}.
 * @returns Le panneau.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const catalog = useMemo(() => createMemoryCatalog(materials), [materials]);
 * <ShapeEditorProvider document={document}>
 *   <ShapeCanvas />
 *   <MaterialPanel catalog={catalog} />
 * </ShapeEditorProvider>;
 * ```
 * @since 0.1.0
 */
export function MaterialPanel({ catalog }: IMaterialPanelProps): ReactElement {
  const locale = useShapeUiLocale().material;
  const { document } = useShapeDocument();
  const { selection } = useSelection();
  const [item] = selection;
  const part = item && document.parts.find(({ id }) => id === item.partId);
  return (
    <TitledSection size="small" title={locale.title}>
      {part ? (
        <PartMaterialFields key={part.id} part={part} catalog={catalog} />
      ) : (
        <Typography variant="body2" color="text.secondary">
          {locale.empty}
        </Typography>
      )}
    </TitledSection>
  );
}
