import { describe, expectTypeOf, it } from "vitest";

import type { ShapeCommand } from "../../command";
import type { IHistory, IHistoryEntry } from "./history-entry";

describe("IHistoryEntry", () => {
  it("porte les commandes, leurs inverses et un groupe facultatif", () => {
    expectTypeOf<IHistoryEntry["commands"]>().toEqualTypeOf<readonly ShapeCommand[]>();
    expectTypeOf<IHistoryEntry["inverses"]>().toEqualTypeOf<readonly ShapeCommand[]>();
    expectTypeOf<IHistoryEntry["group"]>().toEqualTypeOf<string | undefined>();
  });

  it("forme un historique à deux piles bornées", () => {
    expectTypeOf<IHistory["past"]>().toEqualTypeOf<readonly IHistoryEntry[]>();
    expectTypeOf<IHistory["limit"]>().toEqualTypeOf<number>();
  });
});
