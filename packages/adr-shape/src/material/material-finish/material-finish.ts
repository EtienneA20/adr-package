/**
 * Finition d'un matériau : elle règle la rugosité et le vernis du rendu (voir
 * `resolveMaterial`). Mat : surface diffuse, sans vernis ; satiné : vernis léger ; brillant :
 * vernis net, reflets francs (bois vernis, laque, métal poli).
 *
 * @example
 * ```ts
 * const lacquer = createMaterial({ id: "laque", color: "#202020", finish: EMaterialFinish.GLOSS });
 * ```
 * @since 0.1.0
 */
export const EMaterialFinish = {
  /** Mat : rugosité d'au moins 0,7, sans vernis. */
  MATTE: "matte",
  /** Satiné : vernis d'intensité 0,6, de rugosité 0,35. */
  SATIN: "satin",
  /** Brillant : vernis plein, de rugosité 0,05. */
  GLOSS: "gloss",
} as const;

/** Valeur possible de {@link EMaterialFinish}. */
export type EMaterialFinish = (typeof EMaterialFinish)[keyof typeof EMaterialFinish];
