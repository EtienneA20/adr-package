import { expect, type Locator, type Page, test } from "@playwright/test";

/** Page de la démo de `ConfiguratorStepper` (plaque de fixation en trois étapes). */
const DEMO_PATH = "/shape/composants/configurator-stepper";

/** Clé du brouillon de la démo dans `localStorage`. */
const DRAFT_KEY = "adr-shape-demo-plaque";

/**
 * Ouvre la démo sans brouillon enregistré.
 *
 * @param page - Page Playwright.
 * @returns La démo (région nommée).
 */
async function openDemo(page: Page): Promise<Locator> {
  await page.goto(DEMO_PATH);
  await page.evaluate((key) => {
    localStorage.removeItem(key);
  }, DRAFT_KEY);
  await page.reload();
  const demo = page.getByRole("region", { name: "Démo du configurateur" });
  await demo.scrollIntoViewIfNeeded();
  await expect(demo.getByRole("heading", { level: 2, name: "Forme" })).toBeVisible();
  return demo;
}

/**
 * Saisit une valeur dans un champ numérique puis la valide avec Entrée.
 *
 * @param field - Champ.
 * @param value - Valeur saisie.
 */
async function typeValue(field: Locator, value: string): Promise<void> {
  await field.fill(value);
  await field.press("Enter");
}

test("ConfiguratorStepper : bloque une étape invalide, avance puis reprend le brouillon", async ({
  page,
}) => {
  const demo = await openDemo(page);
  const next = demo.getByRole("button", { name: "Suivant" });
  const steps = demo.getByRole("tablist", { name: "Étapes de la configuration" });
  await expect(steps.getByRole("tab", { name: /Trous/ })).toBeDisabled();

  await typeValue(demo.getByRole("spinbutton", { name: "Largeur (mm)" }), "40");
  await next.click();
  await expect(demo.getByRole("alert")).toContainText(
    "La largeur doit être comprise entre 50 et 400 mm.",
  );
  await expect(demo.getByRole("heading", { level: 2, name: "Forme" })).toBeVisible();

  await typeValue(demo.getByRole("spinbutton", { name: "Largeur (mm)" }), "150");
  await next.click();
  await expect(demo.getByRole("heading", { level: 2, name: "Trous" })).toBeFocused();
  await expect(demo.getByText("Étape 2 sur 3")).toBeVisible();
  await expect(steps.getByRole("tab", { name: /Forme/ })).toContainText("Validée");

  await demo.getByRole("radio", { name: "Quatre" }).check();
  await next.click();
  await expect(demo.getByRole("heading", { level: 2, name: "Finition" })).toBeFocused();
  await demo.getByRole("button", { name: "Terminer" }).click();
  await expect(demo.getByRole("alert")).toContainText("Choisissez une finition.");

  // Le brouillon est enregistré 500 ms après la dernière modification : attendre celui de
  // l'étape « Finition » (un brouillon d'une étape précédente peut déjà être là).
  await expect
    .poll(() =>
      page.evaluate((key) => {
        const draft = localStorage.getItem(key);
        return draft === null
          ? undefined
          : (JSON.parse(draft) as { state?: { activeStepId?: string } }).state?.activeStepId;
      }, DRAFT_KEY),
    )
    .toBe("finition");
  await page.reload();
  const restored = page.getByRole("region", { name: "Démo du configurateur" });
  await restored.scrollIntoViewIfNeeded();
  await expect(restored.getByText("Votre configuration précédente a été reprise.")).toBeVisible();
  await expect(restored.getByRole("heading", { level: 2, name: "Finition" })).toBeVisible();
  await expect(restored.getByText("Étape 3 sur 3")).toBeVisible();
  await expect(restored.getByRole("radio", { name: "Quatre" })).toHaveCount(0);

  await restored.getByRole("radio", { name: "Anodisé" }).check();
  await restored.getByRole("button", { name: "Terminer" }).click();
  await expect(restored.getByText("Configuration terminée.")).toBeVisible();
});
