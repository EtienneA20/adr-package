import { type RefObject, useEffect, useMemo, useState } from "react";

/**
 * Taille d'une zone d'affichage (pixels).
 *
 * @internal
 */
export interface IElementSize {
  /** Largeur. */
  readonly width: number;
  /** Hauteur. */
  readonly height: number;
}

/**
 * Taille d'un élément : celle imposée, sinon celle mesurée et suivie par `ResizeObserver`
 * (zéro tant qu'elle n'est pas connue, ou si `ResizeObserver` n'existe pas, comme au rendu
 * serveur).
 *
 * @param ref - Élément mesuré.
 * @param width - Largeur imposée (pixels).
 * @param height - Hauteur imposée (pixels).
 * @returns La taille (même objet tant qu'elle ne change pas).
 * @internal
 */
export function useElementSize(
  ref: RefObject<HTMLElement | null>,
  width?: number,
  height?: number,
): IElementSize {
  const [measured, setMeasured] = useState<IElementSize>({ width: 0, height: 0 });
  const fixed = width !== undefined && height !== undefined;
  useEffect(() => {
    const element = ref.current;
    if (fixed || !element || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width: w, height: h } = entry.contentRect;
      setMeasured((current) =>
        current.width === w && current.height === h ? current : { width: w, height: h },
      );
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [ref, fixed]);
  const w = width ?? measured.width;
  const h = height ?? measured.height;
  // Même objet tant que la taille ne change pas : les calques mémoïsent sur lui.
  return useMemo(() => ({ width: w, height: h }), [w, h]);
}
