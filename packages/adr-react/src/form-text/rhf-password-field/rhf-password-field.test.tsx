import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFPasswordField } from "./rhf-password-field";

describe("RHFPasswordField", () => {
  it("masque la saisie et permet de l'afficher", async () => {
    const { user } = renderInForm(<RHFPasswordField name="password" label="Mot de passe" />, {
      defaultValues: { password: "secret" },
    });
    const input = screen.getByLabelText("Mot de passe", { selector: "input" });
    expect(input).toHaveAttribute("type", "password");
    expect(input).toHaveAttribute("autocomplete", "current-password");
    const toggle = screen.getByRole("button", { name: "Afficher le mot de passe" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    await user.click(toggle);
    expect(input).toHaveAttribute("type", "text");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });

  it("affiche la robustesse avec les règles par défaut ou fournies", async () => {
    const { user } = renderInForm(
      <>
        <RHFPasswordField
          name="a"
          label="Nouveau"
          autoComplete="new-password"
          showStrength
          helperText="12 caractères"
        />
        <RHFPasswordField name="b" label="Court" showStrength={{ minLength: 4 }} />
      </>,
      { defaultValues: { a: "", b: "" } },
    );
    expect(screen.getAllByRole("progressbar", { name: "Robustesse du mot de passe" })).toHaveLength(
      2,
    );
    expect(screen.getByText("12 caractères")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Nouveau", { selector: "input" }), "Correct-Horse-42!");
    expect(screen.getByText("Robustesse : forte")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Court", { selector: "input" }), "abcd");
    expect(screen.getAllByText(/Robustesse : /)[1]).not.toHaveTextContent("très faible");
  });

  it("utilise les libellés fournis pour le bouton, la jauge et les niveaux", async () => {
    const { user } = renderInForm(
      <RHFPasswordField
        name="password"
        label="Password"
        showStrength
        toggleLabel="Show password"
        strengthLabel="Password strength"
        strengthLevels={["Very weak", "Weak", "Fair", "Good", "Strong"]}
        formatStrength={(level) => `Strength: ${level}`}
      />,
      { defaultValues: { password: "" } },
    );
    expect(screen.getByRole("button", { name: "Show password" })).toBeInTheDocument();
    const meter = screen.getByRole("progressbar", { name: "Password strength" });
    expect(meter).toHaveAttribute("aria-valuetext", "Very weak");
    expect(screen.getByText("Strength: Very weak")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Password", { selector: "input" }), "Correct-Horse-42!");
    expect(meter).toHaveAttribute("aria-valuetext", "Strong");
    expect(screen.getByText("Strength: Strong")).toBeInTheDocument();
  });
});
