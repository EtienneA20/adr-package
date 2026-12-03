import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RHFAsyncAutocompleteField } from "./rhf-async-autocomplete-field";
import { renderInForm } from "../../test-utils";

const books = [
  { value: "b1", label: "Dune" },
  { value: "b2", label: "Dune Messiah" },
];

describe("RHFAsyncAutocompleteField", () => {
  it("charge les options de la recherche et enregistre l'option entière", async () => {
    const loadOptions = vi.fn((query: string) =>
      Promise.resolve(
        books.filter((book) => book.label.toLowerCase().includes(query.toLowerCase())),
      ),
    );
    const { user, form } = renderInForm(
      <RHFAsyncAutocompleteField
        name="book"
        label="Livre"
        loadOptions={loadOptions}
        debounceMs={0}
      />,
      { defaultValues: { book: null } },
    );
    const input = screen.getByRole("combobox", { name: "Livre" });
    await user.click(input);
    expect(screen.getByText("Saisissez au moins 1 caractère(s)")).toBeInTheDocument();
    await user.type(input, "mes");
    await user.click(await screen.findByRole("option", { name: "Dune Messiah" }));
    expect(form().getValues("book")).toEqual({ value: "b2", label: "Dune Messiah" });
    expect(loadOptions).toHaveBeenLastCalledWith("mes", expect.any(AbortSignal));
  });

  it("annonce un échec de chargement et une recherche sans résultat", async () => {
    let fail = true;
    const loadOptions = vi.fn(() =>
      fail ? Promise.reject(new Error("réseau")) : Promise.resolve([]),
    );
    const { user } = renderInForm(
      <RHFAsyncAutocompleteField
        name="book"
        label="Livre"
        loadOptions={loadOptions}
        debounceMs={0}
        minQueryLength={2}
        noOptionsText="Aucun livre"
      />,
      { defaultValues: { book: null } },
    );
    const input = screen.getByRole("combobox", { name: "Livre" });
    await user.type(input, "zz");
    expect(
      await screen.findByText("Impossible de charger les propositions. Réessayez."),
    ).toBeInTheDocument();
    fail = false;
    await user.type(input, "z");
    expect(await screen.findByText("Aucun livre")).toBeInTheDocument();
  });

  it("affiche le libellé d'une valeur initiale sans la recharger", () => {
    const loadOptions = vi.fn(() => Promise.resolve(books));
    renderInForm(
      <RHFAsyncAutocompleteField name="book" label="Livre" loadOptions={loadOptions} />,
      {
        defaultValues: { book: { value: "b1", label: "Dune" } },
      },
    );
    expect(screen.getByRole("combobox", { name: "Livre" })).toHaveValue("Dune");
    expect(loadOptions).not.toHaveBeenCalled();
  });
});
