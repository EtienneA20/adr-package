import { describe, expect, it } from "vitest";

import { escapeXmlAttribute, formatSvgNumber } from "./svg-format";

describe("formatSvgNumber", () => {
  it("arrondit sans zéros inutiles ni zéro négatif", () => {
    expect(formatSvgNumber(1.5, 3)).toBe("1.5");
    expect(formatSvgNumber(2, 3)).toBe("2");
    expect(formatSvgNumber(1.23456, 3)).toBe("1.235");
    expect(formatSvgNumber(-0.0001, 3)).toBe("0");
    expect(formatSvgNumber(-12.5, 0)).toBe("-13");
  });
});

describe("escapeXmlAttribute", () => {
  it("échappe &, <, > et les guillemets doubles", () => {
    expect(escapeXmlAttribute(`a & "b" <c> 'd'`)).toBe("a &amp; &quot;b&quot; &lt;c&gt; 'd'");
  });

  it("remplace les caractères interdits en XML et protège les blancs", () => {
    expect(escapeXmlAttribute("a\u0000b\u001Bc\uFFFF")).toBe("a\uFFFDb\uFFFDc\uFFFD");
    expect(escapeXmlAttribute("a\tb\nc\rd")).toBe("a&#9;b&#10;c&#13;d");
    expect(escapeXmlAttribute("\uD800 😀")).toBe("\uFFFD 😀");
  });
});
