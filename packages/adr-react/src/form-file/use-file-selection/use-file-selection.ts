import { type ReactNode, useState } from "react";
import type { ControllerRenderProps, FieldPath, FieldValues } from "react-hook-form";

import { type IFileConstraints, selectFiles } from "../select-files";

/**
 * Sélection de fichiers d'un champ : fichiers retenus, refus de la dernière sélection, ajout et
 * retrait.
 *
 * @internal
 */
export interface IFileSelection {
  /** Fichiers retenus (valeur du formulaire, toujours sous forme de liste). */
  files: File[];
  /** Messages de refus de la dernière sélection. */
  rejections: string[];
  /** Ajoute des fichiers (remplace la sélection en mode simple). */
  add: (files: readonly File[]) => void;
  /** Retire le fichier à cette position. */
  remove: (index: number) => void;
}

/**
 * Fichiers d'une valeur de champ : liste, fichier seul ou rien.
 *
 * @param value - Valeur du formulaire.
 * @returns Les fichiers.
 */
function filesOf(value: unknown): File[] {
  if (Array.isArray(value)) return value as File[];
  return value instanceof File ? [value] : [];
}

/**
 * Relie une sélection de fichiers à la valeur d'un champ : `File | null` en mode simple, `File[]`
 * en mode multiple.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param field - Champ react-hook-form.
 * @param constraints - Types, taille et nombre acceptés.
 * @param multiple - Plusieurs fichiers.
 * @returns La sélection et ses gestionnaires.
 * @internal
 */
export function useFileSelection<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  field: ControllerRenderProps<TValues, TName>,
  constraints: IFileConstraints,
  multiple: boolean,
): IFileSelection {
  const [rejections, setRejections] = useState<string[]>([]);
  const value: unknown = field.value;
  const files = filesOf(value);
  const commit = (next: File[]): void => {
    field.onChange(multiple ? next : (next[0] ?? null));
  };
  return {
    files,
    rejections,
    add: (chosen) => {
      const result = selectFiles(chosen, constraints, multiple ? files.length : 0);
      setRejections(result.rejections);
      if (result.accepted.length > 0)
        commit(multiple ? [...files, ...result.accepted] : result.accepted);
    },
    remove: (index) => {
      setRejections([]);
      commit(files.filter((_, position) => position !== index));
    },
  };
}

/**
 * État du champ affiché : les refus de la dernière sélection passent avant le texte d'aide et
 * mettent le champ en erreur.
 *
 * @typeParam TState - État renvoyé par `useFormField`.
 * @param state - État du champ.
 * @param rejections - Messages de refus.
 * @returns L'état à afficher.
 * @internal
 */
export function withRejections<
  TState extends { helperText: ReactNode; fieldState: { invalid: boolean } },
>(state: TState, rejections: readonly string[]): TState {
  if (rejections.length === 0) return state;
  return {
    ...state,
    helperText: rejections.join(" "),
    fieldState: { ...state.fieldState, invalid: true },
  };
}
