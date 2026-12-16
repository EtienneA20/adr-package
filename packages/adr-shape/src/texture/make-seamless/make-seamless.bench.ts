import { expect, test } from "vitest";

import { equalizeLighting, makeSeamless, normalMapFromImage } from "@etiennea20/adr-shape/texture";

import { noiseImage } from "../../test-utils";

const image = noiseImage(1024, 1024, 3);

// Budgets de docs/api/phase-6.md (§ 8), mesurés sur une machine de développement.
for (const [name, run] of [
  ["makeSeamless", () => makeSeamless(image)],
  ["equalizeLighting", () => equalizeLighting(image)],
  ["normalMapFromImage", () => normalMapFromImage(image)],
] as const) {
  test(`${name}, image de 1024 × 1024 : moins de 100 ms en moyenne`, async ({ bench }) => {
    const result = await bench(`${name}, 1024 × 1024`, run).run();
    expect(result.latency.mean).toBeLessThan(100);
  });
}
