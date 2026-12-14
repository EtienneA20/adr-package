import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { decodeEntities } from "./decode-entities";

describe("decodeEntities", () => {
  it("renvoie tel quel un texte sans référence", () => {
    expect(decodeEntities("Pièce 1")).toBe("Pièce 1");
  });

  it("décode les entités prédéfinies et les références numériques", () => {
    expect(decodeEntities("&lt;a&gt; &amp; &quot;b&quot; &apos;c&apos;")).toBe(`<a> & "b" 'c'`);
    expect(decodeEntities("&#65;&#x42;&#x1F600;")).toBe("AB😀");
  });

  it("laisse une esperluette isolée", () => {
    expect(decodeEntities("a & b")).toBe("a & b");
  });

  it.each(["&nbsp;", "&xxe;", "&#0;", "&#x110000;", "&#xZZ;", "&#12a;", "&;"])(
    "refuse la référence %s (INVALID_SVG)",
    (text) => {
      expect(() => decodeEntities(text)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_SVG }),
      );
    },
  );
});
