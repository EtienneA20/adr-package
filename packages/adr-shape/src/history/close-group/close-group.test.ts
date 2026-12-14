import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { createHistory } from "../create-history";
import type { IHistory } from "../history-entry";
import { closeGroup } from "./close-group";

const rename = { type: EShapeCommandType.RENAME_PART, partId: "a", name: "A" } as const;

describe("closeGroup", () => {
  it("retire le groupe de l'entrée la plus récente et garde son libellé", () => {
    const history: IHistory = {
      ...createHistory(),
      past: [{ commands: [rename], inverses: [rename], group: "g", label: "Renommer" }],
    };
    expect(closeGroup(history).past).toEqual([
      { commands: [rename], inverses: [rename], label: "Renommer" },
    ]);
  });

  it("retire le groupe d'une entrée sans libellé", () => {
    const history: IHistory = {
      ...createHistory(),
      past: [{ commands: [rename], inverses: [rename], group: "g" }],
    };
    expect(closeGroup(history).past[0]).toEqual({ commands: [rename], inverses: [rename] });
  });

  it("renvoie le même historique sans groupe ouvert", () => {
    const empty = createHistory();
    expect(closeGroup(empty)).toBe(empty);
    const closed: IHistory = { ...empty, past: [{ commands: [rename], inverses: [rename] }] };
    expect(closeGroup(closed)).toBe(closed);
  });
});
