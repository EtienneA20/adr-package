import { act, render } from "@testing-library/react";
import Konva from "konva";
import { Layer, Stage } from "react-konva";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createReferenceImage } from "../../reference";
import { vec2 } from "../../vector";
import { DEFAULT_CANVAS_THEME } from "../canvas-theme";
import { ReferenceNode } from "./reference-node";

/** Images de test créées, à charger à la demande. */
const images: { onload: (() => void) | null; src: string }[] = [];

/** `Image` de test : se charge quand le test le décide. */
class FakeImage {
  /** Rappel de chargement. */
  onload: (() => void) | null = null;
  /** Source. */
  src = "";

  /** Enregistre l'image. */
  constructor() {
    images.push(this);
  }
}

const reference = createReferenceImage(
  "photo.jpg",
  { width: 400, height: 300 },
  {
    id: "photo",
    position: vec2(10, 20),
    scale: 0.1,
  },
);

describe("ReferenceNode", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    images.length = 0;
  });

  it("place le calque comme referenceMatrix et affiche l'image une fois chargée", () => {
    vi.stubGlobal("Image", FakeImage);
    const { unmount } = render(
      <Stage width={10} height={10}>
        <Layer>
          <ReferenceNode reference={reference} theme={DEFAULT_CANVAS_THEME} />
        </Layer>
      </Stage>,
    );
    const stage = Konva.stages.at(-1);
    const group = stage?.findOne(".reference");
    expect(group?.attrs).toMatchObject({ x: 10, y: 20, scaleX: 0.1, scaleY: -0.1, offsetY: 300 });
    expect(stage?.find("Image")).toHaveLength(0);
    expect(images[0]?.src).toBe("photo.jpg");
    act(() => {
      images[0]?.onload?.();
    });
    expect(stage?.find("Image")).toHaveLength(1);
    unmount();
  });

  it("ignore un chargement terminé après le démontage", () => {
    vi.stubGlobal("Image", FakeImage);
    const { unmount } = render(
      <Stage width={10} height={10}>
        <Layer>
          <ReferenceNode reference={reference} theme={DEFAULT_CANVAS_THEME} />
        </Layer>
      </Stage>,
    );
    unmount();
    expect(() => {
      images[0]?.onload?.();
    }).not.toThrow();
  });
});
