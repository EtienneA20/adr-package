import { describe, expect, expectTypeOf, it } from "vitest";

import { findOption } from "../find-option";
import type { IFieldOption } from "./field-option";

const options: IFieldOption<number>[] = [
  { value: 14, label: "2 semaines" },
  { value: 28, label: "4 semaines", disabled: true, description: "Adhérents" },
];

describe("IFieldOption", () => {
  it("type la valeur des options", () => {
    expectTypeOf(options[0]!.value).toEqualTypeOf<number>();
    expectTypeOf<IFieldOption["value"]>().toEqualTypeOf<string>();
  });

  it("retrouve une option par sa valeur, y compris lue comme texte", () => {
    expect(findOption(options, 28)?.label).toBe("4 semaines");
    expect(findOption(options, "14")?.label).toBe("2 semaines");
    expect(findOption(options, "")).toBeUndefined();
    expect(findOption(options, null)).toBeUndefined();
    expect(findOption(options, 99)).toBeUndefined();
  });
});
