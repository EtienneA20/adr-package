import { useEffect, useRef } from "react";

import { useViewport } from "../../react";
import type { IElementSize } from "../use-element-size";

/**
 * Ajuste la vue au document une fois, dès que la taille du canevas est connue.
 *
 * @param size - Taille du canevas.
 * @param enabled - Faux pour garder la vue du store.
 * @param margin - Marge souhaitée (pixels), réduite pour un petit canevas.
 * @internal
 */
export function useFitOnMount(size: IElementSize, enabled: boolean, margin: number): void {
  const { fitToDocument } = useViewport();
  const fitted = useRef(false);
  useEffect(() => {
    const smallest = Math.min(size.width, size.height);
    if (!enabled || fitted.current || !(smallest > 0)) return;
    fitted.current = true;
    fitToDocument(size, Math.min(margin, smallest / 4));
  }, [enabled, fitToDocument, margin, size]);
}
