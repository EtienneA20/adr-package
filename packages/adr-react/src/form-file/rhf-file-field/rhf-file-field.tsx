import { Button } from "@mui/material";
import { type ReactElement, useRef } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { FieldControl } from "../../form-shared";
import { FileList } from "../file-list";
import { HiddenFileInput } from "../hidden-file-input";
import { useFileSelection, withRejections } from "../use-file-selection";

/**
 * Props de {@link RHFFileField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFFileFieldProps<ILoanForm> = { name: "proof", label: "Justificatif", accept: ".pdf" };
 * ```
 * @since 0.3.0
 */
export interface IRHFFileFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Types acceptés, comme l'attribut `accept` (`.pdf,image/*`). */
  accept?: string | undefined;
  /** Taille maximale d'un fichier, en octets. */
  maxSize?: number | undefined;
  /** Plusieurs fichiers : la valeur est alors `File[]` (sinon `File | null`). */
  multiple?: boolean | undefined;
  /** Nombre maximal de fichiers (mode multiple). */
  maxFiles?: number | undefined;
  /** Libellé du bouton. Par défaut : « Choisir un fichier » (« Ajouter des fichiers » en multiple). */
  buttonLabel?: string | undefined;
}

/**
 * Champ de fichier : bouton qui ouvre le sélecteur du système, liste des fichiers choisis (nom,
 * taille, bouton pour retirer) et refus immédiat d'un fichier d'un type non accepté ou trop
 * lourd, avec un message sous le champ. La valeur est `File | null`, ou `File[]` en multiple.
 *
 * À utiliser dans un formulaire compact (pièce jointe, justificatif). Pour une zone de dépôt
 * visible : `RHFFileDropzoneField` ; pour une image avec aperçu : `RHFImageField`. L'envoi se fait à
 * la soumission (`FormData`).
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFFileFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFFileField name="proof" label="Justificatif de domicile" accept=".pdf,image/*" maxSize={5 * 1024 * 1024} />
 * ```
 * @since 0.3.0
 */
export function RHFFileField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFFileFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  const { ref: fieldRef } = field;
  const multiple = fieldProps.multiple === true;
  const selection = useFileSelection(field, fieldProps, multiple);
  const input = useRef<HTMLInputElement>(null);
  const defaultLabel = multiple ? "Ajouter des fichiers" : "Choisir un fichier";
  const locked = field.disabled === true || fieldProps.readOnly === true;
  return (
    <FieldControl
      base={fieldProps}
      state={withRejections(state, selection.rejections)}
      variant="fieldset"
    >
      <HiddenFileInput
        inputRef={input}
        accept={fieldProps.accept}
        multiple={multiple}
        name={field.name}
        onFiles={selection.add}
      />
      <FileList files={selection.files} disabled={locked} onRemove={selection.remove} />
      <div>
        <Button
          ref={fieldRef}
          variant="outlined"
          color="secondary"
          disabled={locked}
          onClick={() => input.current?.click()}
          onBlur={field.onBlur}
        >
          {fieldProps.buttonLabel ?? defaultLabel}
        </Button>
      </div>
    </FieldControl>
  );
}
