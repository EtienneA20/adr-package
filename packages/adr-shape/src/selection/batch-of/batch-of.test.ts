import { describe, expect, it } from "vitest";

import { EShapeCommandType, type ShapeCommand } from "../../command";
import { batchOf } from "./batch-of";

const remove: ShapeCommand = { type: EShapeCommandType.REMOVE_PART, partId: "a" };

describe("batchOf", () => {
  it("renvoie undefined, la commande seule ou un lot", () => {
    expect(batchOf([])).toBeUndefined();
    expect(batchOf([remove])).toBe(remove);
    expect(batchOf([remove, remove])).toEqual({
      type: EShapeCommandType.BATCH,
      commands: [remove, remove],
    });
  });
});
