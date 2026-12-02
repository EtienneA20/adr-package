import { describe, expect, it } from "vitest";

import { acceptsFile, selectFiles } from "./select-files";

const file = (name: string, type: string, size = 10): File =>
  new File(["x".repeat(size)], name, { type });

describe("acceptsFile", () => {
  it.each([
    [".pdf", file("Doc.PDF", "application/pdf"), true],
    ["image/*", file("a.png", "image/png"), true],
    ["image/*", file("a.pdf", "application/pdf"), false],
    ["application/pdf, .txt", file("a.pdf", "application/pdf"), true],
    [", ", file("a.pdf", "application/pdf"), false],
    [undefined, file("a.bin", ""), true],
  ])("accept=%j", (accept, candidate, expected) => {
    expect(acceptsFile(candidate, accept)).toBe(expected);
  });
});

describe("selectFiles", () => {
  it("garde les fichiers valides et explique chaque refus", () => {
    const result = selectFiles(
      [
        file("a.png", "image/png"),
        file("b.txt", "text/plain"),
        file("c.png", "image/png", 5000),
        file("d.png", "image/png"),
      ],
      { accept: "image/*", maxSize: 1000, maxFiles: 2 },
      1,
    );
    expect(result.accepted.map((item) => item.name)).toEqual(["a.png"]);
    expect(result.rejections).toHaveLength(3);
  });
});
