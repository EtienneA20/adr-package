import { memo, type ReactNode } from "react";

import type { IPartRenderProps } from "../canvas-renderers";

/**
 * Propriétés de {@link PartNode}.
 *
 * @internal
 */
export interface IPartNodeProps extends IPartRenderProps {
  /** Rendu de la pièce. */
  readonly render: (props: IPartRenderProps) => ReactNode;
}

/**
 * Vrai si deux rendus de pièce sont identiques : grâce au partage structurel des documents, une
 * pièce inchangée garde son objet, et son placement se compare par valeurs (les matrices sont
 * recalculées à chaque changement du document).
 *
 * @param a - Propriétés précédentes.
 * @param b - Nouvelles propriétés.
 * @returns Vrai si le rendu peut être gardé.
 */
function samePart(a: IPartNodeProps, b: IPartNodeProps): boolean {
  const keys = ["a", "b", "c", "d", "e", "f"] as const;
  return (
    a.part === b.part &&
    a.selected === b.selected &&
    a.hovered === b.hovered &&
    a.theme === b.theme &&
    a.fill === b.fill &&
    a.render === b.render &&
    keys.every((key) => a.matrix[key] === b.matrix[key])
  );
}

/**
 * Rendu d'une pièce par sa fonction de rendu.
 *
 * @param props - Pièce, état et fonction de rendu.
 * @returns Les nœuds de la pièce.
 */
function PartView(props: IPartNodeProps): ReactNode {
  const { render, ...renderProps } = props;
  return render(renderProps);
}

/**
 * Pièce mémoïsée : pendant un glisser, seule la pièce modifiée se redessine (budget de
 * 60 images/s sur des centaines d'ancres).
 *
 * @internal
 */
export const PartNode = memo(PartView, samePart);
