import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { twoPartDocument } from "../../test-utils";
import { createShapeEditorStore } from "../shape-editor-store";
import { useShapeEditor } from "../use-shape-editor";
import { ShapeEditorProvider } from "./shape-editor-provider";

/**
 * Affiche le nombre de pièces du document de l'éditeur.
 *
 * @returns Le paragraphe.
 */
function PartCount() {
  const count = useShapeEditor((state) => state.editor.document.parts.length);
  return <p>{`${String(count)} pièces`}</p>;
}

describe("ShapeEditorProvider", () => {
  it("fournit le store passé par l'application", () => {
    const store = createShapeEditorStore(twoPartDocument());
    render(
      <ShapeEditorProvider store={store}>
        <PartCount />
      </ShapeEditorProvider>,
    );
    expect(screen.getByText("2 pièces")).toBeInTheDocument();
  });

  it("crée un store à partir d'un document, ou d'un document vide", () => {
    const { unmount } = render(
      <ShapeEditorProvider document={twoPartDocument()} options={{ historyLimit: 3 }}>
        <PartCount />
      </ShapeEditorProvider>,
    );
    expect(screen.getByText("2 pièces")).toBeInTheDocument();
    unmount();
    render(
      <ShapeEditorProvider>
        <PartCount />
      </ShapeEditorProvider>,
    );
    expect(screen.getByText("0 pièces")).toBeInTheDocument();
  });
});
