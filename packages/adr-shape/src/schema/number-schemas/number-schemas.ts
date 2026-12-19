import { z } from "zod";

import { MAX_COORDINATE } from "../../units";

/**
 * Coordonnée ou décalage (mm), de `-MAX_COORDINATE` à `MAX_COORDINATE` : un document de
 * quelques octets aux coordonnées démesurées bloquerait sinon le maillage ou un export.
 *
 * @internal
 */
export const coordinateSchema = z.number().min(-MAX_COORDINATE).max(MAX_COORDINATE);

/**
 * Longueur strictement positive (mm), jusqu'à `MAX_COORDINATE`.
 *
 * @internal
 */
export const lengthSchema = z.number().positive().max(MAX_COORDINATE);
