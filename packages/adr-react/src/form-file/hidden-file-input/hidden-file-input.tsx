import type { ReactElement, Ref } from "react";

/**
 * Sélecteur de fichiers natif caché, ouvert par un bouton du champ (le bouton porte le nom
 * accessible et le focus).
 *
 * @param props - Référence, contraintes et gestionnaire de sélection.
 * @returns L'élément `<input type="file">` caché.
 * @internal
 */
export function HiddenFileInput({
  inputRef,
  accept,
  multiple,
  name,
  onFiles,
}: {
  inputRef: Ref<HTMLInputElement>;
  accept: string | undefined;
  multiple: boolean;
  name: string;
  onFiles: (files: File[]) => void;
}): ReactElement {
  return (
    <input
      ref={inputRef}
      type="file"
      name={name}
      accept={accept}
      multiple={multiple}
      hidden
      tabIndex={-1}
      aria-hidden="true"
      onChange={(event) => {
        onFiles(Array.from(event.target.files ?? []));
        // Permet de choisir à nouveau le même fichier après l'avoir retiré.
        event.target.value = "";
      }}
    />
  );
}
