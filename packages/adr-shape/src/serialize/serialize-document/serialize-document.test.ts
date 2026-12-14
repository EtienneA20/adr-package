import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import { createDocument, createPart } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { square } from "../../test-utils";
import { vec2 } from "../../vector";
import { stableStringify } from "../stable-stringify";
import { serializeDocument } from "./serialize-document";

const part = createPart(createContour(square("o", vec2(0, 0), 10)), { id: "p", name: "Plaque" });

describe("serializeDocument", () => {
  it("écrit le document en JSON déterministe", () => {
    const document = createDocument({ parts: [part] });
    const text = serializeDocument(document, { indent: 0 });
    expect(text).toBe(stableStringify(document, { indent: 0 }));
    expect(
      text.startsWith(
        '{"dimensions":[],"displayUnit":"mm","grid":{"spacing":10,"subdivisions":10},',
      ),
    ).toBe(true);
    expect(JSON.parse(text)).toEqual(document);
  });

  it("lève INVALID_ARGUMENT pour une métadonnée non JSON", () => {
    const document = createDocument({ metadata: { createdAt: new Date(0) } });
    expect(() => serializeDocument(document)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
