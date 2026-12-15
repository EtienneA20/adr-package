import { describe, expect, it } from "vitest";

import { createDocument } from "../../document";
import { twoPartDocument } from "../../test-utils";
import { editableParts } from "./editable-parts";

describe("editableParts", () => {
  it("liste les pièces non verrouillées du dessus vers le dessous, avec leur matrice", () => {
    const document = twoPartDocument();
    expect(editableParts(document).map(({ part }) => part.id)).toEqual(["b", "a"]);
    expect(editableParts(document)[1]?.matrix).toMatchObject({ e: 20, f: 0 });
    const locked = createDocument({
      ...document,
      parts: document.parts.map((part) => (part.id === "b" ? { ...part, locked: true } : part)),
    });
    expect(editableParts(locked).map(({ part }) => part.id)).toEqual(["a"]);
  });
});
