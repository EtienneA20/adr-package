import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { findPart, freePlacement, type IShapeDocument } from "../../document";
import { EHandleSide } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { pointArbitrary, twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { EShapeCommandType } from "../command-type";
import type { ShapeCommand } from "../shape-command";
import { applyCommand, applyCommands } from "./apply-command";

/** Commande construite sur l'état courant (les identifiants d'ancres changent en route). */
type CommandFactory = (document: IShapeDocument, step: number) => ShapeCommand;

/** Ancre de l'extérieur de la pièce `a`, par rang (modulo leur nombre). */
const outerAnchor = (document: IShapeDocument, rank: number) => {
  const anchors = findPart(document, "a").contour.outer.anchors;
  return anchors[rank % anchors.length]!;
};

const factoryArbitrary: fc.Arbitrary<CommandFactory> = fc.oneof(
  fc.tuple(fc.nat(), pointArbitrary(50)).map(([rank, position]): CommandFactory => (document) => ({
    type: EShapeCommandType.MOVE_ANCHOR,
    partId: "a",
    anchorId: outerAnchor(document, rank).id,
    position,
  })),
  fc
    .tuple(fc.nat(), fc.boolean(), pointArbitrary(5))
    .map(([rank, out, handle]): CommandFactory => (document) => ({
      type: EShapeCommandType.SET_HANDLE,
      partId: "a",
      anchorId: outerAnchor(document, rank).id,
      side: out ? EHandleSide.OUT : EHandleSide.IN,
      handle,
    })),
  fc
    .tuple(fc.nat(), fc.double({ min: 0.05, max: 0.95, noNaN: true }))
    .map(([rank, t]): CommandFactory => (document, step) => ({
      type: EShapeCommandType.INSERT_ANCHOR,
      partId: "a",
      location: { anchorId: outerAnchor(document, rank).id, t },
      anchorId: `n${String(step)}`,
    })),
  fc.nat().map(
    (rank): CommandFactory =>
      (document) =>
        findPart(document, "a").contour.outer.anchors.length > 3
          ? {
              type: EShapeCommandType.REMOVE_ANCHOR,
              partId: "a",
              anchorId: outerAnchor(document, rank).id,
            }
          : { type: EShapeCommandType.RENAME_PART, partId: "a", name: "Réduit" },
  ),
  fc.string().map((name): CommandFactory => () => ({
    type: EShapeCommandType.RENAME_PART,
    partId: "b",
    name,
  })),
  pointArbitrary(50).map((position): CommandFactory => () => ({
    type: EShapeCommandType.SET_PLACEMENT,
    partId: "a",
    placement: freePlacement(position),
  })),
);

describe("applyCommand", () => {
  const document = twoPartDocument();

  it("n'altère pas le document d'origine", () => {
    const before = structuredClone(document);
    applyCommand(document, { type: EShapeCommandType.RENAME_PART, partId: "a", name: "Base" });
    expect(document).toEqual(before);
  });

  it("applique un lot dans l'ordre ; l'inverse est le lot des inverses, à rebours", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.BATCH,
      commands: [
        { type: EShapeCommandType.RENAME_PART, partId: "a", name: "Base" },
        { type: EShapeCommandType.RENAME_PART, partId: "a", name: "Socle 2" },
        { type: EShapeCommandType.MOVE_ANCHOR, partId: "b", anchorId: "p2", position: vec2(6, 6) },
      ],
    });
    expect(findPart(next, "a").name).toBe("Socle 2");
    expect(inverse).toEqual({
      type: EShapeCommandType.BATCH,
      commands: [
        {
          type: EShapeCommandType.SET_CONTOUR,
          partId: "b",
          contour: findPart(document, "b").contour,
        },
        { type: EShapeCommandType.RENAME_PART, partId: "a", name: "Base" },
        { type: EShapeCommandType.RENAME_PART, partId: "a", name: "Socle" },
      ],
    });
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("laisse le document inchangé pour un lot vide", () => {
    const result = applyCommand(document, { type: EShapeCommandType.BATCH, commands: [] });
    expect(result.document).toBe(document);
    expect(result.inverse).toEqual({ type: EShapeCommandType.BATCH, commands: [] });
  });

  it("propage l'erreur d'une commande d'un lot", () => {
    expect(() =>
      applyCommand(document, {
        type: EShapeCommandType.BATCH,
        commands: [
          { type: EShapeCommandType.RENAME_PART, partId: "a", name: "Base" },
          { type: EShapeCommandType.REMOVE_PART, partId: "z" },
        ],
      }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.PART_NOT_FOUND }));
  });

  it("rétablit exactement le document précédent par l'inverse (propriété)", async () => {
    await fc.assert(
      fc.property(fc.array(factoryArbitrary, { maxLength: 8 }), (factories) => {
        let current = document;
        const inverses: ShapeCommand[] = [];
        factories.forEach((factory, step) => {
          const { document: next, inverse } = applyCommand(current, factory(current, step));
          expect(applyCommand(next, inverse).document).toEqual(current);
          inverses.unshift(inverse);
          current = next;
        });
        expect(applyCommands(current, inverses)).toEqual(document);
      }),
      { numRuns: 60 },
    );
  });
});

describe("applyCommands", () => {
  const document = twoPartDocument();

  it("renvoie le document tel quel sans commande", () => {
    expect(applyCommands(document, [])).toBe(document);
  });

  it("rejoue un journal de façon déterministe (propriété)", async () => {
    await fc.assert(
      fc.property(fc.array(factoryArbitrary, { maxLength: 8 }), (factories) => {
        const journal: ShapeCommand[] = [];
        let current = document;
        factories.forEach((factory, step) => {
          const command = factory(current, step);
          journal.push(command);
          current = applyCommand(current, command).document;
        });
        expect(applyCommands(document, journal)).toEqual(current);
        expect(applyCommands(document, journal)).toEqual(applyCommands(document, journal));
      }),
      { numRuns: 60 },
    );
  });
});
