import { Box, Typography } from "@mui/material";
import { type KeyboardEvent, type ReactElement, useRef, useState } from "react";

import type { IMaterialSummary } from "../../material";

/**
 * Propriétés de {@link MaterialGrid}.
 *
 * @internal
 */
export interface IMaterialGridProps {
  /** Matériaux de la page. */
  readonly items: readonly IMaterialSummary[];
  /** Identifiant du matériau sélectionné. */
  readonly value: string | undefined;
  /** Nom accessible de la liste. */
  readonly label: string;
  /** Chargement en cours. */
  readonly busy: boolean;
  /** Lecture seule. */
  readonly disabled: boolean;
  /** Choix d'un matériau. */
  readonly onChoose: (summary: IMaterialSummary) => void;
}

/** Touches de déplacement dans la grille : décalage du rang, ou rang absolu. */
const MOVES: Readonly<Record<string, (index: number, count: number) => number>> = {
  ArrowRight: (index, count) => Math.min(count - 1, index + 1),
  ArrowDown: (index, count) => Math.min(count - 1, index + 1),
  ArrowLeft: (index) => Math.max(0, index - 1),
  ArrowUp: (index) => Math.max(0, index - 1),
  Home: () => 0,
  End: (_index, count) => count - 1,
};

/**
 * Vignette d'un matériau : image du catalogue, sinon pastille de sa couleur.
 *
 * @param props - Matériau.
 * @returns La vignette.
 */
function Thumbnail({ summary }: { readonly summary: IMaterialSummary }): ReactElement {
  const square = { width: "100%", aspectRatio: "1", borderRadius: 1, display: "block" };
  return summary.thumbnail === undefined ? (
    <Box sx={{ ...square, bgcolor: summary.color ?? "action.hover" }} />
  ) : (
    <Box component="img" src={summary.thumbnail} alt="" sx={{ ...square, objectFit: "cover" }} />
  );
}

/**
 * Option de la grille : vignette et nom.
 *
 * @param props - Matériau, état et rappels.
 * @returns L'option.
 */
function MaterialOption(props: {
  readonly summary: IMaterialSummary;
  readonly selected: boolean;
  readonly focusable: boolean;
  readonly disabled: boolean;
  readonly register: (element: HTMLDivElement | null) => void;
  readonly onFocus: () => void;
  readonly onChoose: (summary: IMaterialSummary) => void;
}): ReactElement {
  const { summary, selected, focusable, disabled, register, onFocus, onChoose } = props;
  return (
    <Box
      ref={register}
      role="option"
      aria-selected={selected}
      tabIndex={focusable ? 0 : -1}
      onFocus={onFocus}
      onClick={() => {
        if (!disabled) onChoose(summary);
      }}
      sx={{
        p: 0.5,
        border: 1,
        borderRadius: 1,
        borderColor: selected ? "primary.main" : "divider",
        bgcolor: selected ? "action.selected" : "transparent",
        cursor: disabled ? "default" : "pointer",
        minWidth: 0,
        "&:hover": { borderColor: disabled ? undefined : "text.secondary" },
        "&:focus-visible": { outline: 2, outlineColor: "primary.main", outlineOffset: 2 },
      }}
    >
      <Thumbnail summary={summary} />
      <Typography variant="caption" component="div" noWrap title={summary.name}>
        {summary.name}
      </Typography>
    </Box>
  );
}

/**
 * Grille de vignettes du catalogue, au rôle `listbox` : un seul arrêt de tabulation (focus
 * itinérant), flèches, Début et Fin pour se déplacer, Entrée ou Espace pour choisir.
 *
 * @param props - Voir {@link IMaterialGridProps}.
 * @returns La grille.
 * @internal
 */
export function MaterialGrid(props: IMaterialGridProps): ReactElement {
  const { items, value, disabled, onChoose } = props;
  const options = useRef<(HTMLDivElement | null)[]>([]);
  const selectedIndex = items.findIndex(({ id }) => id === value);
  const [active, setActive] = useState(Math.max(0, selectedIndex));
  const current = Math.min(active, items.length - 1);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const move = MOVES[event.key];
    const summary = items[current];
    if (move !== undefined) {
      event.preventDefault();
      const next = move(current, items.length);
      setActive(next);
      options.current[next]?.focus();
    } else if ((event.key === "Enter" || event.key === " ") && summary && !disabled) {
      event.preventDefault();
      onChoose(summary);
    }
  };
  return (
    <Box
      role="listbox"
      aria-label={props.label}
      aria-busy={props.busy}
      aria-disabled={disabled}
      onKeyDown={onKeyDown}
      sx={{
        display: "grid",
        gap: 1,
        gridTemplateColumns: "repeat(auto-fill, minmax(5.5rem, 1fr))",
      }}
    >
      {items.map((summary, index) => (
        <MaterialOption
          key={summary.id}
          summary={summary}
          selected={summary.id === value}
          focusable={index === current}
          disabled={disabled}
          register={(element) => {
            options.current[index] = element;
          }}
          onFocus={() => {
            setActive(index);
          }}
          onChoose={onChoose}
        />
      ))}
    </Box>
  );
}
