import { expect, test } from "vitest";

import {
  EEdgeFace,
  EEdgeProfileKind,
  createContour,
  createExtrusion,
  createPart,
} from "@etiennea20/adr-shape";
import { meshPart } from "@etiennea20/adr-shape/mesh";

import { wavyPath } from "../../test-utils";

const ANCHORS = 200;
const part = createPart(createContour(wavyPath("m", { x: 0, y: 0 }, 100, ANCHORS)), {
  edgeRanges: [
    { name: "tranchant", start: { anchorId: "m0", t: 0 }, end: { anchorId: "m100", t: 0 } },
    { name: "dos", start: { anchorId: "m100", t: 0 }, end: { anchorId: "m0", t: 0 } },
  ],
  volume: createExtrusion(4, [
    {
      id: "emouture",
      edgeRanges: ["tranchant"],
      faces: EEdgeFace.BOTH,
      profile: { kind: EEdgeProfileKind.FLAT, width: 12, edgeThickness: 0.5 },
    },
    {
      id: "arrondi",
      edgeRanges: ["dos"],
      faces: EEdgeFace.BOTH,
      profile: { kind: EEdgeProfileKind.ROUNDED, radius: 1.5 },
    },
  ]),
});

// Budget de docs/specification.md (§ 11, D-047), mesuré sur une machine de développement.
test(`meshPart, ${String(ANCHORS)} ancres et deux profils de bord : moins de 250 ms en moyenne`, async ({
  bench,
}) => {
  const result = await bench(`meshPart, ${String(ANCHORS)} ancres et deux profils de bord`, () => {
    meshPart(part);
  }).run();
  expect(result.latency.mean).toBeLessThan(250);
});
