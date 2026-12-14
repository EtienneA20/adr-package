import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { createHistory } from "../create-history";
import { canRedo, canUndo } from "./history-status";

const entry = {
  commands: [{ type: EShapeCommandType.BATCH, commands: [] }],
  inverses: [{ type: EShapeCommandType.BATCH, commands: [] }],
} as const;

describe("canUndo", () => {
  it("indique s'il reste une entrée à annuler", () => {
    expect(canUndo(createHistory())).toBe(false);
    expect(canUndo({ ...createHistory(), past: [entry] })).toBe(true);
  });
});

describe("canRedo", () => {
  it("indique s'il reste une entrée à rétablir", () => {
    expect(canRedo(createHistory())).toBe(false);
    expect(canRedo({ ...createHistory(), future: [entry] })).toBe(true);
  });
});
