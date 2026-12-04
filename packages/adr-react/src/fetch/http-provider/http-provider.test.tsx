import { renderHook } from "@testing-library/react";
import axios from "axios";
import { describe, expect, it } from "vitest";

import { useHttpClient } from "../use-http-client";
import { HttpProvider } from "./http-provider";

describe("HttpProvider", () => {
  it("fournit l'instance Axios aux hooks", () => {
    const api = axios.create({ baseURL: "/api" });
    const { result } = renderHook(() => useHttpClient(), {
      wrapper: ({ children }) => <HttpProvider client={api}>{children}</HttpProvider>,
    });
    expect(result.current).toBe(api);
  });

  it("laisse le provider le plus proche l'emporter", () => {
    const outer = axios.create({ baseURL: "/api" });
    const inner = axios.create({ baseURL: "/autre-api" });
    const { result } = renderHook(() => useHttpClient(), {
      wrapper: ({ children }) => (
        <HttpProvider client={outer}>
          <HttpProvider client={inner}>{children}</HttpProvider>
        </HttpProvider>
      ),
    });
    expect(result.current).toBe(inner);
  });
});
