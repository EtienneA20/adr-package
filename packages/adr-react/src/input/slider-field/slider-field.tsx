import { formatNumber } from "@etiennea20/adr-misc";
import { Box, Slider, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import { type ReactElement, type ReactNode, useId, useState } from "react";

/**
 * Props de {@link SliderField}.
 *
 * @example
 * ```tsx
 * const props: ISliderFieldProps = { label: "Longueur", value: 160, onCommit: setLength, min: 70, max: 220, unit: "mm" };
 * ```
 * @since 0.7.0
 */
export interface ISliderFieldProps {
  /** Libellé affiché au-dessus du curseur, suivi de la valeur (aussi nom accessible). */
  label: ReactNode;
  /** Valeur courante. */
  value: number;
  /**
   * Appelé au relâchement (souris, doigt) ou à chaque touche du clavier, seulement si la valeur
   * a changé : un glisser donne un seul appel.
   */
  onCommit: (value: number) => void;
  /** Appelé pendant le glisser, pour un aperçu en direct sans valider. */
  onChange?: ((value: number) => void) | undefined;
  /** Valeur minimale. */
  min: number;
  /** Valeur maximale. */
  max: number;
  /** Pas. Par défaut 1. */
  step?: number | undefined;
  /** Unité affichée après la valeur et lue par les lecteurs d'écran (« mm », « % »). */
  unit?: string | undefined;
  /**
   * Texte d'une valeur (libellé, bulle et lecteurs d'écran). Par défaut : nombre au format
   * français suivi de l'unité.
   */
  formatValue?: ((value: number) => string) | undefined;
  /** Graduations : `true` à chaque pas, ou une liste de valeurs avec libellé facultatif. */
  marks?: boolean | readonly { value: number; label?: ReactNode }[] | undefined;
  /** Curseur désactivé. */
  disabled?: boolean | undefined;
  /** Styles MUI du conteneur. */
  sx?: SxProps<Theme> | undefined;
}

/**
 * Valeur d'un événement du curseur (un nombre pour un curseur simple).
 *
 * @param value - Valeur reçue de MUI.
 * @returns Le nombre.
 */
function single(value: number | number[]): number {
  return Array.isArray(value) ? (value[0] ?? 0) : value;
}

/**
 * Graduations au format attendu par MUI (tableau modifiable).
 *
 * @param marks - Graduations des props.
 * @returns Les graduations pour `Slider`.
 */
function marksOf(
  marks: ISliderFieldProps["marks"],
): boolean | { value: number; label?: ReactNode }[] {
  if (marks === undefined) return false;
  return typeof marks === "boolean" ? marks : [...marks];
}

/**
 * Curseur contrôlé, hors formulaire, avec son libellé et sa valeur affichée : la valeur suit le
 * glisser, mais n'est validée qu'au relâchement (ou à chaque touche du clavier).
 *
 * À utiliser pour un réglage borné dont l'ordre de grandeur compte plus que la valeur exacte
 * (longueur, opacité, zoom), quand chaque validation déclenche une action (commande annulable,
 * recalcul coûteux) : `onChange` sert à l'aperçu, `onCommit` à l'action. Pour une valeur exacte,
 * préférer `NumberField` ; dans un formulaire react-hook-form, `RHFSliderField`.
 *
 * @param props - Voir {@link ISliderFieldProps}.
 * @returns Le curseur et son libellé.
 * @example
 * ```tsx
 * <SliderField label="Longueur de la lame" value={length} onCommit={setLength} min={70} max={220} unit="mm" />
 * ```
 * @since 0.7.0
 */
export function SliderField(props: ISliderFieldProps): ReactElement {
  const { value, onCommit, onChange, unit } = props;
  const labelId = useId();
  const [dragged, setDragged] = useState<number>();
  const shown = dragged ?? value;
  const format =
    props.formatValue ??
    ((next: number) => (unit === undefined ? formatNumber(next) : `${formatNumber(next)} ${unit}`));
  return (
    <Box sx={props.sx}>
      <Typography id={labelId} variant="body2" gutterBottom>
        {props.label} : {format(shown)}
      </Typography>
      <Slider
        aria-labelledby={labelId}
        value={shown}
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        marks={marksOf(props.marks)}
        disabled={props.disabled}
        // La valeur est déjà écrite dans le libellé : une bulle au-dessus du curseur le masquerait.
        valueLabelDisplay="off"
        getAriaValueText={format}
        onChange={(_event, next) => {
          setDragged(single(next));
          onChange?.(single(next));
        }}
        onChangeCommitted={(_event, next) => {
          setDragged(undefined);
          if (single(next) !== value) onCommit(single(next));
        }}
      />
    </Box>
  );
}
