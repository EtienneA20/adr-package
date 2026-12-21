import {
  Button,
  Divider,
  FormControlLabel,
  Popover,
  Switch,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import { type ReactElement, useId, useState } from "react";

import { CameraIcon, DisplayIcon } from "../../mui-icons";
import { FLOATING_SURFACE, TOGGLE_CONTRAST } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { EViewProjection } from "../../view-options";
import { ViewerBarButton } from "../viewer-bar-button";

/**
 * Réglages de la vue, réunis dans le menu « Affichage » de `ViewerToolbar`. Un réglage n'est
 * proposé que si son action est donnée ; sans aucun, le menu n'est pas affiché.
 *
 * @example
 * ```tsx
 * const display: IViewerDisplayProps = { edges, onEdgesChange: setEdges };
 * ```
 * @since 0.3.0
 */
export interface IViewerDisplayProps {
  /** Projection de la visionneuse. */
  readonly projection?: EViewProjection | undefined;
  /** Choix de la projection. */
  readonly onProjectionChange?: ((projection: EViewProjection) => void) | undefined;
  /** Contours (arêtes vives) affichés. */
  readonly edges?: boolean | undefined;
  /** Affiche ou masque les contours. */
  readonly onEdgesChange?: ((edges: boolean) => void) | undefined;
  /** Ombre au sol affichée (défaut `true`, comme dans `ShapeViewer`). */
  readonly shadows?: boolean | undefined;
  /** Affiche ou masque l'ombre au sol. */
  readonly onShadowsChange?: ((shadows: boolean) => void) | undefined;
  /** Enregistre une image (`ref.capture()`). */
  readonly onCapture?: (() => void) | undefined;
}

/**
 * Interrupteur d'un réglage, libellé à gauche.
 *
 * @param props - Libellé, état et changement.
 * @returns L'interrupteur, ou rien sans changement possible.
 */
function DisplaySwitch(props: {
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: ((checked: boolean) => void) | undefined;
}): ReactElement | null {
  const { onChange } = props;
  if (!onChange) return null;
  return (
    <FormControlLabel
      labelPlacement="start"
      label={props.label}
      sx={{ m: 0, px: 1, minHeight: 44, justifyContent: "space-between" }}
      control={
        <Switch
          checked={props.checked}
          onChange={(_event, checked) => {
            onChange(checked);
          }}
        />
      }
    />
  );
}

/**
 * Choix de la projection.
 *
 * @param props - Projection et changement.
 * @returns Les bascules.
 */
function ProjectionChoice(props: {
  readonly projection: EViewProjection | undefined;
  readonly onChange: (projection: EViewProjection) => void;
}): ReactElement {
  const locale = useShapeUiLocale().viewer;
  return (
    <ToggleButtonGroup
      exclusive
      fullWidth
      size="small"
      aria-label={locale.projection}
      sx={TOGGLE_CONTRAST}
      value={props.projection ?? EViewProjection.PERSPECTIVE}
      onChange={(_event, next: EViewProjection | null) => {
        if (next) props.onChange(next);
      }}
    >
      {Object.values(EViewProjection).map((projection) => (
        <ToggleButton
          key={projection}
          value={projection}
          sx={{ textTransform: "none", whiteSpace: "nowrap", minHeight: 44 }}
        >
          {locale.projections[projection]}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

/**
 * Contenu du menu.
 *
 * @param props - Réglages.
 * @returns Les réglages proposés.
 */
function DisplaySettings(props: IViewerDisplayProps): ReactElement {
  const locale = useShapeUiLocale().viewer;
  const { projection, onProjectionChange, onCapture } = props;
  return (
    <>
      {onProjectionChange && (
        <ProjectionChoice projection={projection} onChange={onProjectionChange} />
      )}
      <DisplaySwitch
        label={locale.edges}
        checked={props.edges === true}
        onChange={props.onEdgesChange}
      />
      <DisplaySwitch
        label={locale.shadows}
        checked={props.shadows !== false}
        onChange={props.onShadowsChange}
      />
      {onCapture && (
        <>
          <Divider />
          <Button
            color="inherit"
            startIcon={<CameraIcon />}
            sx={{ justifyContent: "flex-start", minHeight: 44, px: 1 }}
            onClick={onCapture}
          >
            {locale.capture}
          </Button>
        </>
      )}
    </>
  );
}

/**
 * Bouton « Affichage » et son menu de réglages.
 *
 * @param props - Réglages et disposition du bouton.
 * @returns Le bouton et le menu, ou rien sans réglage.
 * @internal
 */
export function ViewerDisplayMenu(
  props: IViewerDisplayProps & { readonly stacked?: boolean | undefined },
): ReactElement | null {
  const locale = useShapeUiLocale().viewer;
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const id = useId();
  const { stacked, onCapture, ...settings } = props;
  const offered = [settings.onProjectionChange, settings.onEdgesChange, settings.onShadowsChange];
  if (![...offered, onCapture].some(Boolean)) return null;
  const close = (): void => {
    setAnchor(null);
  };
  const capture = onCapture && {
    onCapture: () => {
      close();
      onCapture();
    },
  };
  return (
    <>
      <ViewerBarButton
        label={locale.display}
        icon={<DisplayIcon fontSize="small" />}
        stacked={stacked}
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        aria-controls={anchor ? id : undefined}
        onClick={(event) => {
          setAnchor(event.currentTarget);
        }}
      />
      <Popover
        id={id}
        open={anchor !== null}
        anchorEl={anchor}
        onClose={close}
        // Hors de l'élément affiché en plein écran, le menu ne se verrait pas.
        container={anchor?.ownerDocument.fullscreenElement}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        transformOrigin={{ vertical: "bottom", horizontal: "center" }}
        slotProps={{
          paper: {
            role: "dialog",
            "aria-label": locale.display,
            sx: {
              ...FLOATING_SURFACE,
              p: 1,
              mt: -1,
              width: 316,
              display: "flex",
              flexDirection: "column",
              gap: 0.5,
            },
          },
        }}
      >
        <DisplaySettings {...settings} {...capture} />
      </Popover>
    </>
  );
}
