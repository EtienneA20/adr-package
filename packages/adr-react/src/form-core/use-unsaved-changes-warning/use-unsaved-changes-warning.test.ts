import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useUnsavedChangesWarning } from "./use-unsaved-changes-warning";

/**
 * Déclenche un `beforeunload` annulable.
 *
 * @returns `true` si l'évènement a été annulé (confirmation demandée).
 */
function leavePage(): boolean {
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}

describe("useUnsavedChangesWarning", () => {
  it("demande confirmation tant qu'il est actif", () => {
    const { rerender, unmount } = renderHook(
      ({ enabled }) => {
        useUnsavedChangesWarning(enabled);
      },
      {
        initialProps: { enabled: true },
      },
    );
    expect(leavePage()).toBe(true);
    rerender({ enabled: false });
    expect(leavePage()).toBe(false);
    rerender({ enabled: true });
    unmount();
    expect(leavePage()).toBe(false);
  });
});
