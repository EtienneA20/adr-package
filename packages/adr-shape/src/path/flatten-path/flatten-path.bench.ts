import { expect, test } from "vitest";

import { flattenPath, vec2 } from "@etiennea20/adr-shape";

import { wavyPath } from "../../test-utils";

const path = wavyPath("o", vec2(0, 0), 100);

// Budget de docs/specification.md (§ 11), mesuré sur une machine de développement.
test("flattenPath, tracé fermé de 500 ancres à 0,01 mm : moins de 2 ms en moyenne", async ({
  bench,
}) => {
  const result = await bench("flattenPath, tracé fermé de 500 ancres à 0,01 mm", () => {
    flattenPath(path, { tolerance: 0.01 });
  }).run();
  expect(result.latency.mean).toBeLessThan(2);
});
