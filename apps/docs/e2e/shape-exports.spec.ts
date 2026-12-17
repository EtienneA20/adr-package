import { readFileSync } from "node:fs";

import { importDxf } from "@etiennea20/adr-shape";
import { type Download, expect, type Page, test } from "@playwright/test";

/** Démo d'un éditeur à deux pièces (plaque de 300 × 120 mm et patte), menu d'export par défaut. */
const DEMO_PATH = "/shape/composants/material-panel";

/** Densité par défaut de l'export PNG (pixels par mm). */
const PNG_DENSITY = 4;

/** Format A4 en points PDF (1/72 de pouce), côté court puis côté long. */
const A4_POINTS = [595.28, 841.89] as const;

/**
 * Lance un format du menu d'export de l'éditeur et attend le fichier.
 *
 * @param page - Page Playwright.
 * @param label - Libellé du format dans le menu.
 * @returns Le téléchargement.
 */
async function exportAs(page: Page, label: string): Promise<Download> {
  const demo = page.getByRole("region", { name: "Démo du panneau de matériau" });
  await demo.getByRole("button", { name: "Exporter" }).click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("menuitem", { name: label }).click(),
  ]);
  return download;
}

/**
 * Contenu d'un téléchargement.
 *
 * @param download - Téléchargement.
 * @param path - Chemin où l'enregistrer.
 * @returns Le contenu.
 */
async function contentOf(download: Download, path: string): Promise<Buffer> {
  await download.saveAs(path);
  return readFileSync(path);
}

test.beforeEach(async ({ page }) => {
  await page.goto(DEMO_PATH);
  await page
    .getByRole("region", { name: "Démo du panneau de matériau" })
    .getByRole("application")
    .first()
    .scrollIntoViewIfNeeded();
});

test("exporte un DXF que importDxf relit en deux pièces", async ({ page }, testInfo) => {
  const download = await exportAs(page, "DXF (découpe)");
  expect(download.suggestedFilename()).toBe("forme.dxf");
  const text = (await contentOf(download, testInfo.outputPath("forme.dxf"))).toString("utf8");
  const { document, warnings } = importDxf(text);
  expect(warnings).toEqual([]);
  expect(document.parts.map(({ name }) => name).sort()).toEqual(["Patte", "Plaque"]);
});

test("exporte un PNG à la densité demandée", async ({ page }, testInfo) => {
  const svg = (
    await contentOf(await exportAs(page, "SVG à l'échelle 1:1"), testInfo.outputPath("forme.svg"))
  ).toString("utf8");
  const size = /<svg[^>]*\swidth="([\d.]+)mm"[^>]*\sheight="([\d.]+)mm"/.exec(svg);
  const [width, height] = [Number(size?.[1]), Number(size?.[2])];
  expect(width).toBeGreaterThan(300);

  const png = await contentOf(await exportAs(page, "Image PNG"), testInfo.outputPath("forme.png"));
  // En-tête PNG puis bloc IHDR : largeur et hauteur en octets 16 à 23 (gros-boutiste).
  expect(png.subarray(1, 4).toString("ascii")).toBe("PNG");
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([
    Math.round(width * PNG_DENSITY),
    Math.round(height * PNG_DENSITY),
  ]);
});

test("imprime le gabarit en PDF A4, une feuille par page", async ({ page, browser }, testInfo) => {
  const download = await exportAs(page, "Gabarit imprimable (HTML)");
  expect(download.suggestedFilename()).toBe("forme.html");
  const html = (await contentOf(download, testInfo.outputPath("forme.html"))).toString("utf8");
  const pages = html.match(/data-page="/g)?.length ?? 0;
  expect(pages).toBeGreaterThan(0);

  const print = await browser.newPage();
  await print.setContent(html);
  const pdf = (await print.pdf({ preferCSSPageSize: true })).toString("latin1");
  await print.close();
  expect(pdf.match(/\/Type\s*\/Page(?!s)/g)?.length).toBe(pages);
  // Chaque feuille au format A4, en portrait ou en paysage.
  const boxes = [...pdf.matchAll(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)\s*\]/g)];
  expect(boxes.length).toBeGreaterThan(0);
  for (const [, width, height] of boxes) {
    const sides = [Number(width), Number(height)].sort((a, b) => a - b);
    expect(sides[0]).toBeCloseTo(A4_POINTS[0], 0);
    expect(sides[1]).toBeCloseTo(A4_POINTS[1], 0);
  }
});
