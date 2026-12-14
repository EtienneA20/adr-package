import { expect, test } from "vitest";

import { validateContour } from "@etiennea20/adr-shape";

import { benchContour } from "../../test-utils";

const contour = benchContour();

// Budget de docs/specification.md (§ 11), mesuré sur une machine de développement.
test("validateContour, extérieur de 500 ancres et 5 trous de 100 ancres : moins de 10 ms en moyenne", async ({
  bench,
}) => {
  const result = await bench(
    "validateContour, extérieur de 500 ancres et 5 trous de 100 ancres",
    () => {
      validateContour(contour);
    },
  ).run();
  expect(result.latency.mean).toBeLessThan(10);
});
