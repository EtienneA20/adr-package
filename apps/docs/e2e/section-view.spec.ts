import { expect, test } from "@playwright/test";
import type Konva from "konva";

/** Page de la démo de `SectionView` (plaque de 120 × 60 mm, deux perçages vers y = 30). */
const DEMO_PATH = "/shape/composants/section-view";

/** Fenêtre exposant `Konva` (injecté par la bibliothèque sur `window`). */
interface IKonvaWindow {
  readonly Konva: typeof Konva;
}

test("recalcule la coupe quand la ligne se déplace au clavier", async ({ page }) => {
  await page.goto(DEMO_PATH);
  const demo = page.getByRole("region", { name: "Démo de la vue en coupe" });
  await demo.scrollIntoViewIfNeeded();
  // À travers les deux perçages : trois morceaux, chanfreinés de 1,5 mm sur le dessus.
  const section = demo.getByRole("img", { name: /^Coupe de la pièce/ });
  await expect(section).toHaveAccessibleName(
    "Coupe de la pièce (épaisseur au bord 4,5 mm, maximale 6 mm)",
  );
  const polygons = () =>
    page.evaluate(
      () => (window as unknown as IKonvaWindow).Konva.stages[0]?.find(".section").length ?? 0,
    );
  await expect.poll(polygons).toBe(3);
  const slider = demo.getByRole("slider", { name: /Ligne de coupe/ });
  await slider.focus();
  await page.keyboard.press("Home");
  await expect(demo.getByText("Ligne de coupe : y = 2 mm")).toBeVisible();
  // Sous les perçages : un seul morceau.
  await expect.poll(polygons).toBe(1);
});
