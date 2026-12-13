import { expect, test } from "vitest";

import { pathLength, vec2 } from "@etiennea20/adr-shape";

import { wavyPath } from "../../test-utils";

const path = wavyPath("o", vec2(0, 0), 100);

// Budget de docs/specification.md (§ 11), mesuré sur une machine de développement.
test("pathLength, tracé fermé de 500 ancres : moins de 2 ms en moyenne", async ({ bench }) => {
  const result = await bench("pathLength, tracé fermé de 500 ancres", () => {
    pathLength(path);
  }).run();
  expect(result.latency.mean).toBeLessThan(2);
});
