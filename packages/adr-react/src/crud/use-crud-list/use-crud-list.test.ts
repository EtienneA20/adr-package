import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCrudList } from "./use-crud-list";

interface ILine {
  sku: string;
  quantity: number;
}

const germinal: ILine = { sku: "GER", quantity: 1 };
const dune: ILine = { sku: "DUN", quantity: 2 };

describe("useCrudList", () => {
  it("ajoute, modifie, retrouve et retire par identifiant", () => {
    const { result } = renderHook(() => useCrudList<ILine>([], { getId: (line) => line.sku }));
    act(() => {
      result.current.add(germinal);
      result.current.add(dune);
    });
    act(() => {
      result.current.update("GER", { quantity: 3 });
      result.current.update("DUN", (line) => ({ ...line, quantity: line.quantity * 2 }));
      result.current.update("INCONNU", { quantity: 9 });
    });
    expect(result.current.items).toEqual([
      { sku: "GER", quantity: 3 },
      { sku: "DUN", quantity: 4 },
    ]);
    expect(result.current.find("DUN")?.quantity).toBe(4);
    act(() => {
      result.current.remove("GER");
    });
    expect(result.current.items).toEqual([{ sku: "DUN", quantity: 4 }]);
  });

  it("remplace une entité ajoutée avec un identifiant existant", () => {
    const { result } = renderHook(() =>
      useCrudList<ILine>([germinal], { getId: (line) => line.sku }),
    );
    act(() => {
      result.current.add({ sku: "GER", quantity: 5 });
    });
    expect(result.current.items).toEqual([{ sku: "GER", quantity: 5 }]);
  });

  it("utilise la propriété id par défaut", () => {
    const { result } = renderHook(() => useCrudList([{ id: 1, title: "Germinal" }]));
    expect(result.current.find(1)?.title).toBe("Germinal");
  });

  it("gère la sélection et la limite aux entités présentes", () => {
    const { result } = renderHook(() =>
      useCrudList<ILine>([germinal, dune], { getId: (line) => line.sku }),
    );
    act(() => {
      result.current.toggleSelected("DUN");
      result.current.toggleSelected("GER");
    });
    expect(result.current.selectedIds).toEqual(["DUN", "GER"]);
    expect(result.current.selectedItems).toEqual([germinal, dune]);
    act(() => {
      result.current.toggleSelected("GER");
    });
    expect(result.current.isSelected("GER")).toBe(false);
    act(() => {
      result.current.remove("DUN");
    });
    expect(result.current.selectedIds).toEqual([]);
    act(() => {
      result.current.replace([germinal, dune]);
      result.current.setSelectedIds(["GER", "DUN"]);
    });
    expect(result.current.selectedIds).toHaveLength(2);
    act(() => {
      result.current.clearSelection();
    });
    expect(result.current.selectedItems).toEqual([]);
  });
});
