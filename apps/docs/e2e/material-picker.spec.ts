import { expect, test } from "@playwright/test";

/** Page de la démo de `MaterialPicker` (catalogue en mémoire de cinq matériaux, 4 par page). */
const DEMO_PATH = "/shape/composants/material-picker";

test("choisit un matériau au clavier dans la grille", async ({ page }) => {
  await page.goto(DEMO_PATH);
  const demo = page.getByRole("region", { name: "Démo du choix de matériau" });
  await demo.scrollIntoViewIfNeeded();
  const grid = demo.getByRole("listbox", { name: "Matériaux" });
  await expect(grid.getByRole("option")).toHaveCount(4);

  // Un seul arrêt de tabulation dans la grille : la première option.
  await grid.getByRole("option", { name: "Noyer" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(grid.getByRole("option", { name: "Chêne" })).toBeFocused();
  await page.keyboard.press("End");
  await expect(grid.getByRole("option", { name: "Laiton" })).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(grid.getByRole("option", { name: "Laiton" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(demo.getByText(/^Choisi : Laiton/)).toBeVisible();
});

test("cherche sans accent et filtre par étiquette", async ({ page }) => {
  await page.goto(DEMO_PATH);
  const demo = page.getByRole("region", { name: "Démo du choix de matériau" });
  await demo.scrollIntoViewIfNeeded();
  const grid = demo.getByRole("listbox", { name: "Matériaux" });

  await demo.getByRole("searchbox", { name: "Rechercher un matériau" }).fill("chene");
  await expect(grid.getByRole("option")).toHaveCount(1);
  await expect(grid.getByRole("option", { name: "Chêne" })).toBeVisible();

  await demo.getByRole("searchbox", { name: "Rechercher un matériau" }).fill("");
  await demo.getByRole("button", { name: "métal" }).click();
  await expect(grid.getByRole("option")).toHaveCount(2);
  await expect(grid.getByRole("option", { name: "Tôle larmée" })).toBeVisible();
});
