import { describe, expect, it } from "vitest";

import { findPart } from "../../document";
import { twoPartDocument } from "../../test-utils";
import { anchorLookup, nextAnchor } from "./anchor-lookup";

const part = findPart(twoPartDocument(), "a");

describe("anchorLookup", () => {
  it("trouve une ancre de l'extérieur ou d'un trou, et l'ancre suivante en bouclant", () => {
    const lookup = anchorLookup(part, "h3");
    expect(lookup?.index).toBe(3);
    expect(lookup?.path).toBe(part.contour.holes[0]);
    expect(lookup && nextAnchor(lookup).id).toBe("h0");
  });

  it("renvoie undefined pour une ancre absente", () => {
    expect(anchorLookup(part, "z")).toBeUndefined();
  });
});
