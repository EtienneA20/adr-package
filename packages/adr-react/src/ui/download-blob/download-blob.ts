/**
 * Délai avant de libérer l'URL temporaire du fichier. Pourquoi pas tout de suite : le clic
 * lance le téléchargement de façon asynchrone dans certains navigateurs (Safari notamment), et
 * une URL libérée trop tôt l'interrompt. 40 s est le délai retenu par FileSaver.js.
 */
const REVOKE_DELAY_MS = 40_000;

/**
 * Enregistre un fichier produit dans le navigateur (`Blob`) sur le poste de l'utilisateur,
 * sous le nom donné.
 *
 * À utiliser pour un export calculé côté client (CSV, JSON, SVG, image, archive) : un lien de
 * téléchargement temporaire est créé et cliqué, puis son URL est libérée. Pour un fichier
 * servi par l'API, voir `downloadFile` (`@etiennea20/adr-react/fetch`), qui lit aussi son nom
 * dans la réponse. N'appeler qu'en réponse à une action de l'utilisateur (clic) : les
 * navigateurs bloquent les téléchargements lancés sans geste.
 *
 * @param blob - Contenu du fichier, avec son type MIME (`new Blob([csv], { type: "text/csv" })`).
 * @param fileName - Nom proposé, extension comprise (`"prets.csv"`).
 * @example
 * ```tsx
 * <button type="button" onClick={() => downloadBlob(new Blob([json], { type: "application/json" }), "catalogue.json")}>
 *   Exporter
 * </button>
 * ```
 * @since 0.7.0
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.rel = "noopener";
  link.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, REVOKE_DELAY_MS);
}
