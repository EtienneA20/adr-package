import type { IResolvedField } from "@etiennea20/adr-misc/contract";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { FilterPanel } from "./filter-panel";

const fields: IResolvedField[] = [
  {
    name: "status",
    type: "enum",
    values: ["available", "loaned"],
    operators: ["eq", "in"],
    sortable: false,
    selectable: false,
    searchable: false,
  },
  {
    name: "publishedAt",
    type: "date",
    operators: ["between", "isNull"],
    sortable: false,
    selectable: false,
    searchable: false,
  },
  {
    name: "ebook",
    type: "boolean",
    operators: ["eq"],
    sortable: false,
    selectable: false,
    searchable: false,
  },
];

describe("FilterPanel", () => {
  it("construit des conditions avec une saisie adaptée au type", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    render(<FilterPanel fields={fields} filter={undefined} onApply={onApply} />);
    await user.click(screen.getByRole("button", { name: "Ajouter une condition" }));
    await user.click(screen.getByRole("combobox", { name: "Valeur de la condition 1" }));
    await user.click(screen.getByRole("option", { name: "loaned" }));
    await user.click(screen.getByRole("button", { name: "Ajouter une condition" }));
    await user.click(screen.getByRole("combobox", { name: "Champ de la condition 2" }));
    await user.click(screen.getByRole("option", { name: "publishedAt" }));
    expect(screen.getByLabelText("Valeur de la condition 2")).toHaveAttribute("type", "date");
    await user.type(screen.getByLabelText("Valeur de la condition 2"), "2026-01-01");
    await user.type(screen.getByLabelText("Borne haute de la condition 2"), "2026-12-31");
    await user.click(screen.getByRole("button", { name: "Ajouter une condition" }));
    await user.click(screen.getByRole("combobox", { name: "Champ de la condition 3" }));
    await user.click(screen.getByRole("option", { name: "ebook" }));
    await user.click(screen.getByRole("combobox", { name: "Valeur de la condition 3" }));
    await user.click(screen.getByRole("option", { name: "Vrai" }));
    await user.click(screen.getByRole("button", { name: "Appliquer" }));
    expect(onApply).toHaveBeenLastCalledWith({
      and: [
        { field: "status", op: "eq", value: "loaned" },
        { field: "publishedAt", op: "between", value: ["2026-01-01", "2026-12-31"] },
        { field: "ebook", op: "eq", value: true },
      ],
    });
  });

  it("propose une liste de valeurs pour in, et oui / non pour isNull", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    render(
      <FilterPanel
        fields={fields}
        filter={{
          and: [
            { field: "status", op: "in", value: ["available"] },
            { field: "publishedAt", op: "isNull", value: true },
          ],
        }}
        onApply={onApply}
      />,
    );
    expect(screen.getByRole("textbox", { name: "Valeur de la condition 1" })).toHaveValue(
      "available",
    );
    expect(screen.getByText("Valeurs séparées par des virgules")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Valeur de la condition 2" })).toHaveTextContent(
      "Oui",
    );
    await user.click(screen.getByRole("button", { name: "Retirer la condition 2" }));
    await user.click(screen.getByRole("combobox", { name: "Opérateur de la condition 1" }));
    await user.click(screen.getByRole("option", { name: "est égal à" }));
    expect(screen.getByRole("combobox", { name: "Valeur de la condition 1" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tout effacer" }));
    expect(onApply).toHaveBeenLastCalledWith(undefined);
  });

  it("signale un filtre avancé et désactive l'ajout sans champ filtrable", () => {
    const { rerender } = render(
      <FilterPanel
        fields={fields}
        filter={{ or: [{ field: "ebook", op: "eq", value: true }] }}
        onApply={vi.fn()}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Un filtre avancé est appliqué");
    rerender(<FilterPanel fields={[]} filter={undefined} onApply={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Ajouter une condition" })).toBeDisabled();
  });
});
