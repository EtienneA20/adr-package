import { createContext } from "react";

import type { ISnackbarApi } from "../use-snackbar";

/**
 * Commandes de la snackbar, fournies par `HttpSnackbarProvider`.
 *
 * @internal
 */
export const SnackbarContext = createContext<ISnackbarApi | undefined>(undefined);
