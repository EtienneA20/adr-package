import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Démos auditées : page, région qui les contient et rôle qui signale qu'elles sont prêtes. */
const DEMOS = [
  { path: "/shape/composants/shape-editor", region: "Démo de l'éditeur", ready: "application" },
  {
    path: "/shape/composants/configurator-stepper",
    region: "Démo du configurateur",
    ready: "application",
  },
  { path: "/shape/composants/shape-viewer", region: "Démo de la visionneuse", ready: "img" },
  { path: "/shape/composants/section-view", region: "Démo de la vue en coupe", ready: "img" },
  {
    path: "/shape/composants/edge-profile-editor",
    region: "Démo de l'éditeur de profil",
    ready: "img",
  },
  {
    path: "/shape/composants/volume-panel",
    region: "Démo du panneau de volume",
    ready: "application",
  },
  {
    path: "/shape/composants/material-picker",
    region: "Démo du choix de matériau",
    ready: "listbox",
  },
  {
    path: "/shape/composants/material-panel",
    region: "Démo du panneau de matériau",
    ready: "application",
  },
  { path: "/shape/guides/materiaux", region: "Démo des matériaux", ready: "img" },
  { path: "/shape/guides/textures", region: "Démo des textures", ready: "img" },
] as const;

/** Modes de couleur du site (clé `theme` de Docusaurus dans `localStorage`). */
const MODES = ["light", "dark"] as const;

for (const { path, region, ready } of DEMOS) {
  for (const mode of MODES) {
    test(`accessibilité de « ${region} » en mode ${mode}`, async ({ page }) => {
      await page.addInitScript((theme) => {
        localStorage.setItem("theme", theme);
      }, mode);
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
      const demo = page.getByRole("region", { name: region });
      await demo.scrollIntoViewIfNeeded();
      await expect(demo.getByRole(ready).first()).toBeVisible();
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
