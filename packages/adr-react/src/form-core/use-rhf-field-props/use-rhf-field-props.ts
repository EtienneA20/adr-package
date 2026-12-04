import type { IRHFFieldDefaults } from "../rhf-form-types";
import { useRHFFormContext } from "../use-rhf-form-context";

/**
 * Applique aux props d'un champ les valeurs par défaut et le mode du formulaire englobant :
 * une prop passée au champ l'emporte sur la valeur par défaut, et le mode `view` rend le champ
 * non modifiable quelles que soient ses props.
 *
 * À appeler en premier dans un champ personnalisé, avant `useFormField`, pour qu'il suive
 * `fieldDefaults` et le mode comme les champs du package.
 *
 * @typeParam TProps - Props du champ.
 * @param props - Props reçues par le champ.
 * @returns Une copie des props, complétée.
 * @example
 * ```tsx
 * function IsbnField(rawProps: IFieldBaseProps<IBookForm, "isbn">) {
 *   const props = useRHFFieldProps(rawProps);
 *   const state = useFormField(props);
 *   return <TextField {...state.field} label={props.label} size={props.size} slotProps={{ htmlInput: { readOnly: props.readOnly } }} />;
 * }
 * ```
 * @since 0.3.0
 */
export function useRHFFieldProps<TProps extends IRHFFieldDefaults>(props: TProps): TProps {
  const { mode, fieldDefaults } = useRHFFormContext();
  return {
    ...props,
    size: props.size ?? fieldDefaults.size,
    variant: props.variant ?? fieldDefaults.variant,
    fullWidth: props.fullWidth ?? fieldDefaults.fullWidth,
    disabled: props.disabled ?? fieldDefaults.disabled,
    readOnly: mode === "view" || (props.readOnly ?? fieldDefaults.readOnly),
  };
}
