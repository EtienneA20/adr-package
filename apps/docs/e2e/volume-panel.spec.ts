import { expect, type Locator, test } from "@playwright/test";

/** Page de la démo de `VolumePanel` (corps de 45 mm aux bords arrondis, aperçu 3D). */
const DEMO_PATH = "/shape/composants/volume-panel";

/**
 * Nombre de pixels opaques du canevas de la visionneuse (silhouette des pièces).
 *
 * @param viewer - Visionneuse.
 * @returns Le nombre de pixels.
 */
async function opaquePixels(viewer: Locator): Promise<number> {
  return viewer.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
    const copy = document.createElement("canvas");
    copy.width = canvas.width;
    copy.height = canvas.height;
    const context = copy.getContext("2d");
    if (!context) throw new Error("contexte 2D indisponible");
    context.drawImage(canvas, 0, 0);
    const { data } = context.getImageData(0, 0, copy.width, copy.height);
    let count = 0;
    for (let index = 3; index < data.length; index += 4) if ((data[index] ?? 0) >= 250) count += 1;
    return count;
  });
}

test("règle l'épaisseur au clavier, l'aperçu 3D suit et l'annulation le rétablit", async ({
  page,
}) => {
  await page.goto(DEMO_PATH);
  const demo = page.getByRole("region", { name: "Démo du panneau de volume" });
  const panel = demo.getByRole("region", { name: "Volume", exact: true });
  await panel.scrollIntoViewIfNeeded();
  const thickness = panel.getByRole("spinbutton", { name: "Épaisseur" });
  await expect(thickness).toHaveValue("45");
  const viewer = demo.getByRole("img", { name: "Aperçu 3D du corps de guitare" });
  await viewer.scrollIntoViewIfNeeded();
  await expect.poll(() => opaquePixels(viewer), { timeout: 30_000 }).toBeGreaterThan(1000);
  const before = await opaquePixels(viewer);

  // Une épaisseur de 150 mm élargit la silhouette en vue trois-quarts.
  await thickness.focus();
  await page.keyboard.press("Control+A");
  await page.keyboard.type("150");
  await page.keyboard.press("Enter");
  await expect(thickness).toHaveValue("150");
  await expect.poll(() => opaquePixels(viewer), { timeout: 30_000 }).toBeGreaterThan(before * 1.1);

  await demo.getByRole("button", { name: /^Annuler/ }).click();
  await expect(thickness).toHaveValue("45");
});

test("ajoute un profil de bord et le supprime", async ({ page }) => {
  await page.goto(DEMO_PATH);
  const panel = page.getByRole("region", { name: "Volume", exact: true });
  await panel.scrollIntoViewIfNeeded();
  await expect(panel.getByRole("group", { name: "Profil 1" })).toBeVisible();
  await panel.getByRole("button", { name: "Ajouter un profil de bord" }).click();
  await expect(panel.getByRole("group", { name: "Profil 2" })).toBeVisible();
  await panel.getByRole("button", { name: "Supprimer le profil 2" }).click();
  await expect(panel.getByRole("group", { name: "Profil 2" })).toHaveCount(0);
});
