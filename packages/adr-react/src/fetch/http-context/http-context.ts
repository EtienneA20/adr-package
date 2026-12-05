import type { AxiosInstance } from "axios";
import { createContext } from "react";

/**
 * Instance Axios fournie par `HttpProvider`, lue par `useHttpClient`.
 *
 * @internal
 */
export const HttpContext = createContext<AxiosInstance | undefined>(undefined);
