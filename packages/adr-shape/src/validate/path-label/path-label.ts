/**
 * Désignation d'un tracé du contour dans un message : « L'extérieur », « Le trou n° 2 ».
 *
 * @param index - Index du tracé dans le contour (0 : extérieur, puis les trous).
 * @returns La désignation, avec majuscule initiale.
 * @internal
 */
export function pathLabel(index: number): string {
  return index === 0 ? "L'extérieur" : `Le trou n° ${String(index)}`;
}
