import { expect, test } from "vitest";

import { closestPoint, vec2 } from "@etiennea20/adr-shape";

import { wavyPath } from "../../test-utils";

const path = wavyPath("o", vec2(0, 0), 100);

// Budget de docs/specification.md (§ 11), mesuré sur une machine de développement.
test("closestPoint, tracé fermé de 500 ancres : moins de 1 ms en moyenne", async ({ bench }) => {
  const result = await bench("closestPoint, tracé fermé de 500 ancres", () => {
    closestPoint(path, vec2(37, 81));
  }).run();
  expect(result.latency.mean).toBeLessThan(1);
});
