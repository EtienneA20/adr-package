import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFMultiSelectField } from "./rhf-multi-select-field";
import { renderInForm } from "../../test-utils";

const genres = [
  { value: "novel", label: "Roman" },
  { value: "sf", label: "Science-fiction" },
  { value: "poetry", label: "Poésie" },
];

describe("RHFMultiSelectField", () => {
  it("enregistre les valeurs choisies dans l'ordre des options et les affiche en pastilles", async () => {
    const { user, form } = renderInForm(
      <RHFMultiSelectField name="genres" label="Genres" options={genres} />,
      {
        defaultValues: { genres: [] },
      },
    );
    await user.click(screen.getByRole("combobox", { name: "Genres" }));
    await user.click(screen.getByRole("option", { name: "Poésie" }));
    await user.click(screen.getByRole("option", { name: "Roman" }));
    expect(form().getValues("genres")).toEqual(["novel", "poetry"]);
    await user.click(screen.getByRole("option", { name: "Roman" }));
    expect(form().getValues("genres")).toEqual(["poetry"]);
  });

  it("ignore une valeur initiale inconnue ou qui n'est pas un tableau", () => {
    renderInForm(
      <>
        <RHFMultiSelectField name="a" label="A" options={genres} />
        <RHFMultiSelectField name="b" label="B" options={genres} />
      </>,
      { defaultValues: { a: ["sf", "inconnu"], b: "sf" } },
    );
    expect(screen.getAllByText("Science-fiction")).toHaveLength(1);
    expect(screen.queryByText("inconnu")).not.toBeInTheDocument();
  });
});
