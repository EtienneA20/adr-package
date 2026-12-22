import { Box, IconButton, Tooltip } from "@mui/material";
import type { ReactElement, ReactNode } from "react";

import { useCopyToClipboard } from "../../hooks";
import { CheckIcon, CopyIcon } from "../../icons";
import { IconSwap } from "../../mui-shared";
import { VisuallyHidden } from "../../ui";

/**
 * Props de {@link CopyableText}.
 *
 * @example
 * ```tsx
 * const props: ICopyableTextProps = { text: "req-42", label: "Copier la référence" };
 * ```
 * @since 0.3.0
 */
export interface ICopyableTextProps {
  /** Texte copié dans le presse-papiers (et affiché si `children` est absent). */
  text: string;
  /** Contenu affiché à la place de `text` (texte formaté, lien…). */
  children?: ReactNode;
  /** Nom accessible du bouton de copie. Par défaut : « Copier ». */
  label?: string | undefined;
  /** Message affiché après une copie réussie. Par défaut : « Copié ». */
  copiedLabel?: string | undefined;
  /** Affiche le texte en police à chasse fixe (identifiant, code). Par défaut `true`. */
  monospace?: boolean | undefined;
  /** Appelé après une copie réussie, avec le texte copié. */
  onCopy?: ((text: string) => void) | undefined;
}

/** Police de code des conventions d'UI (identique au thème). */
const CODE_FONT = 'ui-monospace, "Cascadia Code", "JetBrains Mono", Menlo, Consolas, monospace';

/**
 * Affiche un texte suivi d'un bouton qui le copie dans le presse-papiers, avec une
 * confirmation visible et annoncée aux lecteurs d'écran.
 *
 * À utiliser pour un identifiant à transmettre (référence d'erreur, numéro de dossier, clé
 * d'API). Si le presse-papiers est indisponible (contexte non sécurisé, refus du navigateur),
 * le bouton l'indique au lieu d'échouer silencieusement.
 *
 * @param props - Voir {@link ICopyableTextProps}.
 * @returns Le texte et son bouton de copie.
 * @example
 * ```tsx
 * <CopyableText text={error.requestId} label="Copier la référence" />
 * ```
 * @since 0.3.0
 */
export function CopyableText({
  text,
  children,
  label = "Copier",
  copiedLabel = "Copié",
  monospace = true,
  onCopy,
}: ICopyableTextProps): ReactElement {
  const { copy: copyText, status } = useCopyToClipboard();
  const copy = async (): Promise<void> => {
    if (await copyText(text)) onCopy?.(text);
  };

  const feedback = { idle: "", copied: copiedLabel, failed: "Copie impossible" }[status];

  return (
    <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
      <Box component="span" sx={monospace ? { fontFamily: CODE_FONT } : undefined}>
        {children ?? text}
      </Box>
      <Tooltip title={feedback || label}>
        <IconButton size="small" aria-label={label} onClick={() => void copy()}>
          <IconSwap
            from={<CopyIcon fontSize="small" />}
            to={<CheckIcon fontSize="small" />}
            active={status === "copied"}
          />
        </IconButton>
      </Tooltip>
      <VisuallyHidden>
        <span role="status">{feedback}</span>
      </VisuallyHidden>
    </Box>
  );
}
