import { useCallback } from "react";

import { EShapeCommandType } from "../../command";
import type { IReferenceImage, IShapeDocument } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { calibrateReference } from "../../reference";
import type { IVec2 } from "../../vector";
import type { ICalibrationRequest } from "../editor-preview";
import { useShapeEditor } from "../use-shape-editor";
import { useShapeEditorStore } from "../use-shape-editor-store";

/**
 * Résultat de {@link useReferenceImages}.
 *
 * @example
 * ```tsx
 * const { references, add }: IUseReferenceImagesResult = useReferenceImages();
 * ```
 * @since 0.1.0
 */
export interface IUseReferenceImagesResult {
  /** Calques de référence, du dessous vers le dessus. */
  readonly references: readonly IReferenceImage[];
  /** Calibration en attente de sa distance (outil `CALIBRATE`). */
  readonly calibration?: ICalibrationRequest;
  /** Ajoute un calque, ou remplace celui qui porte le même identifiant. */
  readonly add: (reference: IReferenceImage) => void;
  /** Modifie des réglages d'un calque (opacité, visibilité, verrou, position…). */
  readonly update: (referenceId: string, changes: Partial<Omit<IReferenceImage, "id">>) => void;
  /** Retire un calque. */
  readonly remove: (referenceId: string) => void;
  /** Calibre un calque (voir `calibrateReference`) et ferme la calibration en attente. */
  readonly calibrate: (referenceId: string, a: IVec2, b: IVec2, distance: number) => void;
  /** Abandonne la calibration en attente. */
  readonly cancelCalibration: () => void;
}

/**
 * Calque de référence d'un document, par identifiant.
 *
 * @param document - Document.
 * @param referenceId - Identifiant du calque.
 * @returns Le calque.
 * @throws {@link ShapeError} `REFERENCE_NOT_FOUND` si aucun calque ne porte cet identifiant.
 */
function findReference(document: IShapeDocument, referenceId: string): IReferenceImage {
  const reference = document.references.find(({ id }) => id === referenceId);
  if (!reference) {
    throw new ShapeError(
      EShapeErrorCode.REFERENCE_NOT_FOUND,
      `Aucun calque ne porte l'identifiant « ${referenceId} ».`,
      { referenceId },
    );
  }
  return reference;
}

/**
 * Calques d'images de référence du document (photo, croquis) : ajout, réglages, calibration.
 * Chaque action est une entrée d'historique.
 *
 * @returns Les calques et les actions. `update` et `calibrate` lèvent `REFERENCE_NOT_FOUND`
 * pour un calque absent, `calibrate` aussi les erreurs de `calibrateReference`.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const { calibration, calibrate } = useReferenceImages();
 * if (calibration) calibrate(calibration.referenceId, calibration.a, calibration.b, 300);
 * ```
 * @since 0.1.0
 */
export function useReferenceImages(): IUseReferenceImagesResult {
  const store = useShapeEditorStore();
  const references = useShapeEditor((state) => state.editor.document.references);
  const calibration = useShapeEditor((state) => state.calibration);
  const add = useCallback(
    (reference: IReferenceImage) => {
      store.execute({ type: EShapeCommandType.SET_REFERENCE, reference });
    },
    [store],
  );
  const update = useCallback(
    (referenceId: string, changes: Partial<Omit<IReferenceImage, "id">>) => {
      const reference = findReference(store.getState().editor.document, referenceId);
      store.execute({
        type: EShapeCommandType.SET_REFERENCE,
        reference: { ...reference, ...changes },
      });
    },
    [store],
  );
  const remove = useCallback(
    (referenceId: string) => {
      store.execute({ type: EShapeCommandType.REMOVE_REFERENCE, referenceId });
    },
    [store],
  );
  const calibrate = useCallback(
    (referenceId: string, a: IVec2, b: IVec2, distance: number) => {
      const reference = findReference(store.getState().editor.document, referenceId);
      const calibrated = calibrateReference(reference, a, b, distance);
      store.execute(
        { type: EShapeCommandType.SET_REFERENCE, reference: calibrated },
        { label: store.locale.actions.calibrate },
      );
      store.requestCalibration(undefined);
    },
    [store],
  );
  const cancelCalibration = useCallback(() => {
    store.requestCalibration(undefined);
  }, [store]);
  return {
    references,
    ...(calibration && { calibration }),
    add,
    update,
    remove,
    calibrate,
    cancelCalibration,
  };
}
