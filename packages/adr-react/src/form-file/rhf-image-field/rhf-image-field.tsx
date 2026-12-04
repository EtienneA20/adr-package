import { Box, Button, Stack } from "@mui/material";
import { type ReactElement, useEffect, useMemo, useRef } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { FieldControl } from "../../form-shared";
import { HiddenFileInput } from "../hidden-file-input";
import { useFileSelection, withRejections } from "../use-file-selection";

/**
 * Props de {@link RHFImageField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFImageFieldProps<IBookForm> = { name: "cover", label: "Couverture", alt: "Couverture du livre" };
 * ```
 * @since 0.3.0
 */
export interface IRHFImageFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Texte alternatif de l'aperçu. */
  alt: string;
  /** Adresse de l'image actuelle (déjà enregistrée), affichée tant qu'aucun fichier n'est choisi. */
  currentUrl?: string | undefined;
  /** Types acceptés. Par défaut : `image/*`. */
  accept?: string | undefined;
  /** Taille maximale, en octets. */
  maxSize?: number | undefined;
  /** Hauteur de l'aperçu, en pixels. Par défaut 160. */
  previewHeight?: number | undefined;
}

/**
 * Adresse temporaire d'un fichier pour l'aperçu, libérée quand le fichier change ou que le
 * composant disparaît.
 *
 * @param file - Fichier choisi.
 * @returns L'adresse, ou `undefined` sans fichier.
 */
function useObjectUrl(file: File | undefined): string | undefined {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : undefined), [file]);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  return url;
}

/**
 * Boutons du champ image : choisir (ou remplacer) et retirer.
 *
 * @param props - État et gestionnaires.
 * @returns Les boutons.
 */
function ImageActions(props: {
  buttonRef: (element: HTMLElement | null) => void;
  hasPreview: boolean;
  hasFile: boolean;
  locked: boolean;
  onChoose: () => void;
  onRemove: () => void;
  onBlur: () => void;
}): ReactElement {
  const { buttonRef, hasPreview, hasFile, locked, onChoose, onRemove, onBlur } = props;
  return (
    <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
      <Button
        ref={buttonRef}
        variant="outlined"
        color="secondary"
        disabled={locked}
        onClick={onChoose}
        onBlur={onBlur}
      >
        {hasPreview ? "Remplacer l'image" : "Choisir une image"}
      </Button>
      {hasFile ? (
        <Button color="secondary" disabled={locked} onClick={onRemove}>
          {"Retirer l'image"}
        </Button>
      ) : null}
    </Stack>
  );
}

/**
 * Champ d'image avec aperçu : choix d'un fichier image (type et taille vérifiés), aperçu
 * immédiat, boutons pour remplacer ou retirer l'image ; l'image déjà enregistrée
 * (`currentUrl`) est affichée tant qu'aucun fichier n'est choisi. La valeur est `File | null`.
 *
 * À utiliser pour une image unique (couverture, photo de profil, logo).
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFImageFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFImageField name="cover" label="Couverture" alt="Couverture du livre" currentUrl={book.coverUrl} maxSize={2_000_000} />
 * ```
 * @since 0.3.0
 */
export function RHFImageField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFImageFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  const { ref: fieldRef } = field;
  const constraints = { accept: fieldProps.accept ?? "image/*", maxSize: fieldProps.maxSize };
  const selection = useFileSelection(field, constraints, false);
  const input = useRef<HTMLInputElement>(null);
  const preview = useObjectUrl(selection.files[0]) ?? fieldProps.currentUrl;
  const locked = field.disabled === true || fieldProps.readOnly === true;
  return (
    <FieldControl
      base={fieldProps}
      state={withRejections(state, selection.rejections)}
      variant="fieldset"
    >
      <HiddenFileInput
        inputRef={input}
        accept={constraints.accept}
        multiple={false}
        name={field.name}
        onFiles={selection.add}
      />
      {preview ? (
        <Box
          component="img"
          src={preview}
          alt={fieldProps.alt}
          sx={{
            height: fieldProps.previewHeight ?? 160,
            maxWidth: "100%",
            objectFit: "contain",
            alignSelf: "flex-start",
            border: 1,
            borderColor: "divider",
            borderRadius: 1,
          }}
        />
      ) : null}
      <ImageActions
        buttonRef={fieldRef}
        hasPreview={preview !== undefined}
        hasFile={selection.files.length > 0}
        locked={locked}
        onChoose={() => input.current?.click()}
        onRemove={() => {
          selection.remove(0);
        }}
        onBlur={field.onBlur}
      />
    </FieldControl>
  );
}
