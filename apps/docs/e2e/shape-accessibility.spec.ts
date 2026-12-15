import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Démos auditées : page et région qui les contient. */
const DEMOS = [
  { path: "/shape/composants/shape-editor", region: "Démo de l'éditeur" },
  { path: "/shape/composants/configurator-stepper", region: "Démo du configurateur" },
] as const;

/** Modes de couleur du site (clé `theme` de Docusaurus dans `localStorage`). */
const MODES = ["light", "dark"] as const;

for (const { path, region } of DEMOS) {
  for (const mode of MODES) {
    test(`accessibilité de « ${region} » en mode ${mode}`, async ({ page }) => {
      await page.addInitScript((theme) => {
        localStorage.setItem("theme", theme);
      }, mode);
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
      const demo = page.getByRole("region", { name: region });
      await demo.scrollIntoViewIfNeeded();
      await expect(demo.getByRole("application")).toBeVisible();
      const results = await new AxeBuilder({ page })
        .include(`section[aria-label="${region}"]`)
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        results.violations.map(({ id, nodes }) => ({
          id,
          targets: nodes.map((node) => node.target),
        })),
      ).toEqual([]);
    });
  }
}
