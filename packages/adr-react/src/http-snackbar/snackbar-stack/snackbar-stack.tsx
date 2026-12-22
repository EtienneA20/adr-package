import {
  Alert,
  Box,
  Collapse,
  IconButton,
  Portal,
  Snackbar,
  type SnackbarCloseReason,
} from "@mui/material";
import type { ReactElement, SyntheticEvent } from "react";

import { CloseIcon } from "../../icons";
import { mergeSx, revealSx } from "../../mui-shared";
import type { ISnackbarItem } from "../snackbar-queue";

/**
 * Coin de l'écran où s'empilent les messages.
 *
 * @internal
 */
export interface ISnackbarOrigin {
  vertical: "top" | "bottom";
  horizontal: "left" | "center" | "right";
}

/**
 * Props de {@link SnackbarStack}.
 *
 * @internal
 */
export interface ISnackbarStackProps {
  /** Messages, du plus ancien au plus récent. */
  items: readonly ISnackbarItem[];
  /** Position sur grand écran. */
  origin: ISnackbarOrigin;
  /** Durée d'affichage selon le sens du message (`null` : jusqu'à la fermeture). */
  durations: Readonly<Record<ISnackbarItem["severity"], number | null>>;
  /** Nom du bouton de fermeture. */
  closeLabel: string;
  /** Demande la fermeture d'un message. */
  onClose: (id: number) => void;
  /** Le message a fini de disparaître. */
  onExited: (id: number) => void;
}

/** Rayon du bouton de fermeture et marge autour : le message a le rayon concentrique. */
const INNER_RADIUS = "0.4rem";
const INNER_PADDING = "4px";

const ALIGN = { left: "flex-start", center: "center", right: "flex-end" } as const;

/**
 * Un message : `Snackbar` de MUI (minuterie en pause au survol et au focus, touche Échap) placée
 * dans la pile au lieu d'être fixée seule à l'écran.
 *
 * @param props - Message et props de la pile.
 * @returns Le message.
 */
function StackItem(props: ISnackbarStackProps & { item: ISnackbarItem }): ReactElement {
  const { item, onClose, onExited } = props;
  const close = (event: Event | SyntheticEvent<unknown>, reason: SnackbarCloseReason): void => {
    if (reason === "clickaway") return;
    // Échap ne ferme qu'un message : les autres ignorent un évènement déjà traité.
    if (reason === "escapeKeyDown") event.preventDefault();
    onClose(item.id);
  };
  return (
    <Snackbar
      open={item.open}
      autoHideDuration={props.durations[item.severity]}
      onClose={close}
      slots={{ transition: Collapse }}
      slotProps={{
        transition: {
          onExited: () => {
            onExited(item.id);
          },
        },
      }}
      sx={{ position: "static", display: "block", transform: "none", pointerEvents: "auto" }}
    >
      <Box sx={{ py: 0.5 }}>
        <Alert
          variant="filled"
          severity={item.severity}
          role={item.severity === "error" ? "alert" : "status"}
          action={
            <IconButton
              color="inherit"
              aria-label={props.closeLabel}
              onClick={() => {
                onClose(item.id);
              }}
              sx={{ minWidth: 44, minHeight: 44, borderRadius: INNER_RADIUS }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          }
          sx={mergeSx(
            {
              alignItems: "center",
              p: INNER_PADDING,
              pl: 2,
              borderRadius: `calc(${INNER_RADIUS} + ${INNER_PADDING})`,
              overflowWrap: "anywhere",
              "& .MuiAlert-action": { p: 0, m: 0, ml: "auto" },
            },
            revealSx(),
          )}
        >
          {item.message}
        </Alert>
      </Box>
    </Snackbar>
  );
}

/**
 * Pile de messages dans un coin de l'écran (toute la largeur sur mobile), le plus récent au bord.
 *
 * Le portail n'existe que s'il y a un message : créé après l'ouverture d'un dialogue, il échappe
 * au `aria-hidden` que MUI pose alors sur le reste de la page, et le message est bien annoncé.
 *
 * @param props - Voir {@link ISnackbarStackProps}.
 * @returns La pile, ou rien sans message.
 * @internal
 */
export function SnackbarStack(props: ISnackbarStackProps): ReactElement | null {
  const { items, origin } = props;
  if (items.length === 0) return null;
  return (
    <Portal>
      <Box
        sx={{
          position: "fixed",
          zIndex: "snackbar",
          [origin.vertical]: { xs: 8, sm: 24 },
          left: { xs: 8, sm: 24 },
          right: { xs: 8, sm: 24 },
          display: "flex",
          flexDirection: origin.vertical === "bottom" ? "column" : "column-reverse",
          alignItems: { xs: "stretch", sm: ALIGN[origin.horizontal] },
          pointerEvents: "none",
          "& > *": { width: { sm: 400 }, maxWidth: "100%" },
        }}
      >
        {items.map((item) => (
          <StackItem key={item.id} {...props} item={item} />
        ))}
      </Box>
    </Portal>
  );
}
