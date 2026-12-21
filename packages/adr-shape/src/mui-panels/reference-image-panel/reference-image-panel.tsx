import { interpolate } from "@etiennea20/adr-misc";
import { TooltipIconButton } from "@etiennea20/adr-react/mui";
import { Alert, Button, List, ListItem, Slider, Stack, Typography } from "@mui/material";
import { type ReactElement, useId, useRef, useState } from "react";

import type { IReferenceImage } from "../../document";
import {
  DeleteIcon,
  HiddenIcon,
  ImageIcon,
  LockIcon,
  LockOpenIcon,
  VisibleIcon,
  CalibrateToolIcon,
} from "../../mui-icons";
import { NumberField, useGuardedAction, PanelSection } from "../../mui-shared";
import { type IShapePanelProps, useShapeUiLocale } from "../../mui-theme";
import {
  EEditorTool,
  type ICalibrationRequest,
  useReferenceImages,
  useShapeDocument,
  useShapeEditorStore,
  useTool,
} from "../../react";
import { createReferenceImage } from "../../reference";
import { vec2Distance } from "../../vector";
import { type IImageFile, readImageFile } from "../read-image-file";

/**
 * Props de {@link ReferenceImagePanel}.
 *
 * @example
 * ```tsx
 * const props: IReferenceImagePanelProps = { readImage: uploadAndMeasure };
 * ```
 * @since 0.1.0
 */
export interface IReferenceImagePanelProps extends IShapePanelProps {
  /**
   * Lit le fichier choisi (par défaut : data URL embarquée dans le document). À remplacer pour
   * téléverser l'image et ne garder que son URL.
   */
  readonly readImage?: (file: File) => Promise<IImageFile>;
}

/**
 * Ligne d'un calque : opacité, visibilité, verrou, calibration et suppression.
 *
 * @param props - Calque.
 * @returns La ligne.
 */
function ReferenceRow({ reference }: { readonly reference: IReferenceImage }): ReactElement {
  const locale = useShapeUiLocale().references;
  const { update, remove } = useReferenceImages();
  const { setTool } = useTool();
  const guard = useGuardedAction();
  const { name, visible, locked } = reference;
  const change = (changes: Partial<Omit<IReferenceImage, "id">>) => () => {
    guard(() => {
      update(reference.id, changes);
    });
  };
  return (
    <ListItem disableGutters sx={{ display: "block" }}>
      <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
        <Typography variant="body2" noWrap sx={{ flex: 1 }}>
          {name}
        </Typography>
        <TooltipIconButton
          label={interpolate(visible ? locale.hide : locale.show, { name })}
          icon={visible ? <VisibleIcon fontSize="small" /> : <HiddenIcon fontSize="small" />}
          onClick={change({ visible: !visible })}
        />
        <TooltipIconButton
          label={interpolate(locked ? locale.unlock : locale.lock, { name })}
          icon={locked ? <LockIcon fontSize="small" /> : <LockOpenIcon fontSize="small" />}
          pressed={locked}
          onClick={change({ locked: !locked })}
        />
        <TooltipIconButton
          label={interpolate(locale.calibrate, { name })}
          icon={<CalibrateToolIcon fontSize="small" />}
          onClick={() => {
            setTool(EEditorTool.CALIBRATE);
          }}
        />
        <TooltipIconButton
          label={interpolate(locale.remove, { name })}
          icon={<DeleteIcon fontSize="small" />}
          color="error"
          onClick={() => {
            guard(() => {
              remove(reference.id);
            });
          }}
        />
      </Stack>
      <Slider
        size="small"
        aria-label={interpolate(locale.opacity, { name })}
        value={reference.opacity}
        min={0}
        max={1}
        step={0.05}
        onChangeCommitted={(_event, opacity) => {
          change({ opacity })();
        }}
      />
    </ListItem>
  );
}

/**
 * Saisie de la distance réelle entre les deux points choisis au canevas.
 *
 * @param props - Demande de calibration en cours.
 * @returns Le formulaire de calibration.
 */
function CalibrationForm({ request }: { readonly request: ICalibrationRequest }): ReactElement {
  const locale = useShapeUiLocale();
  const { document } = useShapeDocument();
  const { calibrate, cancelCalibration } = useReferenceImages();
  const guard = useGuardedAction();
  const [distance, setDistance] = useState(() => vec2Distance(request.a, request.b));
  const id = useId();
  return (
    <Alert severity="info" role="group" aria-labelledby={id} sx={{ mt: 1.5 }}>
      <Typography id={id} variant="subtitle2" component="h3">
        {locale.references.distanceTitle}
      </Typography>
      <Stack spacing={1} sx={{ mt: 1 }}>
        <NumberField
          label={locale.references.distance}
          value={distance}
          unit={document.displayUnit}
          min={0.01}
          onCommit={setDistance}
        />
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            variant="contained"
            onClick={() =>
              guard(() => {
                calibrate(request.referenceId, request.a, request.b, distance);
              })
            }
          >
            {locale.references.apply}
          </Button>
          <Button size="small" onClick={cancelCalibration}>
            {locale.common.cancel}
          </Button>
        </Stack>
      </Stack>
    </Alert>
  );
}

/**
 * Bouton « Ajouter une image » et son champ de fichier caché.
 *
 * @param props - Lecture du fichier choisi.
 * @returns Le bouton.
 */
function AddImageButton({
  readImage,
}: Required<Pick<IReferenceImagePanelProps, "readImage">>): ReactElement {
  const locale = useShapeUiLocale();
  const store = useShapeEditorStore();
  const { add } = useReferenceImages();
  const guard = useGuardedAction();
  const input = useRef<HTMLInputElement>(null);
  const onFile = async (file: File): Promise<void> => {
    try {
      const image = await readImage(file);
      guard(() => {
        add(createReferenceImage(image.source, image, { id: store.createId(), name: file.name }));
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      store.announce(interpolate(store.locale.announce.error, { message }));
    }
  };
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        aria-label={locale.references.add}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void onFile(file);
        }}
      />
      <Button size="small" startIcon={<ImageIcon />} onClick={() => input.current?.click()}>
        {locale.references.add}
      </Button>
    </>
  );
}

/**
 * Panneau des calques d'images de référence (photo, plan scanné, gabarit à recopier) : ajout
 * d'une image depuis un fichier, opacité, affichage, verrou, suppression, et calibration à
 * l'échelle réelle (bouton « Calibrer » : choisir deux points au canevas, puis saisir leur
 * distance réelle ici). À placer sous un `ShapeEditorProvider`.
 *
 * @param props - Voir {@link IReferenceImagePanelProps}.
 * @returns Le panneau.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * <ShapeEditorProvider document={document}>
 *   <ShapeCanvas />
 *   <ReferenceImagePanel />
 * </ShapeEditorProvider>;
 * ```
 * @since 0.1.0
 */
export function ReferenceImagePanel({
  readImage = readImageFile,
  sx,
}: IReferenceImagePanelProps): ReactElement {
  const locale = useShapeUiLocale();
  const { references, calibration } = useReferenceImages();
  return (
    <PanelSection
      title={locale.references.title}
      actions={<AddImageButton readImage={readImage} />}
      sx={sx}
    >
      {references.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {locale.references.empty}
        </Typography>
      ) : (
        <List disablePadding>
          {references.map((reference) => (
            <ReferenceRow key={reference.id} reference={reference} />
          ))}
        </List>
      )}
      {calibration && (
        <CalibrationForm
          key={[
            calibration.referenceId,
            calibration.a.x,
            calibration.a.y,
            calibration.b.x,
            calibration.b.y,
          ].join(" ")}
          request={calibration}
        />
      )}
    </PanelSection>
  );
}
