import { formatBytes } from "@etiennea20/adr-misc";

/**
 * Contraintes d'une sélection de fichiers.
 *
 * @internal
 */
export interface IFileConstraints {
  /** Types acceptés, comme l'attribut `accept` (`.pdf,image/*`). */
  accept?: string | undefined;
  /** Taille maximale d'un fichier, en octets. */
  maxSize?: number | undefined;
  /** Nombre maximal de fichiers au total. */
  maxFiles?: number | undefined;
}

/**
 * Indique si un fichier correspond à l'attribut `accept` (extension, type MIME exact ou
 * générique `image/*`) ; sans `accept`, tout fichier convient.
 *
 * @param file - Fichier choisi.
 * @param accept - Valeur de l'attribut `accept`.
 * @returns `true` si le fichier est accepté.
 * @internal
 */
export function acceptsFile(file: File, accept: string | undefined): boolean {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .some((item) => {
      if (item.startsWith(".")) return name.endsWith(item);
      if (item.endsWith("/*")) return type.startsWith(item.slice(0, -1));
      return item !== "" && type === item;
    });
}

/**
 * Trie une sélection : fichiers acceptés, et un message français par fichier refusé (type,
 * taille, nombre).
 *
 * @param files - Fichiers choisis.
 * @param constraints - Contraintes du champ.
 * @param alreadySelected - Nombre de fichiers déjà retenus (pour `maxFiles`).
 * @returns Les fichiers acceptés et les messages de refus.
 * @internal
 */
export function selectFiles(
  files: readonly File[],
  constraints: IFileConstraints,
  alreadySelected = 0,
): { accepted: File[]; rejections: string[] } {
  const accepted: File[] = [];
  const rejections: string[] = [];
  for (const file of files) {
    if (!acceptsFile(file, constraints.accept)) {
      rejections.push(`« ${file.name} » : type de fichier non accepté.`);
    } else if (constraints.maxSize !== undefined && file.size > constraints.maxSize) {
      rejections.push(`« ${file.name} » dépasse ${formatBytes(constraints.maxSize)}.`);
    } else if (
      constraints.maxFiles !== undefined &&
      alreadySelected + accepted.length >= constraints.maxFiles
    ) {
      rejections.push(`« ${file.name} » : ${constraints.maxFiles} fichier(s) au plus.`);
    } else {
      accepted.push(file);
    }
  }
  return { accepted, rejections };
}
