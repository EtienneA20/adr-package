import type { FilterNode, IResolvedField } from "@etiennea20/adr-misc/contract";
import {
  Badge,
  Button,
  Checkbox,
  InputAdornment,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Popover,
  Stack,
  TextField,
} from "@mui/material";
import { type ReactElement, type ReactNode, useEffect, useState } from "react";

import { SearchIcon } from "../../icons";
import type { DataTableDensity } from "../data-table-types";
import { FilterPanel } from "../filter-panel";

/**
 * Bouton qui ouvre un menu ou un panneau, ancré sous lui.
 *
 * @param props - Libellé, badge, type et contenu (fonction de fermeture fournie).
 * @returns Le bouton et son menu.
 */
function MenuButton(props: {
  label: string;
  badge?: number | undefined;
  kind: "menu" | "popover";
  children: (close: () => void) => ReactNode;
}): ReactElement {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const close = (): void => {
    setAnchor(null);
  };
  const button = (
    <Button
      color="secondary"
      aria-haspopup={props.kind === "menu" ? "menu" : "dialog"}
      aria-expanded={anchor !== null}
      onClick={(event) => {
        setAnchor(event.currentTarget);
      }}
    >
      {props.label}
    </Button>
  );
  const Container = props.kind === "menu" ? Menu : Popover;
  return (
    <>
      {props.badge ? (
        <Badge badgeContent={props.badge} color="primary">
          {button}
        </Badge>
      ) : (
        button
      )}
      <Container anchorEl={anchor} open={anchor !== null} onClose={close}>
        {props.children(close)}
      </Container>
    </>
  );
}

/**
 * Recherche globale, appliquée une fois la frappe terminée.
 *
 * @param props - Recherche courante, libellé et gestionnaire.
 * @returns Le champ de recherche.
 */
function SearchInput(props: {
  value: string;
  label: string;
  onChange: (value: string) => void;
}): ReactElement {
  const [text, setText] = useState(props.value);
  const { value, onChange } = props;
  useEffect(() => {
    if (text === value) return undefined;
    const timer = setTimeout(() => {
      onChange(text);
    }, 300);
    return () => {
      clearTimeout(timer);
    };
  }, [text, value, onChange]);
  return (
    <TextField
      type="search"
      size="small"
      label={props.label}
      value={text}
      onChange={(event) => {
        setText(event.target.value);
      }}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        },
      }}
      sx={{ flex: { xs: "1 1 100%", sm: "0 1 18rem" } }}
    />
  );
}

/** Une colonne du menu des colonnes. */
interface IColumnToggle {
  field: string;
  header: string;
  visible: boolean;
  locked: boolean;
}

/**
 * Menu des colonnes affichées (cases à cocher).
 *
 * @param props - Colonnes et gestionnaire.
 * @returns Le bouton et son menu.
 */
function ColumnsMenu(props: {
  items: readonly IColumnToggle[];
  onToggle: (field: string) => void;
}): ReactElement {
  return (
    <MenuButton label="Colonnes" kind="menu">
      {() =>
        props.items.map((item) => (
          <MenuItem
            key={item.field}
            role="menuitemcheckbox"
            aria-checked={item.visible}
            disabled={item.locked}
            onClick={() => {
              props.onToggle(item.field);
            }}
          >
            <ListItemIcon>
              <Checkbox
                edge="start"
                checked={item.visible}
                tabIndex={-1}
                size="small"
                slotProps={{ input: { "aria-hidden": true } }}
              />
            </ListItemIcon>
            <ListItemText>{item.header}</ListItemText>
          </MenuItem>
        ))
      }
    </MenuButton>
  );
}

/** Libellés des densités. */
const DENSITY_LABELS: Readonly<Record<DataTableDensity, string>> = {
  compact: "Compacte",
  standard: "Standard",
  comfortable: "Confortable",
};

/**
 * Menu de densité des lignes.
 *
 * @param props - Densité courante et gestionnaire.
 * @returns Le bouton et son menu.
 */
function DensityMenu(props: {
  value: DataTableDensity;
  onChange: (density: DataTableDensity) => void;
}): ReactElement {
  return (
    <MenuButton label="Densité" kind="menu">
      {(close) =>
        (Object.keys(DENSITY_LABELS) as DataTableDensity[]).map((value) => (
          <MenuItem
            key={value}
            role="menuitemradio"
            aria-checked={value === props.value}
            selected={value === props.value}
            onClick={() => {
              props.onChange(value);
              close();
            }}
          >
            {DENSITY_LABELS[value]}
          </MenuItem>
        ))
      }
    </MenuButton>
  );
}

/**
 * Props de {@link DataTableToolbar}.
 *
 * @internal
 */
export interface IDataTableToolbarProps {
  /** Recherche globale, si elle est proposée. */
  search?: { value: string; label: string; onChange: (value: string) => void } | undefined;
  /** Filtre, s'il est proposé (champs filtrables du contrat). */
  filter?:
    | {
        fields: readonly IResolvedField[];
        value: FilterNode | undefined;
        count: number;
        onApply: (filter: FilterNode | undefined) => void;
      }
    | undefined;
  /** Colonnes masquables, si le menu est proposé. */
  columns?: { items: readonly IColumnToggle[]; onToggle: (field: string) => void } | undefined;
  /** Densité, si le menu est proposé. */
  density?: { value: DataTableDensity; onChange: (density: DataTableDensity) => void } | undefined;
  /** Export CSV des lignes affichées, s'il est proposé. */
  onExport?: (() => void) | undefined;
}

/**
 * Barre d'outils du tableau : recherche, filtres, colonnes, densité et export.
 *
 * @param props - Voir {@link IDataTableToolbarProps}.
 * @returns La barre d'outils.
 * @internal
 */
export function DataTableToolbar({
  search,
  filter,
  columns,
  density,
  onExport,
}: IDataTableToolbarProps): ReactElement {
  return (
    <Stack
      direction="row"
      spacing={1}
      useFlexGap
      sx={{ p: 1.5, flexWrap: "wrap", alignItems: "center" }}
    >
      {search ? <SearchInput {...search} /> : null}
      {filter ? (
        <MenuButton label="Filtres" badge={filter.count} kind="popover">
          {(close) => (
            <FilterPanel
              fields={filter.fields}
              filter={filter.value}
              onApply={(next) => {
                filter.onApply(next);
                close();
              }}
            />
          )}
        </MenuButton>
      ) : null}
      {columns ? <ColumnsMenu {...columns} /> : null}
      {density ? <DensityMenu {...density} /> : null}
      {onExport ? (
        <Button color="secondary" onClick={onExport}>
          Exporter en CSV
        </Button>
      ) : null}
    </Stack>
  );
}
