import { TextField } from "@mui/material";
import { type KeyboardEvent, type ReactElement, useState } from "react";

/**
 * Props de {@link TextCommitField}.
 *
 * @internal
 */
export interface ITextCommitFieldProps {
  /** Libellé (nom accessible). */
  readonly label: string;
  /** Valeur courante. */
  readonly value: string;
  /** Appelé à la validation (sortie ou Entrée) si le texte, sans espaces autour, a changé. */
  readonly onCommit: (value: string) => void;
  /** Champ en lecture seule. */
  readonly disabled?: boolean;
  /** Aide affichée sous le champ (format attendu). */
  readonly helperText?: string;
}

/**
 * Champ texte contrôlé par le document, validé à la sortie ou sur Entrée (une commande par
 * saisie, pas par frappe) ; Échap rétablit la valeur, un texte vide est refusé.
 *
 * @param props - Voir {@link ITextCommitFieldProps}.
 * @returns Le champ.
 * @internal
 */
export function TextCommitField({
  label,
  value,
  onCommit,
  disabled,
  helperText,
}: ITextCommitFieldProps): ReactElement {
  const [draft, setDraft] = useState<string>();
  const commit = (): void => {
    if (draft === undefined) return;
    setDraft(undefined);
    const next = draft.trim();
    if (next !== "" && next !== value) onCommit(next);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") commit();
    if (event.key === "Escape") setDraft(undefined);
  };
  return (
    <TextField
      label={label}
      size="small"
      fullWidth
      disabled={disabled}
      helperText={helperText}
      value={draft ?? value}
      onChange={(event) => {
        setDraft(event.target.value);
      }}
      onBlur={commit}
      slotProps={{ htmlInput: { onKeyDown } }}
    />
  );
}
