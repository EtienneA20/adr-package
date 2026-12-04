import { formatBytes } from "@etiennea20/adr-misc";
import { Box, Typography } from "@mui/material";
import { type DragEvent, type KeyboardEvent, type ReactElement, useRef, useState } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { FieldControl } from "../../form-shared";
import { FileList } from "../file-list";
import { HiddenFileInput } from "../hidden-file-input";
import { useFileSelection, withRejections } from "../use-file-selection";

/**
 * Props de {@link RHFFileDropzoneField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFFileDropzoneFieldProps<IImportForm> = { name: "files", label: "Fichiers", maxFiles: 5 };
 * ```
 * @since 0.3.0
 */
export interface IRHFFileDropzoneFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Types acceptés, comme l'attribut `accept` (`.csv,.xlsx`). */
  accept?: string | undefined;
  /** Taille maximale d'un fichier, en octets. */
  maxSize?: number | undefined;
  /** Nombre maximal de fichiers. */
  maxFiles?: number | undefined;
  /** Texte de la zone. Par défaut : « Glissez-déposez vos fichiers ici, ou cliquez pour les choisir ». */
  prompt?: string | undefined;
}

/**
 * Rappel des contraintes affiché dans la zone (« 5 Mo au plus, 3 fichiers au plus »).
 *
 * @param props - Contraintes du champ.
 * @returns Le texte, vide sans contrainte.
 */
function constraintsText(props: {
  accept?: string | undefined;
  maxSize?: number | undefined;
  maxFiles?: number | undefined;
}): string {
  return [
    props.accept ? `Formats : ${props.accept.replaceAll(",", ", ")}` : "",
    props.maxSize === undefined ? "" : `${formatBytes(props.maxSize)} au plus par fichier`,
    props.maxFiles === undefined ? "" : `${props.maxFiles} fichier(s) au plus`,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** Props de la zone cliquable. */
interface IDropZoneProps {
  zoneRef: (element: HTMLElement | null) => void;
  locked: boolean;
  constraintsId: string;
  prompt: string;
  constraints: string;
  onOpen: () => void;
  onFiles: (files: File[]) => void;
  onBlur: () => void;
}

/**
 * Zone cliquable et cible de dépôt, mise en évidence pendant un glisser.
 *
 * @param props - Voir {@link IDropZoneProps}.
 * @returns La zone.
 */
function DropZone({
  zoneRef,
  locked,
  constraintsId,
  prompt,
  constraints,
  onOpen,
  onFiles,
  onBlur,
}: IDropZoneProps): ReactElement {
  const [dragging, setDragging] = useState(false);
  return (
    <Box
      ref={zoneRef}
      role="button"
      tabIndex={locked ? -1 : 0}
      aria-disabled={locked}
      aria-describedby={constraintsId}
      onClick={onOpen}
      onKeyDown={(event: KeyboardEvent) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      }}
      onDragOver={(event: DragEvent) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => {
        setDragging(false);
      }}
      onDrop={(event: DragEvent) => {
        event.preventDefault();
        setDragging(false);
        if (!locked) onFiles(Array.from(event.dataTransfer.files));
      }}
      onBlur={onBlur}
      sx={{
        p: 3,
        textAlign: "center",
        border: 1,
        borderStyle: "dashed",
        borderRadius: 1,
        borderColor: dragging ? "primary.main" : "divider",
        bgcolor: dragging ? "action.selected" : "transparent",
        cursor: locked ? "default" : "pointer",
      }}
    >
      <Typography>{prompt}</Typography>
      <Typography id={constraintsId} variant="body2" color="text.secondary">
        {constraints}
      </Typography>
    </Box>
  );
}

/**
 * Zone de dépôt de fichiers : glisser-déposer, ou clic / Entrée / Espace pour ouvrir le
 * sélecteur du système ; contraintes rappelées dans la zone, refus immédiat des fichiers non
 * acceptés, liste des fichiers retenus avec un bouton pour les retirer. La valeur est `File[]`.
 *
 * À utiliser pour joindre plusieurs fichiers ou importer des données (CSV). Pour une pièce
 * jointe dans un formulaire compact : `RHFFileField`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFFileDropzoneFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFFileDropzoneField name="covers" label="Couvertures" accept="image/*" maxSize={2_000_000} maxFiles={10} />
 * ```
 * @since 0.3.0
 */
export function RHFFileDropzoneField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFFileDropzoneFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  const { ref: fieldRef } = field;
  const selection = useFileSelection(field, fieldProps, true);
  const input = useRef<HTMLInputElement>(null);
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
        multiple
        name={field.name}
        onFiles={selection.add}
      />
      <DropZone
        zoneRef={fieldRef}
        locked={locked}
        constraintsId={`${state.inputId}-constraints`}
        prompt={
          fieldProps.prompt ?? "Glissez-déposez vos fichiers ici, ou cliquez pour les choisir"
        }
        constraints={constraintsText(fieldProps)}
        onOpen={() => {
          if (!locked) input.current?.click();
        }}
        onFiles={selection.add}
        onBlur={field.onBlur}
      />
      <FileList files={selection.files} disabled={locked} onRemove={selection.remove} />
    </FieldControl>
  );
}
