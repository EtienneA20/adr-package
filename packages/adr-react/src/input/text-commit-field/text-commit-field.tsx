import { TextField } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import { type KeyboardEvent, type ReactElement, type ReactNode, useState } from "react";

/**
 * Props de {@link TextCommitField}.
 *
 * @example
 * ```tsx
 * const props: ITextCommitFieldProps = { label: "Nom", value: name, onCommit: rename };
 * ```
 * @since 0.7.0
 */
export interface ITextCommitFieldProps {
  /** Libellé visible (aussi nom accessible du champ). */
  label: ReactNode;
  /** Valeur courante. */
  value: string;
  /**
   * Appelé à la validation (sortie du champ ou Entrée), avec le texte sans espaces autour,
   * seulement s'il a changé.
   */
  onCommit: (value: string) => void;
  /**
   * Accepte un texte vide. Par défaut `false` : un texte vide n'est pas validé, la valeur
   * courante revient.
   */
  allowEmpty?: boolean | undefined;
  /** Texte d'exemple affiché dans un champ vide. */
  placeholder?: string | undefined;
  /** Aide affichée sous le champ (format attendu). */
  helperText?: ReactNode;
  /** Champ désactivé. */
  disabled?: boolean | undefined;
  /** Champ obligatoire (astérisque et `aria-required`). */
  required?: boolean | undefined;
  /** Taille MUI du champ. */
  size?: "small" | "medium" | undefined;
  /** Occupe toute la largeur disponible. Par défaut `true`. */
  fullWidth?: boolean | undefined;
  /** Attribut `name` du champ natif. */
  name?: string | undefined;
  /** Identifiant du champ natif (généré sinon). */
  id?: string | undefined;
  /** Styles MUI du champ. */
  sx?: SxProps<Theme> | undefined;
}

/**
 * Champ texte contrôlé, hors formulaire, validé à la sortie du champ ou sur Entrée : une
 * validation par saisie, pas par frappe. Échap rétablit la valeur ; un texte vide est refusé
 * (sauf `allowEmpty`) et la valeur courante revient.
 *
 * À utiliser quand la validation déclenche une action (renommage annulable, requête) : nom
 * d'un élément dans un panneau, libellé modifiable sur place. Dans un formulaire
 * react-hook-form, utiliser `RHFTextField` (`@etiennea20/adr-react/form`).
 *
 * @param props - Voir {@link ITextCommitFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <TextCommitField label="Nom de la collection" value={collection.name} onCommit={rename} />
 * ```
 * @since 0.7.0
 */
export function TextCommitField(props: ITextCommitFieldProps): ReactElement {
  const { value, onCommit, allowEmpty = false } = props;
  const [draft, setDraft] = useState<string>();
  const commit = (): void => {
    if (draft === undefined) return;
    setDraft(undefined);
    const next = draft.trim();
    if ((next !== "" || allowEmpty) && next !== value) onCommit(next);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") commit();
    if (event.key === "Escape") setDraft(undefined);
  };
  return (
    <TextField
      id={props.id}
      name={props.name}
      label={props.label}
      placeholder={props.placeholder}
      size={props.size}
      fullWidth={props.fullWidth ?? true}
      disabled={props.disabled}
      required={props.required}
      helperText={props.helperText}
      sx={props.sx}
      value={draft ?? value}
      onChange={(event) => {
        setDraft(event.target.value);
      }}
      onBlur={commit}
      slotProps={{ htmlInput: { onKeyDown } }}
    />
  );
}
