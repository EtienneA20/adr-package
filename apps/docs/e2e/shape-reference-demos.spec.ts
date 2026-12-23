import { readFileSync } from "node:fs";

import { importDxf } from "@etiennea20/adr-shape";
import { type Download, expect, type Locator, type Page, test } from "@playwright/test";
import type Konva from "konva";

/** Fenêtre exposant `Konva` (injecté par la bibliothèque sur `window`). */
interface IKonvaWindow {
  readonly Konva: typeof Konva;
}

/** Une image à 60 images par seconde (ms) : budget du glisser (D-023). */
const FRAME_BUDGET = 1000 / 60;

/** Point du document (mm, y vers le haut). */
interface IPoint {
  readonly x: number;
  readonly y: number;
}

/**
 * Attend que le premier canevas de la page ait dessiné `count` pièces.
 *
 * @param page - Page Playwright.
 * @param count - Nombre de pièces attendu.
 */
async function waitForParts(page: Page, count: number): Promise<void> {
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as IKonvaWindow).Konva.stages[0]?.find(".part").length ?? 0,
      ),
    )
    .toBe(count);
}

/**
 * Positions des ancres affichées par le premier canevas (pièce sélectionnée), en mm.
 *
 * @param page - Page Playwright.
 * @returns Les positions, dans l'ordre du dessin.
 */
async function anchorPositions(page: Page): Promise<IPoint[]> {
  return page.evaluate(() =>
    ((window as unknown as IKonvaWindow).Konva.stages[0]?.find(".anchor") ?? []).map((node) => ({
      x: node.x(),
      y: node.y(),
    })),
  );
}

/**
 * Ancres qui ont bougé : positions d'après absentes d'avant (l'ordre du dessin peut changer,
 * l'ancre sélectionnée étant dessinée à part).
 *
 * @param before - Positions avant le geste.
 * @param after - Positions après le geste.
 * @returns Les nouvelles positions.
 */
function movedAnchors(before: readonly IPoint[], after: readonly IPoint[]): IPoint[] {
  return after.filter(
    (point) =>
      !before.some((old) => Math.abs(old.x - point.x) < 0.01 && Math.abs(old.y - point.y) < 0.01),
  );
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
 * Luminance moyenne des pixels opaques d'une visionneuse 3D.
 *
 * @param viewer - Visionneuse (rôle `img`).
 * @returns La luminance moyenne (0 à 255) et le nombre de pixels opaques.
 */
async function meanLuminance(viewer: Locator): Promise<{ mean: number; count: number }> {
  return viewer.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
    const copy = document.createElement("canvas");
    copy.width = canvas.width;
    copy.height = canvas.height;
    const context = copy.getContext("2d");
    if (!context) throw new Error("contexte 2D indisponible");
    context.drawImage(canvas, 0, 0);
    const { data } = context.getImageData(0, 0, copy.width, copy.height);
    let [count, total] = [0, 0];
    for (let index = 0; index < data.length; index += 4) {
      if ((data[index + 3] ?? 0) < 250) continue;
      count += 1;
      total +=
        0.2126 * (data[index] ?? 0) +
        0.7152 * (data[index + 1] ?? 0) +
        0.0722 * (data[index + 2] ?? 0);
    }
    return { mean: count === 0 ? 0 : total / count, count };
  });
}

/**
 * Lance un format du menu d'export d'une démo et attend le fichier.
 *
 * @param demo - Région de la démo.
 * @param label - Libellé du format dans le menu.
 * @returns Le téléchargement.
 */
async function exportAs(demo: Locator, label: string): Promise<Download> {
  const page = demo.page();
  await demo.getByRole("button", { name: "Exporter" }).click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("menuitem", { name: label }).click(),
  ]);
  return download;
}

test("prise en main : l'éditeur minimal ajoute une ancre puis l'annule", async ({ page }) => {
  await page.goto("/shape/prise-en-main");
  const demo = page.getByRole("region", { name: "Éditeur minimal" });
  await demo.scrollIntoViewIfNeeded();
  await waitForParts(page, 1);
  const undo = demo.getByRole("button", { name: "Annuler" });
  await expect(undo).toBeDisabled();

  await demo.getByRole("button", { name: "Points" }).click();
  await page.getByRole("menuitemradio", { name: "Ajouter une ancre" }).click();
  // Le voile du menu capte les clics jusqu'à son retrait (par rôle, il est déjà introuvable).
  await expect(page.locator('[role="menu"]')).toHaveCount(0);
  await demo.getByRole("application").scrollIntoViewIfNeeded();
  const { x, y } = await toPage(page, { x: 60, y: 0 }); // milieu du bord inférieur
  await page.mouse.click(x, y);
  await expect(undo).toHaveAccessibleName("Annuler : Ajouter une ancre");
  await undo.click();
  await expect(undo).toBeDisabled();
});

test("plaque découpée : le DXF suit le formulaire et le bord trop proche est signalé", async ({
  page,
}, testInfo) => {
  await page.goto("/shape/demos/plaque-decoupee");
  const demo = page.getByRole("region", { name: "Démo de la plaque découpée" });
  await demo.scrollIntoViewIfNeeded();
  await expect(demo.getByRole("img", { name: /6 perçages/ })).toBeVisible();
  await expect(demo.getByRole("alert").first()).toHaveText("Plaque prête pour la découpe.");

  const columns = demo.getByRole("textbox", { name: "Colonnes" });
  await columns.fill("4");
  await columns.blur();
  await expect(demo.getByRole("img", { name: /8 perçages/ })).toBeVisible();

  const download = await exportAs(demo, "DXF (découpe)");
  expect(download.suggestedFilename()).toBe("plaque.dxf");
  const path = testInfo.outputPath("plaque.dxf");
  await download.saveAs(path);
  const { document, warnings } = importDxf(readFileSync(path, "utf8"));
  expect(warnings).toEqual([]);
  expect(document.parts).toHaveLength(1);
  expect(document.parts[0]?.contour.holes).toHaveLength(8);

  const margin = demo.getByRole("textbox", { name: "Distance au bord" });
  await margin.fill("1");
  await margin.blur();
  await expect(demo.getByText(/Perçages à 1 mm du bord/)).toBeVisible();
});

test("corps de guitare : l'édition symétrique déplace aussi le reflet de l'ancre", async ({
  page,
}) => {
  await page.goto("/shape/demos/corps-de-guitare");
  const demo = page.getByRole("region", { name: "Démo du corps de guitare" });
  await demo.scrollIntoViewIfNeeded();
  await waitForParts(page, 1);
  const viewer = demo.getByRole("img", { name: "Aperçu 3D du corps de guitare" });
  await expect(viewer).toBeVisible();
  await demo.getByRole("button", { name: "Symétrie" }).click();

  // Au clavier : Tab parcourt les ancres de la pièce sélectionnée jusqu'à une ancre de la
  // moitié haute (y > 250 mm), loin de l'axe, puis Alt + flèche haut la monte de 10 mm.
  const canvas = demo.getByRole("application").first();
  await canvas.focus();
  const anchorY = demo.getByRole("spinbutton", { name: "Y", exact: true });
  for (let step = 0; step < 80; step += 1) {
    await page.keyboard.press("Tab");
    const value = Number(((await anchorY.inputValue().catch(() => "")) || "0").replace(",", "."));
    if (value > 250) break;
  }
  const before = await anchorPositions(page);
  const preview = await viewer.screenshot();
  await canvas.focus();
  await page.keyboard.press("Alt+ArrowUp");
  await expect.poll(async () => (await anchorPositions(page)).length).toBe(before.length);
  const after = await anchorPositions(page);
  const moved = movedAnchors(before, after);
  expect(moved).toHaveLength(2);
  const [first, second] = moved as [IPoint, IPoint];
  expect(first.x).toBeCloseTo(second.x, 2);
  // L'axe passe par les deux ancres de jonction, aux extrémités du corps (repère du canevas).
  const byX = [...before].sort((left, right) => left.x - right.x);
  const axisY = ((byX[0]?.y ?? 0) + (byX.at(-1)?.y ?? 0)) / 2;
  expect(first.y - axisY).toBeCloseTo(axisY - second.y, 2);
  // La 3D suit le contour modifié.
  await expect.poll(async () => (await viewer.screenshot()).equals(preview)).toBe(false);
});

test("corps de guitare : glisser une ancre garde 60 images par seconde, 3D affichée", async ({
  page,
}) => {
  // Sans carte graphique, le glisser à lui seul peut approcher la limite de 30 s.
  test.slow();
  await page.goto("/shape/demos/corps-de-guitare");
  const demo = page.getByRole("region", { name: "Démo du corps de guitare" });
  await demo.scrollIntoViewIfNeeded();
  await waitForParts(page, 1);
  await expect(demo.getByRole("img", { name: "Aperçu 3D du corps de guitare" })).toBeVisible();
  await demo.getByRole("button", { name: "Symétrie" }).click();
  // L'ancre la plus haute à l'écran (bord du corps, loin de l'axe), en pixels de la page.
  const start = await page.evaluate(() => {
    const stage = (window as unknown as IKonvaWindow).Konva.stages[0];
    if (!stage) throw new Error("canevas absent");
    const rect = stage.container().getBoundingClientRect();
    const points = stage.find(".anchor").map((node) => node.getAbsolutePosition());
    const top = points.reduce((best, point) => (point.y < best.y ? point : best));
    return { x: rect.left + top.x, y: rect.top + top.y };
  });
  const before = await anchorPositions(page);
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
    await page.mouse.move(start.x + Math.sin(step / 6) * 20, start.y - step * 0.5);
    await page.waitForTimeout(FRAME_BUDGET / 3);
  }
  const intervals = await page.evaluate(() => {
    const frames = (window as unknown as { frames_: number[] }).frames_;
    return frames.slice(1).map((time, index) => time - (frames[index] ?? time));
  });
  await page.mouse.up();
  // Le glisser a déplacé l'ancre (et son reflet), pas la pièce.
  await expect
    .poll(async () => {
      const after = await anchorPositions(page);
      const moved = movedAnchors(before, after).length;
      // Une ancre et son reflet, pas toute la pièce.
      return moved > 0 && moved <= 2;
    })
    .toBe(true);
  const sorted = [...intervals].sort((left, right) => left - right);
  const median = sorted[Math.floor(sorted.length / 2)] ?? Infinity;
  const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? Infinity;
  test.info().annotations.push({
    type: "images",
    description: `${String(intervals.length)} images, médiane ${median.toFixed(1)} ms, p95 ${p95.toFixed(1)} ms`,
  });
  expect(intervals.length).toBeGreaterThan(40);
  expect(median).toBeLessThanOrEqual(FRAME_BUDGET * 1.1);
  // Quelques images plus longues : rendu WebGL logiciel de Chromium sans écran (SwiftShader).
  // Marge d'arrondi : les horodatages du navigateur sont à 0,1 ms près.
  expect(p95).toBeLessThanOrEqual(FRAME_BUDGET * 4 + 0.1);
});

test("couteau : étapes validées, bois changé, brouillon repris, gabarit téléchargé", async ({
  page,
}) => {
  await page.goto("/shape/demos/couteau");
  await page.evaluate(() => {
    localStorage.removeItem("adr-shape-demo-couteau");
  });
  await page.reload();
  const demo = page.getByRole("region", { name: "Démo du configurateur de couteau" });
  await demo.scrollIntoViewIfNeeded();
  await waitForParts(page, 2);

  // Étape « Lame » : une autre forme, puis la suite.
  await demo.getByRole("radio", { name: "Pointe en clip" }).check();
  await demo.getByRole("button", { name: "Suivant" }).click();

  // Étape « Manche » : trop court pour la lame, le passage est refusé.
  const handleLength = demo.getByRole("slider", { name: /Longueur du manche/ });
  await handleLength.focus();
  await page.keyboard.press("Home");
  await demo.getByRole("button", { name: "Suivant" }).click();
  await expect(demo.getByRole("alert")).toContainText("trois quarts de la lame");
  await handleLength.focus();
  await page.keyboard.press("End");
  await demo.getByRole("button", { name: "Suivant" }).click();

  // Étape « Matériaux » : changer le bois du manche change le rendu.
  const viewer = demo.getByRole("img", { name: /Aperçu 3D du couteau/ });
  await expect(viewer).toBeVisible();
  await expect.poll(async () => (await meanLuminance(viewer)).count).toBeGreaterThan(1000);
  await page.waitForTimeout(1500);
  const olive = await meanLuminance(viewer);
  await demo
    .getByRole("listbox", { name: "Bois du manche" })
    .getByRole("option", { name: /Palissandre/ })
    .click();
  await expect
    .poll(async () => Math.abs((await meanLuminance(viewer)).mean - olive.mean), {
      timeout: 15_000,
    })
    .toBeGreaterThan(3);

  // Le brouillon est repris au rechargement : forme et bois conservés.
  await page.waitForTimeout(800);
  await page.reload();
  await demo.scrollIntoViewIfNeeded();
  await expect(demo.getByText("Votre configuration précédente a été reprise.")).toBeVisible();
  await expect(
    demo
      .getByRole("listbox", { name: "Bois du manche" })
      .getByRole("option", { name: /Palissandre/ }),
  ).toHaveAttribute("aria-selected", "true");
  await demo.getByRole("button", { name: "Suivant" }).click();

  // Dernière étape : le gabarit imprimable se télécharge.
  const download = await exportAs(demo, "Gabarit imprimable (HTML)");
  expect(download.suggestedFilename()).toBe("couteau.html");
});
