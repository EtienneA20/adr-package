import { useMemo, useState } from "react";

import type { IHit } from "../../selection";
import { createPointerController, type IPointerController } from "../pointer-controller";
import { useShapeEditorStore } from "../use-shape-editor-store";

/**
 * Options de {@link usePointerController}.
 *
 * @example
 * ```ts
 * const options: IUsePointerControllerOptions = { hitRadius: 12 };
 * ```
 * @since 0.1.0
 */
export interface IUsePointerControllerOptions {
  /** Rayon d'atteinte des ancres, poignées et segments (pixels, défaut 8). */
  readonly hitRadius?: number;
  /** Épaisseur des règles affichées (pixels, défaut 0) : un glisser en tire un repère. */
  readonly rulerSize?: number;
}

/**
 * Résultat de {@link usePointerController}.
 *
 * @example
 * ```tsx
 * const { down, move, up, cancel, hover }: IUsePointerControllerResult = usePointerController();
 * ```
 * @since 0.1.0
 */
export interface IUsePointerControllerResult extends IPointerController {
  /** Élément survolé (pour le surligner), ou `undefined`. */
  readonly hover: IHit | undefined;
}

/**
 * Contrôleur pointeur de l'outil actif pour un rendu React (`ShapeCanvas`, ou un rendu
 * maison) : transmet les Pointer Events convertis en `IPointerInput` et expose l'élément
 * survolé. Voir `createPointerController`.
 *
 * @param options - Rayon d'atteinte.
 * @returns Les gestionnaires d'événements et l'élément survolé.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const { down, move, up, cancel, hover } = usePointerController();
 * <svg onPointerDown={(event) => down(toInput(event))} onPointerCancel={cancel} />;
 * ```
 * @since 0.1.0
 */
export function usePointerController(
  options: IUsePointerControllerOptions = {},
): IUsePointerControllerResult {
  const store = useShapeEditorStore();
  const [hover, setHover] = useState<IHit>();
  const { hitRadius, rulerSize } = options;
  const controller = useMemo(
    () => createPointerController(store, { hitRadius, rulerSize, onHover: setHover }),
    [store, hitRadius, rulerSize],
  );
  return useMemo(() => ({ ...controller, hover }), [controller, hover]);
}
