import { interpolate } from "@etiennea20/adr-misc";
import {
  Alert,
  Button,
  Chip,
  LinearProgress,
  Pagination,
  Stack,
  TextField,
  Typography,
  type SxProps,
  type Theme,
} from "@mui/material";
import { type ReactElement, useState } from "react";

import type { IMaterial, IMaterialCatalog, IMaterialQuery, IMaterialSummary } from "../../material";
import { mergeSx } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { useMaterialCatalog } from "../../react";
import { MaterialGrid } from "../material-grid";

/** Taille de page par défaut : une grille de 3 × 4 ou 4 × 3 vignettes. */
const DEFAULT_PAGE_SIZE = 12;

/**
 * Propriétés de {@link MaterialPicker}.
 *
 * @example
 * ```tsx
 * const props: IMaterialPickerProps = { catalog, value: "noyer", onChange: setMaterial };
 * ```
 * @since 0.1.0
 */
export interface IMaterialPickerProps {
  /** Catalogue interrogé (mémoïsé par l'application). */
  readonly catalog: IMaterialCatalog;
  /** Identifiant du matériau sélectionné. */
  readonly value?: string;
  /** Reçoit le matériau choisi, chargé par `catalog.load`. */
  readonly onChange: (material: IMaterial) => void;
  /** Nombre de vignettes par page (défaut 12). */
  readonly pageSize?: number;
  /** Lecture seule. */
  readonly disabled?: boolean;
  /** Nom accessible de la grille (défaut : `material.catalog` de la locale). */
  readonly label?: string;
  /** Styles MUI ajoutés au cadre du catalogue. */
  readonly sx?: SxProps<Theme>;
}

/**
 * Requête du catalogue, sans champ vide.
 *
 * @param text - Recherche.
 * @param tags - Étiquettes retenues.
 * @param page - Page (à partir de 1).
 * @param pageSize - Taille de page.
 * @returns La requête.
 */
function queryOf(
  text: string,
  tags: readonly string[],
  page: number,
  pageSize: number,
): IMaterialQuery {
  return {
    ...(text.trim() === "" ? {} : { text: text.trim() }),
    ...(tags.length === 0 ? {} : { tags }),
    offset: (page - 1) * pageSize,
    limit: pageSize,
  };
}

/**
 * Étiquettes proposées : celles de la page et celles déjà retenues, triées.
 *
 * @param items - Matériaux de la page.
 * @param selected - Étiquettes retenues.
 * @returns Les étiquettes.
 */
function tagsOf(items: readonly IMaterialSummary[], selected: readonly string[]): string[] {
  return [...new Set([...items.flatMap(({ tags }) => tags), ...selected])].sort((a, b) =>
    a.localeCompare(b),
  );
}

/**
 * Message d'une raison d'échec.
 *
 * @param error - Raison.
 * @returns Le message.
 */
function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Choix d'un matériau dans un catalogue : recherche, filtre par étiquette, grille de vignettes
 * (rôle `listbox`, flèches, Entrée) et pagination. Le matériau choisi est chargé
 * (`catalog.load`) puis passé à `onChange` ; une erreur du catalogue s'affiche avec un bouton
 * pour réessayer. Les textes viennent de la locale (`ShapeUiLocaleProvider`).
 *
 * @param props - Voir {@link IMaterialPickerProps}.
 * @returns Le sélecteur.
 * @example
 * ```tsx
 * const catalog = useMemo(() => createMemoryCatalog(materials), [materials]);
 * <MaterialPicker catalog={catalog} value={material?.id} onChange={setMaterial} />;
 * ```
 * @since 0.1.0
 */
export function MaterialPicker(props: IMaterialPickerProps): ReactElement {
  const { catalog, onChange, pageSize = DEFAULT_PAGE_SIZE, disabled = false } = props;
  const locale = useShapeUiLocale().material;
  const [text, setText] = useState("");
  const [tags, setTags] = useState<readonly string[]>([]);
  const [page, setPage] = useState(1);
  const [loadError, setLoadError] = useState<string>();
  const state = useMaterialCatalog(catalog, queryOf(text, tags, page, pageSize));
  const toggleTag = (tag: string): void => {
    setTags(tags.includes(tag) ? tags.filter((item) => item !== tag) : [...tags, tag]);
    setPage(1);
  };
  const choose = (summary: IMaterialSummary): void => {
    setLoadError(undefined);
    catalog.load(summary.id).then(onChange, (error: unknown) => {
      setLoadError(messageOf(error));
    });
  };
  const failure = state.error?.message ?? loadError;
  return (
    <Stack spacing={1.5} sx={mergeSx(props.sx)}>
      <TextField
        size="small"
        type="search"
        label={locale.search}
        value={text}
        disabled={disabled}
        onChange={(event) => {
          setText(event.target.value);
          setPage(1);
        }}
      />
      <TagFilter tags={tagsOf(state.items, tags)} selected={tags} onToggle={toggleTag} />
      <CatalogStatus
        loading={state.loading}
        empty={!state.loading && state.items.length === 0 && !state.error}
        failure={failure}
        onRetry={
          state.error
            ? () => {
                state.reload();
              }
            : undefined
        }
      />
      <MaterialGrid
        items={state.items}
        value={props.value}
        label={props.label ?? locale.catalog}
        busy={state.loading}
        disabled={disabled}
        onChoose={choose}
      />
      <CatalogPages count={Math.ceil(state.total / pageSize)} page={page} onChange={setPage} />
    </Stack>
  );
}

/**
 * Filtre par étiquette : une puce bascule par étiquette (`aria-pressed`).
 *
 * @param props - Étiquettes, retenues, bascule.
 * @returns Les puces, ou rien sans étiquette.
 */
function TagFilter(props: {
  readonly tags: readonly string[];
  readonly selected: readonly string[];
  readonly onToggle: (tag: string) => void;
}): ReactElement | null {
  const locale = useShapeUiLocale().material;
  if (props.tags.length === 0) return null;
  return (
    <Stack
      direction="row"
      useFlexGap
      spacing={0.5}
      sx={{ flexWrap: "wrap" }}
      aria-label={locale.tags}
      role="group"
    >
      {props.tags.map((tag) => {
        const pressed = props.selected.includes(tag);
        return (
          <Chip
            key={tag}
            label={tag}
            size="small"
            variant={pressed ? "filled" : "outlined"}
            color={pressed ? "primary" : "default"}
            aria-pressed={pressed}
            onClick={() => {
              props.onToggle(tag);
            }}
          />
        );
      })}
    </Stack>
  );
}

/**
 * État du catalogue : chargement, erreur (avec « Réessayer » pour une requête du catalogue),
 * aucun résultat.
 *
 * @param props - Chargement, absence de résultat, message d'échec, nouvelle tentative.
 * @returns La barre de progression, l'alerte et le message d'absence de résultat.
 */
function CatalogStatus(props: {
  readonly loading: boolean;
  readonly empty: boolean;
  readonly failure: string | undefined;
  readonly onRetry: (() => void) | undefined;
}): ReactElement {
  const locale = useShapeUiLocale().material;
  const { onRetry } = props;
  return (
    <>
      {props.loading && <LinearProgress aria-label={locale.loading} />}
      {props.failure !== undefined && (
        <Alert
          severity="error"
          action={
            onRetry && (
              <Button
                color="inherit"
                size="small"
                onClick={() => {
                  onRetry();
                }}
              >
                {locale.retry}
              </Button>
            )
          }
        >
          {interpolate(locale.error, { message: props.failure })}
        </Alert>
      )}
      {props.empty && (
        <Typography variant="body2" color="text.secondary">
          {locale.noResult}
        </Typography>
      )}
    </>
  );
}

/**
 * Pagination du catalogue, libellée dans la locale ; rien pour une seule page.
 *
 * @param props - Nombre de pages, page courante, changement.
 * @returns La pagination.
 */
function CatalogPages(props: {
  readonly count: number;
  readonly page: number;
  readonly onChange: (page: number) => void;
}): ReactElement | null {
  const locale = useShapeUiLocale().material;
  if (props.count <= 1) return null;
  return (
    <Pagination
      size="small"
      count={props.count}
      page={props.page}
      aria-label={locale.pages}
      getItemAriaLabel={(type, item) => {
        if (type === "previous") return locale.previousPage;
        if (type === "next") return locale.nextPage;
        return interpolate(locale.page, { page: String(item) });
      }}
      onChange={(_event, next) => {
        props.onChange(next);
      }}
    />
  );
}
