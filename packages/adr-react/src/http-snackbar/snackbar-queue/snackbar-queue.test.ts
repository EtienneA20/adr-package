import { describe, expect, it } from "vitest";

import type { SnackbarSeverity } from "../use-snackbar";
import { closeItem, type ISnackbarItem, pushItem } from "./snackbar-queue";

/**
 * Message de test.
 *
 * @param id - Identifiant.
 * @param severity - Réussite ou échec.
 * @returns Le message, ouvert.
 */
function item(id: number, severity: SnackbarSeverity = "success"): ISnackbarItem {
  return { id, message: `Message ${String(id)}`, severity, open: true };
}

/**
 * Identifiants visibles.
 *
 * @param items - Messages.
 * @returns Les identifiants ouverts.
 */
function openIds(items: readonly ISnackbarItem[]): number[] {
  return items.filter((entry) => entry.open).map((entry) => entry.id);
}

describe("pushItem", () => {
  it("empile jusqu'à la limite, puis ferme le plus ancien", () => {
    const three = [item(1), item(2)].reduce<ISnackbarItem[]>(
      (items, next) => pushItem(items, next, 3),
      [item(0)],
    );
    expect(openIds(three)).toEqual([0, 1, 2]);
    expect(openIds(pushItem(three, item(3), 3))).toEqual([1, 2, 3]);
  });

  it("ferme une réussite avant un échec plus ancien", () => {
    const items = [item(0, "error"), item(1), item(2, "error")];
    expect(openIds(pushItem(items, item(3, "error"), 3))).toEqual([0, 2, 3]);
  });

  it("ne cache jamais un échec par une réussite", () => {
    const errors = [item(0, "error"), item(1, "error"), item(2, "error")];
    expect(openIds(pushItem(errors, item(3), 3))).toEqual([0, 1, 2]);
    expect(openIds(pushItem(errors, item(3, "error"), 3))).toEqual([1, 2, 3]);
  });

  it("supporte une limite nulle", () => {
    expect(openIds(pushItem([], item(0), 0))).toEqual([]);
  });
});

describe("closeItem", () => {
  it("ne ferme que le message visé", () => {
    expect(openIds(closeItem([item(0), item(1)], 0))).toEqual([1]);
  });
});
