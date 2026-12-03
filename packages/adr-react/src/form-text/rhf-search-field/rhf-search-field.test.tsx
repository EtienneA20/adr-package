import { act, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RHFSearchField } from "./rhf-search-field";
import { renderInForm } from "../../test-utils";

describe("RHFSearchField", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("appelle onSearch une fois la frappe terminée", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const onSearch = vi.fn();
    const { user } = renderInForm(
      <RHFSearchField name="q" label="Rechercher" onSearch={onSearch} />,
      {
        defaultValues: { q: "" },
      },
    );
    const input = screen.getByRole("searchbox", { name: "Rechercher" });
    await user.type(input, "dune");
    expect(onSearch).not.toHaveBeenCalledWith("dune");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });
    expect(onSearch).toHaveBeenLastCalledWith("dune");
  });

  it("vide le champ avec le bouton d'effacement", async () => {
    const onSearch = vi.fn();
    const { user, form } = renderInForm(
      <RHFSearchField
        name="q"
        label="Rechercher"
        onSearch={onSearch}
        debounceMs={0}
        clearLabel="Vider"
      />,
      { defaultValues: { q: "germinal" } },
    );
    expect(onSearch).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Vider" }));
    expect(form().getValues("q")).toBe("");
    expect(screen.queryByRole("button", { name: "Vider" })).not.toBeInTheDocument();
  });
});
