import { expect, test } from "@playwright/test";

/** Page de la démo d'`EdgeProfileEditor` (lame de 4 mm, coupe du tranchant au dos). */
const DEMO_PATH = "/shape/composants/edge-profile-editor";

test("règle le profil au clavier, aperçu et coupe à l'appui", async ({ page }) => {
  await page.goto(DEMO_PATH);
  const demo = page.getByRole("region", { name: "Démo de l'éditeur de profil" });
  await demo.scrollIntoViewIfNeeded();
  await expect(
    demo.getByRole("img", { name: "Demi-coupe du profil : Plat, épaisseur au bord 0,4 mm" }),
  ).toBeVisible();
  await expect(
    demo.getByRole("img", { name: /^Coupe de la lame \(épaisseur au bord 0,4 mm/ }),
  ).toBeVisible();

  // Nature du profil : liste ouverte et choisie au clavier.
  await demo.getByRole("combobox", { name: "Profil" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("option", { name: "Chanfrein" })).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(demo.getByRole("combobox", { name: "Profil" })).toHaveText("Chanfrein");
  // Chanfrein proposé pour 4 mm : 1 mm de large, 1 mm de haut par face, 2 mm au bord.
  await expect(
    demo.getByRole("img", { name: "Demi-coupe du profil : Chanfrein, épaisseur au bord 2 mm" }),
  ).toBeVisible();

  const height = demo.getByRole("spinbutton", { name: "Hauteur" });
  await height.focus();
  await page.keyboard.press("Control+A");
  await page.keyboard.type("1,5");
  await page.keyboard.press("Enter");
  await expect(
    demo.getByRole("img", { name: "Demi-coupe du profil : Chanfrein, épaisseur au bord 1 mm" }),
  ).toBeVisible();
  await expect(
    demo.getByRole("img", { name: /^Coupe de la lame \(épaisseur au bord 1 mm/ }),
  ).toBeVisible();
});
