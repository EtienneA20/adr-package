import { expect, type Locator, type Page, test } from "@playwright/test";
import type Konva from "konva";

/** Page de la démo de `ShapeCanvas` (plaque de 120 × 80 mm à l'origine, équerre à droite). */
const DEMO_PATH = "/shape/composants/shape-canvas";

/** Une image à 60 images par seconde (ms). */
const FRAME_60_FPS = 1000 / 60;

/** Fenêtre exposant `Konva` (injecté par la bibliothèque sur `window`). */
interface IKonvaWindow {
  readonly Konva: typeof Konva;
}

/** Point du document (mm, y vers le haut). */
interface IPoint {
  readonly x: number;
  readonly y: number;
}

/**
 * Ouvre la démo et attend que le canevas ait dessiné les deux pièces.
 *
 * @param page - Page Playwright.
 * @returns Le canevas (rôle `application`).
 */
async function openDemo(page: Page): Promise<Locator> {
  await page.goto(DEMO_PATH);
  const canvas = page.getByRole("application", { name: "Éditeur de formes" });
  await canvas.scrollIntoViewIfNeeded();
  await expect(canvas).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as IKonvaWindow).Konva.stages[0]?.find(".part").length ?? 0,
      ),
    )
    .toBe(2);
  return canvas;
}

/**
 * Position dans la page d'un point du document, d'après la transformation de vue du canevas.
 *
 * @param page - Page Playwright.
 * @param point - Point du document (mm).
 * @returns La position en pixels CSS de la page.
 */
async function toPage(page: Page, point: IPoint): Promise<IPoint> {
  return page.evaluate(({ x, y }) => {
    const stage = (window as unknown as IKonvaWindow).Konva.stages[0];
    const world = stage?.findOne(".world");
    if (!stage || !world) throw new Error("canevas absent");
    const rect = stage.container().getBoundingClientRect();
    return {
      x: rect.left + world.x() + x * world.scaleX(),
      y: rect.top + world.y() + y * world.scaleY(),
    };
  }, point);
}

/**
 * Clique en un point du document, canevas ramené dans la fenêtre.
 *
 * @param canvas - Canevas.
 * @param point - Point du document (mm).
 */
async function clickAt(canvas: Locator, point: IPoint): Promise<void> {
  await canvas.scrollIntoViewIfNeeded();
  const page = canvas.page();
  const { x, y } = await toPage(page, point);
  await page.mouse.click(x, y);
}

test("ShapeCanvas : ajoute une ancre, déplace au clavier puis annule", async ({ page }) => {
  const canvas = await openDemo(page);
  const status = canvas.getByRole("status");
  const undo = page.getByRole("button", { name: "Annuler" });
  await expect(undo).toBeDisabled();

  await page.getByRole("button", { name: "Ajouter une ancre" }).click();
  await clickAt(canvas, { x: 60, y: 0 }); // milieu du bord inférieur de la plaque
  await expect(undo).toHaveAttribute("title", "Ajouter une ancre");

  await page.getByRole("button", { name: "Sélection" }).click();
  await clickAt(canvas, { x: 60, y: 20 });
  await expect(status).toHaveText("1 élément sélectionné");
  await expect(canvas).toBeFocused();

  await page.keyboard.press("Shift+ArrowRight");
  await expect(undo).toHaveAttribute("title", "Déplacer");
  await page.keyboard.press("ControlOrMeta+z");
  await expect(status).toHaveText("Annulé : Déplacer");
  await expect(undo).toHaveAttribute("title", "Ajouter une ancre");
});

test("ShapeCanvas : pilote la largeur de la plaque par sa cote", async ({ page }) => {
  const canvas = await openDemo(page);
  const width = page.getByRole("spinbutton", { name: "Largeur de la plaque (mm)" });
  await expect(width).toHaveValue("120");
  const corner = async (): Promise<IPoint> => {
    const point = await toPage(page, { x: 120, y: 0 });
    const box = await canvas.boundingBox();
    return { x: point.x - (box?.x ?? 0), y: point.y - (box?.y ?? 0) };
  };
  const before = await corner();

  await width.fill("150");
  await width.press("Enter");
  await expect(canvas.getByRole("status")).toHaveText("Cote : 150 mm");
  await expect(page.getByRole("spinbutton", { name: "Largeur de la plaque (mm)" })).toHaveValue(
    "150",
  );

  await page.getByRole("button", { name: "Annuler" }).click();
  await expect(page.getByRole("spinbutton", { name: "Largeur de la plaque (mm)" })).toHaveValue(
    "120",
  );
  const after = await corner();
  expect(after.x).toBeCloseTo(before.x, 3);
  expect(after.y).toBeCloseTo(before.y, 3);
});

test("ShapeCanvas : garde 60 images par seconde pendant le glisser d'une pièce", async ({
  page,
}) => {
  await openDemo(page);
  const start = await toPage(page, { x: 60, y: 20 });
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.evaluate(() => {
    const frames: number[] = [];
    const record = (time: number): void => {
      frames.push(time);
      if (frames.length < 400) requestAnimationFrame(record);
    };
    requestAnimationFrame(record);
    (window as unknown as { frames_: number[] }).frames_ = frames;
  });
  for (let step = 1; step <= 90; step += 1) {
    await page.mouse.move(start.x + step * 2, start.y + Math.sin(step / 6) * 40);
    await page.waitForTimeout(FRAME_60_FPS);
  }
  const intervals = await page.evaluate(() => {
    const frames = (window as unknown as { frames_: number[] }).frames_;
    return frames.slice(1).map((time, index) => time - (frames[index] ?? time));
  });
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "Annuler" })).toHaveAttribute("title", "Déplacer");

  const sorted = [...intervals].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] ?? Infinity;
  const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? Infinity;
  test.info().annotations.push({
    type: "images",
    description: `${String(intervals.length)} images, médiane ${median.toFixed(1)} ms, p95 ${p95.toFixed(1)} ms`,
  });
  expect(intervals.length).toBeGreaterThan(60);
  expect(median).toBeLessThanOrEqual(FRAME_60_FPS * 1.1);
  expect(p95).toBeLessThanOrEqual(FRAME_60_FPS * 2.1);
});
