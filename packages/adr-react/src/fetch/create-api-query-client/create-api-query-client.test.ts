import { describe, expect, it } from "vitest";

import { shouldRetryApiError } from "../should-retry-api-error";
import { createApiQueryClient } from "./create-api-query-client";

describe("createApiQueryClient", () => {
  it("utilise shouldRetryApiError pour les requêtes", () => {
    const client = createApiQueryClient();
    expect(client.getDefaultOptions().queries?.retry).toBe(shouldRetryApiError);
    expect(client.getDefaultOptions().mutations?.retry).toBeUndefined();
  });

  it("conserve les options fournies, prioritaires sur la politique par défaut", () => {
    const client = createApiQueryClient({
      defaultOptions: { queries: { staleTime: 30_000, retry: false }, mutations: { retry: 1 } },
    });
    expect(client.getDefaultOptions().queries).toMatchObject({ staleTime: 30_000, retry: false });
    expect(client.getDefaultOptions().mutations?.retry).toBe(1);
  });
});
