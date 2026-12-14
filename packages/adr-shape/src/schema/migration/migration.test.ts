import { describe, expect, it } from "vitest";

import { SCHEMA_VERSION } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { migrateDocument, type IMigration } from "./migration";

/** Migrations fictives : la version 1 actuelle est précédée des versions −1 et 0. */
const MIGRATIONS: readonly IMigration[] = [
  { from: 0, to: 1, migrate: ({ unit, ...rest }) => ({ ...rest, displayUnit: unit }) },
  { from: -1, to: 0, migrate: (document) => ({ ...document, unit: "mm" }) },
];

describe("migrateDocument", () => {
  it("renvoie tel quel un document à la version courante", () => {
    const document = { schemaVersion: SCHEMA_VERSION, parts: [] };
    expect(migrateDocument(document)).toBe(document);
  });

  it("enchaîne les migrations, une version à la fois, sans modifier l'entrée", () => {
    const input = Object.freeze({ schemaVersion: -1, parts: [] });
    expect(migrateDocument(input, MIGRATIONS)).toEqual({
      schemaVersion: 1,
      parts: [],
      displayUnit: "mm",
    });
    expect(input).toEqual({ schemaVersion: -1, parts: [] });
  });

  it.each([null, 3, "doc", [1]])("refuse une entrée qui n'est pas un objet : %j", (input) => {
    expect(() => migrateDocument(input)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_DOCUMENT }),
    );
  });

  it.each([
    ["absente", {}],
    ["non entière", { schemaVersion: 1.5 }],
    ["textuelle", { schemaVersion: "1" }],
    ["future", { schemaVersion: SCHEMA_VERSION + 1 }],
    ["sans migration", { schemaVersion: 0 }],
  ])("refuse une version %s (UNSUPPORTED_SCHEMA_VERSION)", (_label, input) => {
    expect(() => migrateDocument(input)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.UNSUPPORTED_SCHEMA_VERSION }),
    );
  });

  it("refuse une migration qui saute une version", () => {
    const skipping: IMigration = { from: -1, to: 1, migrate: (document) => document };
    expect(() => migrateDocument({ schemaVersion: -1 }, [skipping])).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.UNSUPPORTED_SCHEMA_VERSION }),
    );
  });
});
