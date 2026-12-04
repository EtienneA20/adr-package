import { Box, Button, FormHelperText, IconButton, Stack, Typography } from "@mui/material";
import type { ReactElement, ReactNode } from "react";
import {
  type Control,
  type FieldArray as FieldArrayItem,
  type FieldArrayPath,
  type FieldArrayWithId,
  type FieldValues,
  get,
  useFieldArray,
  useFormState,
} from "react-hook-form";

import { CloseIcon } from "../../icons";
import { useRHFFormContext } from "../use-rhf-form-context";

/**
 * Ce que reçoit `renderItem` pour afficher un élément de {@link RHFFieldArray}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin de la liste.
 * @example
 * ```tsx
 * const render = ({ index }: IRHFFieldArrayItem<IBookForm, "authors">) => (
 *   <RHFTextField name={`authors.${index}.name`} label="Nom" />
 * );
 * ```
 * @since 0.3.0
 */
export interface IRHFFieldArrayItem<
  TValues extends FieldValues,
  TName extends FieldArrayPath<TValues>,
> {
  /** Position de l'élément dans la liste, pour composer les chemins de ses champs (authors.0.name). */
  index: number;
  /** Élément, avec son identifiant stable `id` (à ne pas utiliser comme valeur). */
  item: FieldArrayWithId<TValues, TName>;
}

/**
 * Props de {@link RHFFieldArray}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin de la liste.
 * @example
 * ```tsx
 * const props: IRHFFieldArrayProps<IBookForm, "authors"> = {
 *   name: "authors",
 *   label: "Auteurs",
 *   createItem: () => ({ name: "" }),
 *   renderItem: ({ index }) => null,
 * };
 * ```
 * @since 0.3.0
 */
export interface IRHFFieldArrayProps<
  TValues extends FieldValues,
  TName extends FieldArrayPath<TValues>,
> {
  /** Chemin de la liste dans les valeurs du formulaire. */
  name: TName;
  /** Titre de la liste (légende du groupe). */
  label: ReactNode;
  /** Crée la valeur d'un nouvel élément, ajouté par le bouton « Ajouter ». */
  createItem: () => FieldArrayItem<TValues, TName>;
  /** Affiche les champs d'un élément. */
  renderItem: (item: IRHFFieldArrayItem<TValues, TName>) => ReactNode;
  /** Contrôle du formulaire ; facultatif dans un `RHFForm`. */
  control?: Control<TValues> | undefined;
  /** Libellé du bouton d'ajout. Par défaut : « Ajouter ». */
  addLabel?: string | undefined;
  /** Nom accessible du bouton de suppression d'un élément. Par défaut : « Supprimer l'élément n ». */
  removeLabel?: ((index: number) => string) | undefined;
  /** Nombre minimal d'éléments : la suppression est bloquée en dessous. Par défaut 0. */
  minItems?: number | undefined;
  /** Nombre maximal d'éléments : l'ajout est bloqué au-delà. */
  maxItems?: number | undefined;
  /** Texte affiché quand la liste est vide. */
  emptyText?: ReactNode;
}

/** Erreur d'une liste dans l'arbre d'erreurs (sur la liste elle-même ou sa racine). */
interface IListError {
  message?: string;
  root?: { message?: string };
}

/**
 * Message d'erreur d'une liste : celui de sa racine (`root`) ou de la liste elle-même.
 *
 * @param error - Erreur de la liste dans l'arbre d'erreurs.
 * @returns Le message, s'il y en a un.
 */
function listErrorMessage(error: unknown): string | undefined {
  const listError = error as IListError | undefined;
  return listError?.root?.message ?? listError?.message;
}

/**
 * Titre d'une liste et texte affiché quand elle est vide.
 *
 * @param props - Titre, texte et état vide.
 * @returns La légende et le texte éventuel.
 */
function FieldArrayHeader(props: {
  label: ReactNode;
  emptyText: ReactNode;
  isEmpty: boolean;
}): ReactElement {
  return (
    <>
      <Typography component="legend" variant="subtitle1" sx={{ fontWeight: 600, p: 0, mb: 1 }}>
        {props.label}
      </Typography>
      {props.isEmpty && props.emptyText ? (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {props.emptyText}
        </Typography>
      ) : null}
    </>
  );
}

/**
 * Nom accessible par défaut du bouton de suppression d'un élément.
 *
 * @param index - Position de l'élément.
 * @returns Le nom accessible.
 */
function defaultRemoveLabel(index: number): string {
  return `Supprimer l'élément ${index + 1}`;
}

/**
 * Ajout et suppression permis par le formulaire : masqués en consultation ou en lecture seule,
 * désactivés quand les champs le sont.
 *
 * @returns Les boutons sont-ils affichés, et désactivés.
 */
function useListEditing(): { editable: boolean; disabled: boolean | undefined } {
  const { mode, fieldDefaults } = useRHFFormContext();
  return {
    editable: mode === "edit" && fieldDefaults.readOnly !== true,
    disabled: fieldDefaults.disabled,
  };
}

/**
 * Liste de groupes de champs répétés (auteurs d'un livre, lignes d'une commande) : ajout,
 * suppression et message d'erreur de la liste, reliés à `useFieldArray` de react-hook-form.
 *
 * À utiliser pour une liste de longueur variable. Chaque élément est rendu par `renderItem`,
 * avec son index pour composer les chemins des champs ; le bouton de suppression a un nom
 * accessible propre à l'élément. En mode consultation, les boutons d'ajout et de suppression
 * sont masqués.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin de la liste.
 * @param props - Voir {@link IRHFFieldArrayProps}.
 * @returns La liste et ses boutons.
 * @example
 * ```tsx
 * <RHFFieldArray
 *   name="authors"
 *   label="Auteurs"
 *   createItem={() => ({ name: "" })}
 *   minItems={1}
 *   renderItem={({ index }) => <RHFTextField name={`authors.${index}.name`} label="Nom" />}
 * />
 * ```
 * @since 0.3.0
 */
export function RHFFieldArray<TValues extends FieldValues, TName extends FieldArrayPath<TValues>>(
  props: IRHFFieldArrayProps<TValues, TName>,
): ReactElement {
  const { name, label, createItem, renderItem, control, maxItems, emptyText } = props;
  const minItems = props.minItems ?? 0;
  const { fields, append, remove } = useFieldArray({ control, name });
  const { errors } = useFormState({ control });
  const errorMessage = listErrorMessage(get(errors, name));
  const removeLabel = props.removeLabel ?? defaultRemoveLabel;
  const { editable, disabled } = useListEditing();

  return (
    <Box component="fieldset" sx={{ border: 0, m: 0, p: 0, minWidth: 0 }}>
      <FieldArrayHeader label={label} emptyText={emptyText} isEmpty={fields.length === 0} />
      <Stack spacing={1.5}>
        {fields.map((item, index) => (
          <Stack key={item.id} direction="row" spacing={1} sx={{ alignItems: "flex-start" }}>
            <Box sx={{ flex: 1, minWidth: 0, display: "grid", gap: 2 }}>
              {renderItem({ index, item })}
            </Box>
            {editable ? (
              <IconButton
                aria-label={removeLabel(index)}
                disabled={disabled === true || fields.length <= minItems}
                onClick={() => {
                  remove(index);
                }}
              >
                <CloseIcon />
              </IconButton>
            ) : null}
          </Stack>
        ))}
        {errorMessage ? <FormHelperText error>{errorMessage}</FormHelperText> : null}
        {editable ? (
          <Box>
            <Button
              variant="outlined"
              color="secondary"
              disabled={disabled === true || (maxItems !== undefined && fields.length >= maxItems)}
              onClick={() => {
                append(createItem());
              }}
            >
              {props.addLabel ?? "Ajouter"}
            </Button>
          </Box>
        ) : null}
      </Stack>
    </Box>
  );
}
