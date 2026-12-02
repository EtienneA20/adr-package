import { createSvgIcon } from "@mui/material/utils";

// Icônes en trait issues de Material Icons (licence Apache 2.0), embarquées pour éviter
// `@mui/icons-material` (19 Mo) : seules quelques-unes servent aux composants du package.

/**
 * Icône « copier ».
 *
 * @internal
 */
export const CopyIcon = createSvgIcon(
  <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2m0 16H8V7h11z" />,
  "Copy",
);

/**
 * Icône « validé ».
 *
 * @internal
 */
export const CheckIcon = createSvgIcon(
  <path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />,
  "Check",
);
