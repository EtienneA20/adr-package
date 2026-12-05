import { describe, expect, it } from "vitest";

import { getContentDispositionFileName } from "./get-content-disposition-file-name";

describe("getContentDispositionFileName", () => {
  it.each([
    [
      `attachment; filename="livres.csv"; filename*=UTF-8''livres%20%C3%A9t%C3%A9.csv`,
      "livres été.csv",
    ],
    [`attachment; filename*=utf-8'fr'pr%C3%AAts.xlsx`, "prêts.xlsx"],
    [`attachment; filename="rapport \\"final\\".pdf"`, 'rapport "final".pdf'],
    ["attachment; filename=export.ndjson", "export.ndjson"],
    [`attachment; FILENAME="Majuscules.CSV"`, "Majuscules.CSV"],
    [`attachment; filename="../../etc/passwd"`, "passwd"],
    [`attachment; filename*=ISO-8859-1''caf%E9.txt; filename="cafe.txt"`, "cafe.txt"],
    [`attachment; filename*=UTF-8''%E0%A4%A.txt; filename="repli.txt"`, "repli.txt"],
    [`attachment; filename*=pas-encode; filename="repli.txt"`, "repli.txt"],
  ])("%s", (header, expected) => {
    expect(getContentDispositionFileName(header)).toBe(expected);
  });

  it.each([null, undefined, "", "attachment", `attachment; filename=""`, `inline; filename="  "`])(
    "renvoie undefined sans nom (%j)",
    (header) => {
      expect(getContentDispositionFileName(header)).toBeUndefined();
    },
  );
});
