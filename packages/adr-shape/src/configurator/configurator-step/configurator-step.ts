import type { IShapeDocument } from "../../document";
import type { SelectionItem } from "../../selection";

/**
 * Problème bloquant d'une étape de configurateur, affiché à l'utilisateur.
 *
 * @example
 * ```ts
 * const issue: IConfiguratorIssue = {
 *   message: "La plaque doit mesurer au moins 50 mm de large.",
 *   target: { kind: ESelectionKind.PART, partId: "plaque" },
 * };
 * ```
 * @since 0.1.0
 */
export interface IConfiguratorIssue {
  /** Message, rédigé pour l'utilisateur final. */
  readonly message: string;
  /** Élément en cause, sélectionné quand l'utilisateur clique sur le problème. */
  readonly target?: SelectionItem;
}

/**
 * Étape d'un configurateur : déclarative, elle dit quelle partie du document elle édite,
 * quand elle est valide et quand elle s'affiche. Le moteur ({@link configuratorStatus},
 * {@link nextStep}…) en déduit le statut et la navigation.
 *
 * @example
 * ```ts
 * const shape: IConfiguratorStep = {
 *   id: "forme",
 *   title: "Forme",
 *   partIds: ["plaque"],
 *   validate: (document) =>
 *     measureDimension(document, findDimension(document, "largeur")) < 50
 *       ? [{ message: "Largeur minimale : 50 mm." }]
 *       : [],
 * };
 * ```
 * @since 0.1.0
 */
export interface IConfiguratorStep {
  /** Identifiant, unique dans le configurateur. */
  readonly id: string;
  /** Titre affiché. */
  readonly title: string;
  /** Texte d'aide affiché sous le titre. */
  readonly description?: string;
  /**
   * Pièces éditées à cette étape : seules leurs modifications (et celles de leurs cotes)
   * changent le statut de l'étape. Par défaut : tout le document.
   */
  readonly partIds?: readonly string[];
  /**
   * Valeur suivie pour le statut « modifié », à la place des pièces de `partIds` : par exemple
   * une métadonnée du document qui porte une option choisie à cette étape.
   */
  readonly select?: (document: IShapeDocument) => unknown;
  /** Problèmes bloquants de l'étape ; une liste vide (ou l'absence de fonction) la rend valide. */
  readonly validate?: (document: IShapeDocument) => readonly IConfiguratorIssue[];
  /** Condition d'affichage (option choisie à une étape précédente…). Par défaut : affichée. */
  readonly isVisible?: (document: IShapeDocument) => boolean;
}
