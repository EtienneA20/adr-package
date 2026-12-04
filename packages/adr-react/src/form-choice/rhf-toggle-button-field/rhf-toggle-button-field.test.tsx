import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFToggleButtonField } from "./rhf-toggle-button-field";

const formats = [
  { value: "paper", label: "Papier" },
  { value: "ebook", label: "Numérique" },
  { value: "audio", label: "Audio", disabled: true },
];

describe("RHFToggleButtonField", () => {
  it("choisit une option et annonce l'état des boutons", async () => {
    const { user, form } = renderInForm(
      <RHFToggleButtonField name="format" label="Format" options={formats} />,
      {
        defaultValues: { format: null },
      },
    );
    const ebook = screen.getByRole("button", { name: "Numérique" });
    await user.click(ebook);
    expect(form().getValues("format")).toBe("ebook");
    expect(ebook).toHaveAttribute("aria-pressed", "true");
    await user.click(ebook);
    expect(form().getValues("format")).toBeNull();
  });

  it("garde toujours un choix avec required", async () => {
    const { user, form } = renderInForm(
      <RHFToggleButtonField name="format" label="Format" options={formats} required />,
      { defaultValues: { format: "paper" } },
    );
    await user.click(screen.getByRole("button", { name: "Papier" }));
    expect(form().getValues("format")).toBe("paper");
  });

  it("enregistre un tableau en mode multiple, dans l'ordre des options", async () => {
    const { user, form } = renderInForm(
      <RHFToggleButtonField name="formats" label="Formats" options={formats} multiple />,
      { defaultValues: { formats: [] } },
    );
    await user.click(screen.getByRole("button", { name: "Numérique" }));
    await user.click(screen.getByRole("button", { name: "Papier" }));
    expect(form().getValues("formats")).toEqual(["paper", "ebook"]);
  });

  it("ignore les clics en lecture seule", async () => {
    const { user, form } = renderInForm(
      <RHFToggleButtonField name="format" label="Format" options={formats} readOnly />,
      { defaultValues: { format: "paper" } },
    );
    await user.click(screen.getByRole("button", { name: "Numérique" }));
    expect(form().getValues("format")).toBe("paper");
  });
});
