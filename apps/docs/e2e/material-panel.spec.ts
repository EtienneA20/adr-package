import { expect, type Locator, type Page, test } from "@playwright/test";

/** Page de la démo de `MaterialPanel` (plaque striée et patte en noyer, aperçu 3D). */
const DEMO_PATH = "/shape/composants/material-panel";

/** Nom accessible de la visionneuse de la démo. */
const VIEWER_NAME = "Aperçu 3D de la plaque et de la patte";

/** Rendu du canevas : pixels opaques et écart moyen entre voisins horizontaux. */
interface IRender {
  /** Nombre de pixels opaques (silhouette des pièces). */
  readonly count: number;
  /** Écart moyen de luminance entre deux pixels opaques voisins (0 à 255). */
  readonly detail: number;
}

/**
 * Mesure le rendu du canevas de la visionneuse : une texture (veinage, tôle) donne des
 * voisins très différents, un matériau uni un dégradé lisse.
 *
 * @param viewer - Visionneuse.
 * @returns La mesure.
 */
async function measure(viewer: Locator): Promise<IRender> {
  return viewer.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
    const copy = document.createElement("canvas");
    copy.width = canvas.width;
    copy.height = canvas.height;
    const context = copy.getContext("2d");
    if (!context) throw new Error("contexte 2D indisponible");
    context.drawImage(canvas, 0, 0);
    const { data, width } = context.getImageData(0, 0, copy.width, copy.height);
    const luminance = (index: number): number =>
      0.2126 * (data[index] ?? 0) +
      0.7152 * (data[index + 1] ?? 0) +
      0.0722 * (data[index + 2] ?? 0);
    let [count, pairs, total] = [0, 0, 0];
    for (let index = 0; index < data.length; index += 4) {
      if ((data[index + 3] ?? 0) < 250) continue;
      count += 1;
      const right = index + 4;
      if ((index / 4) % width === width - 1 || (data[right + 3] ?? 0) < 250) continue;
      pairs += 1;
      total += Math.abs(luminance(index) - luminance(right));
    }
    return { count, detail: pairs === 0 ? 0 : total / pairs };
  });
}

/**
 * Ouvre la démo et attend que la visionneuse ait rendu les pièces texturées.
 *
 * @param page - Page Playwright.
 * @returns La démo et la visionneuse.
 */
async function openDemo(page: Page): Promise<{ demo: Locator; viewer: Locator }> {
  await page.goto(DEMO_PATH);
  const demo = page.getByRole("region", { name: "Démo du panneau de matériau" });
  const viewer = demo.getByRole("img", { name: VIEWER_NAME });
  await viewer.scrollIntoViewIfNeeded();
  await expect
    .poll(async () => (await measure(viewer)).count, { timeout: 30_000 })
    .toBeGreaterThan(1000);
  // Fermé au départ : le matériau n'est pas le premier réglage d'une pièce.
  await demo.getByRole("button", { name: "Matériau", exact: true }).click();
  return { demo, viewer };
}

test("rend la texture du matériau, puis un matériau uni choisi au clavier", async ({ page }) => {
  const { demo, viewer } = await openDemo(page);
  // Le noyer texturé : des voisins nettement différents (veinage, stries).
  await expect
    .poll(async () => (await measure(viewer)).detail, { timeout: 30_000 })
    .toBeGreaterThan(2);
  const textured = await measure(viewer);

  const panel = demo.getByRole("region", { name: "Matériau", exact: true });
  await panel.scrollIntoViewIfNeeded();
  await expect(panel.getByText("Matériau : Noyer")).toBeVisible();
  const grid = panel.getByRole("listbox", { name: "Catalogue de matériaux" });
  await grid.getByRole("option", { name: "Noyer" }).focus();
  await page.keyboard.press("End");
  await expect(grid.getByRole("option", { name: "Laiton" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(panel.getByText("Matériau : Laiton")).toBeVisible();

  // Le laiton est uni : le rendu se lisse.
  await viewer.scrollIntoViewIfNeeded();
  await expect
    .poll(async () => (await measure(viewer)).detail, { timeout: 30_000 })
    .toBeLessThan(textured.detail * 0.8);

  // Une seule commande : l'annulation rend le noyer.
  await demo.getByRole("button", { name: /^Annuler/ }).click();
  await expect(panel.getByText("Matériau : Noyer")).toBeVisible();
});

test("habille une zone et signale le matériau partagé", async ({ page }) => {
  const { demo } = await openDemo(page);
  const panel = demo.getByRole("region", { name: "Matériau", exact: true });
  await panel.scrollIntoViewIfNeeded();
  await expect(panel.getByText(/utilisé par 2 pièces/)).toBeVisible();

  await panel.getByRole("combobox", { name: "Zone" }).click();
  await page.getByRole("option", { name: "Flancs" }).click();
  await expect(panel.getByText("Aucun matériau (aperçu neutre)")).toBeVisible();
  await panel.getByRole("option", { name: "Tôle larmée" }).click();
  await expect(panel.getByText("Matériau : Tôle larmée")).toBeVisible();

  await expect(panel.getByRole("button", { name: "Retirer le motif stries" })).toBeVisible();
});
