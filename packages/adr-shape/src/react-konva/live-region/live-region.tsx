import type { CSSProperties, ReactElement } from "react";

/** Masque visuellement le texte tout en le laissant aux lecteurs d'écran. */
const VISUALLY_HIDDEN: CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
  border: 0,
};

/**
 * Propriétés de {@link LiveRegion}.
 *
 * @internal
 */
export interface ILiveRegionProps {
  /** Message à annoncer. */
  readonly message: string;
}

/**
 * Région `aria-live` invisible : les lecteurs d'écran annoncent chaque changement d'outil,
 * déplacement au clavier, cote modifiée ou refus.
 *
 * @param props - Message.
 * @returns La région.
 * @internal
 */
export function LiveRegion({ message }: ILiveRegionProps): ReactElement {
  return (
    <div role="status" aria-live="polite" aria-atomic="true" style={VISUALLY_HIDDEN}>
      {message}
    </div>
  );
}
