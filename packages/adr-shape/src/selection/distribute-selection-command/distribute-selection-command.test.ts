import { describe, expect, it } from "vitest";

import { applyCommand } from "../../command";
import { createContour } from "../../create";
import { createDocument, createPart, freePlacement, partWorldContour } from "../../document";
import { pathBounds } from "../../measure";
import { square } from "../../test-utils";
import { vec2 } from "../../vector";
import { ESelectionKind } from "../selection-kind";
import { distributeSelectionCommand, EDistribution } from "./distribute-selection-command";

const placed = (id: string, size: number, x: number, y: number) =>
  createPart(createContour(square(id, vec2(0, 0), size)), {
    id,
    placement: freePlacement(vec2(x, y)),
  });

const DOCUMENT = createDocument({
  parts: [placed("a", 10, 0, 0), placed("b", 4, 12, 7), placed("c", 6, 40, 30)],
});

const SELECTION = DOCUMENT.parts.map(({ id }) => ({ kind: ESelectionKind.PART, partId: id }));

describe("distributeSelectionCommand", () => {
  it.each([
    [EDistribution.HORIZONTAL, 23],
    [EDistribution.VERTICAL, 18],
  ])("laisse le même intervalle entre les pièces : %s", (distribution, expected) => {
    const command = distributeSelectionCommand(DOCUMENT, [...SELECTION].reverse(), distribution);
    const next = applyCommand(DOCUMENT, command!).document;
    const boxes = next.parts.map(({ id }) => pathBounds(partWorldContour(next, id).outer));
    const starts = boxes.map((box) =>
      distribution === EDistribution.HORIZONTAL ? box.minX : box.minY,
    );
    expect(starts[1]).toBeCloseTo(expected, 9);
    expect([starts[0], starts[2]]).toEqual([0, distribution === "horizontal" ? 40 : 30]);
  });

  it("répartit aussi des ancres", () => {
    const anchors = ["a0", "a1", "a2"].map((anchorId) => ({
      kind: ESelectionKind.ANCHOR,
      partId: "a",
      anchorId,
    }));
    const command = distributeSelectionCommand(DOCUMENT, anchors, EDistribution.VERTICAL);
    const next = applyCommand(DOCUMENT, command!).document;
    const heights = next.parts[0]?.contour.outer.anchors.map(({ position }) => position.y);
    expect(heights).toEqual([0, 5, 10, 10]);
  });

  it("demande au moins trois éléments, et rien ne bouge s'ils sont déjà répartis", () => {
    const two = SELECTION.slice(0, 2);
    expect(distributeSelectionCommand(DOCUMENT, two, EDistribution.VERTICAL)).toBeUndefined();
    const command = distributeSelectionCommand(DOCUMENT, SELECTION, EDistribution.VERTICAL);
    const next = applyCommand(DOCUMENT, command!).document;
    expect(distributeSelectionCommand(next, SELECTION, EDistribution.VERTICAL)).toBeUndefined();
  });
});
