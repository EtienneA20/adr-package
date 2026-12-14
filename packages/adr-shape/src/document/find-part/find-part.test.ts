import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { square } from "../../test-utils";
import { vec2 } from "../../vector";
import { createDocument } from "../create-document";
import { createPart } from "../create-part";
import { findPart } from "./find-part";

const part = createPart(createContour(square("o", vec2(0, 0), 10)), { id: "p" });
const document = createDocument({ parts: [part] });

describe("findPart", () => {
  it("trouve une pièce par identifiant", () => {
    expect(findPart(document, "p")).toBe(part);
  });

  it("lève PART_NOT_FOUND pour un identifiant inconnu", () => {
    expect(() => findPart(document, "x")).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.PART_NOT_FOUND }),
    );
  });
});
