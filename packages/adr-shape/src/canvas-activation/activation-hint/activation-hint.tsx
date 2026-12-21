import type { ReactElement } from "react";

/**
 * Propriétés de {@link ActivationHint}.
 *
 * @internal
 */
export interface IActivationHintProps {
  /** Texte, ou `undefined` pour ne rien afficher. */
  readonly text: string | undefined;
  /** Couleur du texte (défaut : couleur système du texte). */
  readonly color?: string;
  /** Fond (défaut : couleur système du fond). */
  readonly background?: string;
}

/**
 * Courte indication en bas d'un canevas inactif (« Cliquez pour zoomer »). Elle ne concerne que
 * la souris et le doigt : elle est masquée aux lecteurs d'écran, et laisse passer les gestes.
 *
 * @param props - Texte et couleurs.
 * @returns L'indication, ou rien.
 * @internal
 */
export function ActivationHint(props: IActivationHintProps): ReactElement | null {
  const { text, color = "CanvasText", background = "Canvas" } = props;
  if (text === undefined) return null;
  return (
    <div
      aria-hidden="true"
      data-canvas-hint=""
      style={{
        position: "absolute",
        left: "50%",
        bottom: 12,
        transform: "translateX(-50%)",
        padding: "6px 12px",
        width: "max-content",
        maxWidth: "calc(100% - 24px)",
        boxSizing: "border-box",
        textAlign: "center",
        borderRadius: 6,
        border: "1px solid currentColor",
        font: "500 13px system-ui, sans-serif",
        pointerEvents: "none",
        color,
        background,
      }}
    >
      {text}
    </div>
  );
}
