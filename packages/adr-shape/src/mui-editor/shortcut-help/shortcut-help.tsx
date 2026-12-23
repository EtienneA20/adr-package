import { formatShortcut } from "@etiennea20/adr-misc";
import { TooltipIconButton } from "@etiennea20/adr-react/mui";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  type SxProps,
  type Theme,
} from "@mui/material";
import { type ReactElement, useId } from "react";

import { HelpIcon } from "../../mui-icons";
import { type IShapeUiLocale, useShapeUiLocale } from "../../mui-theme";
import {
  DEFAULT_SHORTCUTS,
  type EEditorTool,
  EShortcutAction,
  type IShortcutBindings,
  useShapeEditor,
  useShapeEditorStore,
} from "../../react";

/**
 * Props de {@link ShortcutHelp}.
 *
 * @example
 * ```tsx
 * const props: IShortcutHelpProps = { bindings: { [EShortcutAction.TOOL_CALIBRATE]: ["k"] } };
 * ```
 * @since 0.2.0
 */
export interface IShortcutHelpProps {
  /** Liaisons propres à l'application, celles données à `useShortcuts`. */
  readonly bindings?: Partial<IShortcutBindings>;
  /** Styles MUI ajoutés au bouton. */
  readonly sx?: SxProps<Theme>;
}

/** Préfixe des actions qui choisissent un outil. */
const TOOL_PREFIX = "tool-";

/** Actions montrées avec la vue. */
const VIEW_ACTIONS: readonly EShortcutAction[] = [
  EShortcutAction.ZOOM_IN,
  EShortcutAction.ZOOM_OUT,
  EShortcutAction.ZOOM_FIT,
];

/** Ligne de l'aide : ce que fait la touche, et la touche. */
type HelpRow = readonly [description: string, keys: string];

/** Groupe de lignes sous un titre. */
interface IHelpGroup {
  readonly title: string;
  readonly rows: readonly HelpRow[];
}

/**
 * Nom d'une action.
 *
 * @param action - Action.
 * @param locale - Textes.
 * @returns Le nom de l'outil, ou de l'action.
 */
function actionName(action: EShortcutAction, locale: IShapeUiLocale): string {
  return action.startsWith(TOOL_PREFIX)
    ? locale.editor.tools[action.slice(TOOL_PREFIX.length) as EEditorTool]
    : locale.help.actions[action as keyof IShapeUiLocale["help"]["actions"]];
}

/**
 * Lignes de l'aide, par groupe ; une action sans touche n'y est pas.
 *
 * @param locale - Textes.
 * @param bindings - Liaisons.
 * @returns Les groupes.
 */
function helpGroups(locale: IShapeUiLocale, bindings: IShortcutBindings): readonly IHelpGroup[] {
  const rowsOf = (keep: (action: EShortcutAction) => boolean): HelpRow[] =>
    Object.values(EShortcutAction).flatMap((action): HelpRow[] => {
      const keys = bindings[action];
      if (keys.length === 0 || !keep(action)) return [];
      // Maj et Alt ne font que changer le pas des flèches : la première combinaison suffit.
      const shown = action.startsWith("nudge-") ? keys.slice(0, 1) : keys;
      return [[actionName(action, locale), shown.map((key) => formatShortcut(key)).join(" / ")]];
    });
  const isTool = (action: EShortcutAction): boolean => action.startsWith(TOOL_PREFIX);
  const isView = (action: EShortcutAction): boolean => VIEW_ACTIONS.includes(action);
  const { groups, gestures } = locale.help;
  return [
    { title: groups.tools, rows: rowsOf(isTool) },
    { title: groups.edit, rows: rowsOf((action) => !isTool(action) && !isView(action)) },
    {
      title: groups.view,
      rows: [...rowsOf(isView), ...gestures.map(([gesture, effect]): HelpRow => [effect, gesture])],
    },
  ];
}

/**
 * Groupe de lignes de l'aide.
 *
 * @param props - Titre et lignes.
 * @returns La section.
 */
function HelpGroup({ title, rows }: IHelpGroup): ReactElement {
  return (
    <Box component="section">
      <Typography component="h3" variant="subtitle2" gutterBottom>
        {title}
      </Typography>
      <Box component="dl" sx={{ m: 0 }}>
        {rows.map(([description, keys]) => (
          <Box
            key={description}
            sx={{
              display: "flex",
              justifyContent: "space-between",
              gap: 2,
              py: 0.75,
              borderBottom: 1,
              borderColor: "divider",
            }}
          >
            <Typography component="dt" variant="body2">
              {description}
            </Typography>
            <Typography
              component="dd"
              variant="body2"
              sx={{ m: 0, fontWeight: 600, textAlign: "right" }}
            >
              {keys}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

/**
 * Bouton d'aide et sa boîte de dialogue : tous les raccourcis clavier de l'éditeur et ses gestes.
 * La touche « ? » sur le canevas l'ouvre aussi. `ShapeEditor` l'affiche par défaut dans sa barre
 * d'outils ; dans une interface recomposée, le placer sous le même `ShapeEditorProvider` que le
 * canevas.
 *
 * @param props - Voir {@link IShortcutHelpProps}.
 * @returns Le bouton et la boîte de dialogue.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * <ShapeToolbar>
 *   <ShortcutHelp />
 * </ShapeToolbar>;
 * ```
 * @since 0.2.0
 */
export function ShortcutHelp({ bindings, sx }: IShortcutHelpProps): ReactElement {
  const locale = useShapeUiLocale();
  const store = useShapeEditorStore();
  const open = useShapeEditor((state) => state.helpOpen);
  const titleId = useId();
  const close = (): void => {
    store.setHelpOpen(false);
  };
  return (
    <>
      <TooltipIconButton
        label={locale.help.button}
        icon={<HelpIcon fontSize="small" />}
        sx={sx}
        onClick={() => {
          store.setHelpOpen(true);
        }}
      />
      <Dialog open={open} onClose={close} aria-labelledby={titleId} maxWidth="md" fullWidth>
        <DialogTitle id={titleId}>{locale.help.title}</DialogTitle>
        <DialogContent>
          <Box
            sx={{
              display: "grid",
              gap: 3,
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 22rem), 1fr))",
            }}
          >
            {helpGroups(locale, { ...DEFAULT_SHORTCUTS, ...bindings }).map(({ title, rows }) => (
              <HelpGroup key={title} title={title} rows={rows} />
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={close}>{locale.help.close}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
