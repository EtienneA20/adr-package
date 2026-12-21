import { readFileSync } from "node:fs";

import { expect, type Locator, type Page, test } from "@playwright/test";

/** Page de la démo de `ShapeViewer` (couteau : lame de 260 mm hors tout, manche en loft). */
const DEMO_PATH = "/shape/composants/shape-viewer";

/** Nom accessible de la visionneuse de la démo. */
const VIEWER_NAME = "Aperçu 3D d'un couteau : lame à émouture plate et manche galbé";

/**
 * Budget d'une image pendant une rotation (ms) : 20 images par seconde. Le WebGL de Chromium
 * sans GPU (SwiftShader, en CI) rend en logiciel : 30 images par seconde mesurées sur un poste
 * de développement (décembre 2026), 60 n'y sont pas tenables ; la marge couvre une machine de
 * CI plus lente. Les intervalles tombent sur des multiples de 16,7 ms (rafraîchissement).
 */
const FRAME_BUDGET = 1000 / 20;

/** Durée d'un changement de vue animé, marge comprise (ms). */
const TURN = 600;

/** Boîte des pixels opaques du canevas (silhouette des pièces), en pixels. */
interface ISilhouette {
  /** Nombre de pixels opaques. */
  readonly count: number;
  /** Largeur de la boîte. */
  readonly width: number;
  /** Hauteur de la boîte. */
  readonly height: number;
}

/**
 * Ouvre la démo et attend que la visionneuse ait rendu des pièces.
 *
 * @param page - Page Playwright.
 * @returns La visionneuse (rôle `img`).
 */
async function openDemo(page: Page): Promise<Locator> {
  await page.goto(DEMO_PATH);
  const viewer = page.getByRole("img", { name: VIEWER_NAME });
  await viewer.scrollIntoViewIfNeeded();
  await expect(viewer.locator("canvas")).toBeVisible();
  await expect
    .poll(async () => (await silhouette(viewer)).count, { timeout: 30_000 })
    .toBeGreaterThan(1000);
  return viewer;
}

/**
 * Silhouette des pièces : boîte des pixels opaques du canevas (le fond est transparent et
 * l'ombre de contact translucide). Le canevas garde son tampon (`preserveDrawingBuffer`).
 *
 * @param viewer - Visionneuse.
 * @returns La silhouette.
 */
async function silhouette(viewer: Locator): Promise<ISilhouette> {
  return viewer.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
    const copy = document.createElement("canvas");
    copy.width = canvas.width;
    copy.height = canvas.height;
    const context = copy.getContext("2d");
    if (!context) throw new Error("contexte 2D indisponible");
    context.drawImage(canvas, 0, 0);
    const { data } = context.getImageData(0, 0, copy.width, copy.height);
    let [count, minX, minY, maxX, maxY] = [0, Infinity, Infinity, -Infinity, -Infinity];
    for (let index = 3; index < data.length; index += 4) {
      if ((data[index] ?? 0) < 250) continue;
      const pixel = (index - 3) / 4;
      const [x, y] = [pixel % copy.width, Math.floor(pixel / copy.width)];
      count += 1;
      [minX, minY, maxX, maxY] = [
        Math.min(minX, x),
        Math.min(minY, y),
        Math.max(maxX, x),
        Math.max(maxY, y),
      ];
    }
    return { count, width: maxX - minX + 1, height: maxY - minY + 1 };
  });
}

/**
 * Choisit une vue et attend que la silhouette se stabilise.
 *
 * @param page - Page Playwright.
 * @param viewer - Visionneuse.
 * @param name - Nom du bouton de la vue.
 * @returns La silhouette de la vue.
 */
async function showView(page: Page, viewer: Locator, name: string): Promise<ISilhouette> {
  // Depuis les trois quarts, les faces « Face », « Droite » et « Dessus » du cube sont visibles.
  await page.getByRole("button", { name: "Trois quarts", exact: true }).click();
  await page.waitForTimeout(TURN);
  await page.getByRole("button", { name, exact: true }).click();
  await expect(page.getByRole("button", { name, exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  let previous = "";
  await expect
    .poll(async () => {
      const current = JSON.stringify(await silhouette(viewer));
      const stable = current === previous;
      previous = current;
      return stable;
    })
    .toBe(true);
  return silhouette(viewer);
}

test("rend les pièces avec des proportions conformes à chaque vue", async ({ page }, testInfo) => {
  const viewer = await openDemo(page);
  const views = [
    // Dessus : longueur (260 mm) sur largeur (30 mm).
    { name: "Dessus", file: "vue-dessus.png", check: (s: ISilhouette) => s.width / s.height > 4 },
    // Face : longueur sur épaisseur (manche de 22 mm au plus).
    { name: "Face", file: "vue-face.png", check: (s: ISilhouette) => s.width / s.height > 4 },
    // Droite : largeur sur épaisseur, proches.
    { name: "Droite", file: "vue-droite.png", check: (s: ISilhouette) => s.width / s.height < 3 },
    {
      name: "Trois quarts",
      file: "vue-trois-quarts.png",
      check: (s: ISilhouette) => s.count > 1000,
    },
  ];
  for (const { name, file, check } of views) {
    const shape = await showView(page, viewer, name);
    // Captures jointes aux artefacts de la CI, pour relecture humaine (rendu propre à l'OS).
    await viewer.screenshot({ path: testInfo.outputPath(file) });
    testInfo.annotations.push({
      type: name,
      description: `${String(shape.width)} × ${String(shape.height)} px, ${String(shape.count)} pixels`,
    });
    expect(check(shape), `${name} : ${JSON.stringify(shape)}`).toBe(true);
  }
});

test("capture la vue en PNG à la taille demandée", async ({ page }, testInfo) => {
  await openDemo(page);
  await page.getByRole("button", { name: "Affichage" }).click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Enregistrer une image" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("couteau.png");
  const path = testInfo.outputPath("capture.png");
  await download.saveAs(path);
  const png = readFileSync(path);
  // En-tête PNG puis bloc IHDR : largeur et hauteur en octets 16 à 23 (gros-boutiste).
  expect(png.subarray(1, 4).toString("ascii")).toBe("PNG");
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1600, 1000]);
});

test("tourne la vue à la souris dans le budget d'images", async ({ page }) => {
  // Sans carte graphique, le glisser à lui seul peut approcher la limite de 30 s.
  test.slow();
  const viewer = await openDemo(page);
  const box = await viewer.boundingBox();
  if (!box) throw new Error("visionneuse absente");
  const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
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
  for (let step = 1; step <= 60; step += 1) {
    await page.mouse.move(start.x + step * 3, start.y + Math.sin(step / 6) * 30);
    await page.waitForTimeout(1000 / 60);
  }
  const intervals = await page.evaluate(() => {
    const frames = (window as unknown as { frames_: number[] }).frames_;
    return frames.slice(1).map((time, index) => time - (frames[index] ?? time));
  });
  await page.mouse.up();
  // Une rotation libre quitte la vue prédéfinie.
  await expect(page.getByRole("button", { name: "Trois quarts" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  const sorted = [...intervals].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] ?? Infinity;
  test.info().annotations.push({
    type: "images",
    description: `${String(intervals.length)} images, médiane ${median.toFixed(1)} ms`,
  });
  expect(intervals.length).toBeGreaterThan(20);
  expect(median).toBeLessThanOrEqual(FRAME_BUDGET * 1.1);
});

test("le cube suit la pièce, et le menu « Affichage » règle la vue", async ({ page }) => {
  const viewer = await openDemo(page);
  const cube = page.getByRole("group", { name: "Cube de vue" }).locator("> div");
  const before = await cube.getAttribute("style");
  await expect(page.getByText("Glissez pour tourner la pièce")).toBeVisible();
  const box = await viewer.boundingBox();
  if (!box) throw new Error("visionneuse absente");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect.poll(() => cube.getAttribute("style")).not.toBe(before);
  await expect(page.getByText("Glissez pour tourner la pièce")).toBeHidden();

  await page.getByRole("button", { name: "Affichage" }).click();
  const menu = page.getByRole("dialog", { name: "Affichage" });
  await menu.getByRole("button", { name: "Sans déformation" }).click();
  await menu.getByRole("switch", { name: "Contours" }).click();
  await expect(menu.getByRole("switch", { name: "Contours" })).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});

test.describe("sur un téléphone", () => {
  test.use({ viewport: { width: 360, height: 760 }, hasTouch: true, isMobile: true });

  test("choisit une vue par une image de la pièce", async ({ page }) => {
    await openDemo(page);
    await expect(page.getByRole("group", { name: "Cube de vue" })).toHaveCount(0);
    await page.getByRole("button", { name: "Vues" }).tap();
    const views = page.getByRole("group", { name: "Choisir une vue" });
    await expect(views.locator("img")).toHaveCount(4, { timeout: 30_000 });
    const top = views.getByRole("button", { name: "Dessus" });
    const size = await top.boundingBox();
    expect(Math.min(size?.width ?? 0, size?.height ?? 0)).toBeGreaterThanOrEqual(44);
    await top.tap();
    await expect(top).toHaveAttribute("aria-pressed", "true");
  });
});
