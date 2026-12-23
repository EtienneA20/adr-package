import { expect, type Locator, type Page, test } from "@playwright/test";
import type Konva from "konva";

/** Page de la démo de `ShapeEditor` (plaque percée et équerre). */
const DEMO_PATH = "/shape/composants/shape-editor";

/** Fenêtre exposant `Konva` (injecté par la bibliothèque sur `window`). */
interface IKonvaWindow {
  readonly Konva: typeof Konva;
}

/**
 * Ouvre la démo et attend que le canevas ait dessiné les deux pièces.
 *
 * @param page - Page Playwright.
 * @returns La démo et son canevas.
 */
async function openDemo(page: Page): Promise<{ demo: Locator; canvas: Locator }> {
  await page.goto(DEMO_PATH);
  const demo = page.getByRole("region", { name: "Démo de l'éditeur" });
  const canvas = demo.getByRole("application", { name: "Éditeur de formes" });
  await canvas.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as IKonvaWindow).Konva.stages[0]?.find(".part").length ?? 0,
      ),
    )
    .toBe(2);
  return { demo, canvas };
}

/**
 * Zoom courant du canevas (pixels par millimètre).
 *
 * @param page - Page Playwright.
 * @returns Le zoom.
 */
async function zoomOf(page: Page): Promise<number> {
  return page.evaluate(
    () => (window as unknown as IKonvaWindow).Konva.stages[0]?.findOne(".world")?.scaleX() ?? 0,
  );
}

test("la page défile au-dessus du canevas ; un clic l'active pour zoomer", async ({ page }) => {
  const { canvas } = await openDemo(page);
  const box = await canvas.boundingBox();
  if (!box) throw new Error("canevas absent");
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const zoom = await zoomOf(page);
  await page.mouse.move(center.x, center.y);
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before);
  expect(await zoomOf(page)).toBe(zoom);

  await canvas.scrollIntoViewIfNeeded();
  const active = await canvas.boundingBox();
  if (!active) throw new Error("canevas absent");
  // À mi-hauteur : le haut du canevas peut être sous la barre de navigation de la page.
  await page.mouse.click(active.x + active.width - 20, active.y + active.height / 2);
  const scrolled = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, -300);
  await expect.poll(() => zoomOf(page)).toBeGreaterThan(zoom);
  expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);
});

test("dessine un rectangle, l'annonce et l'ajoute à la liste des pièces", async ({ page }) => {
  const { demo, canvas } = await openDemo(page);
  await demo.getByRole("button", { name: "Formes" }).click();
  await page.getByRole("menuitemradio", { name: "Rectangle" }).click();
  // Le voile du menu capte les clics jusqu'à son retrait (par rôle, il est déjà introuvable).
  await expect(page.locator('[role="menu"]')).toHaveCount(0);
  await expect(demo.getByText(/Glissez d'un coin à l'autre/)).toBeVisible();
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  const viewport = page.viewportSize();
  if (!box || !viewport) throw new Error("canevas absent");
  // Coin bas gauche, hors des pièces et dans la partie visible du canevas.
  const bottom = Math.min(box.y + box.height, viewport.height);
  const start = { x: box.x + box.width * 0.15, y: bottom - 30 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 60, start.y - 40, { steps: 6 });
  await page.mouse.move(start.x + 120, start.y - 80, { steps: 6 });
  await page.mouse.up();
  await demo.getByRole("tab", { name: "Document" }).click();
  const parts = demo.getByRole("region", { name: "Pièces" });
  await expect(parts.getByRole("textbox", { name: "Nom de la pièce" })).toHaveCount(3);
  await expect(parts.getByRole("textbox", { name: "Nom de la pièce" }).nth(2)).toHaveValue(
    "Rectangle",
  );
  await expect(demo.getByRole("status")).toContainText("Rectangle");
});

test("ouvre l'aide des raccourcis avec la touche « ? »", async ({ page }) => {
  const { demo, canvas } = await openDemo(page);
  await canvas.focus();
  await page.keyboard.press("Shift+?");
  const dialog = page.getByRole("dialog", { name: "Raccourcis et gestes" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Dupliquer").locator("..")).toContainText("Ctrl+D");
  await dialog.getByRole("button", { name: "Fermer" }).click();
  await expect(dialog).toBeHidden();
  await expect(demo.getByRole("button", { name: "Aide et raccourcis" })).toBeVisible();
});

test("affiche le refus d'une cote nulle sous son champ", async ({ page }) => {
  const { demo } = await openDemo(page);
  const dimensions = demo.getByRole("region", { name: "Cotes" });
  const width = dimensions.getByRole("spinbutton", { name: "Largeur" });
  await width.fill("0");
  await width.press("Enter");
  await expect(dimensions).toContainText("Valeur refusée : elle doit être supérieure à 0.");
  await width.fill("130");
  await width.press("Enter");
  await expect(dimensions).not.toContainText("Valeur refusée");
});

test("aligne puis réunit les deux pièces depuis le panneau d'arrangement", async ({ page }) => {
  const { demo } = await openDemo(page);
  // L'onglet « Document » garde la liste des pièces pendant une sélection multiple.
  await demo.getByRole("tab", { name: "Document" }).click();
  const parts = demo.getByRole("region", { name: "Pièces" });
  await parts.getByRole("button", { name: "Sélectionner Plaque" }).click();
  await page.keyboard.down("Shift");
  await parts.getByRole("button", { name: "Sélectionner Équerre" }).click();
  await page.keyboard.up("Shift");
  await demo.getByRole("tab", { name: "Pièce" }).click();
  const arrange = demo.getByRole("region", { name: "Arrangement" });
  await expect(arrange.getByRole("button", { name: "Réunir" })).toBeEnabled();
  await arrange.getByRole("button", { name: "Aligner à gauche" }).click();
  await expect(demo.getByRole("button", { name: "Annuler : Aligner à gauche" })).toBeEnabled();
  await arrange.getByRole("button", { name: "Réunir" }).click();
  await demo.getByRole("tab", { name: "Document" }).click();
  await expect(parts.getByRole("textbox", { name: "Nom de la pièce" })).toHaveCount(1);
});

test("montre le dessin, la 3D ou les deux, et suit la pièce choisie au canevas", async ({
  page,
}) => {
  const { demo, canvas } = await openDemo(page);
  const viewer = demo.getByRole("img", { name: "Aperçu 3D de la plaque et de l'équerre" });
  await expect(viewer).toBeVisible();
  await demo.getByRole("button", { name: "Dessin", exact: true }).click();
  await expect(viewer).toHaveCount(0);

  await demo.getByRole("tab", { name: "Document" }).click();
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  if (!box) throw new Error("canevas absent");
  // Le dessin est recadré dans son nouvel espace : à mi-hauteur, le clic est dans la plaque.
  await page.mouse.click(box.x + box.width * 0.4, box.y + box.height / 2);
  await expect(demo.getByRole("tab", { name: "Pièce" })).toHaveAttribute("aria-selected", "true");
  await expect(demo.getByRole("region", { name: "Volume" })).toBeVisible();

  await demo.getByRole("button", { name: "3D", exact: true }).click();
  await expect(viewer).toBeVisible();
  await expect(canvas).toHaveCount(0);
});
