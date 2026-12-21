import { act, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderInEditor } from "../../mui-test-utils";
import { SHAPE_UI_LOCALE_EN } from "../../mui-theme";
import { EShortcutAction } from "../../react";
import { ShortcutHelp } from "./shortcut-help";

describe("ShortcutHelp", () => {
  it("ouvre l'aide, groupée par thème, et la referme", async () => {
    const { store, user } = renderInEditor(<ShortcutHelp />);
    await user.click(screen.getByRole("button", { name: "Aide et raccourcis" }));
    const dialog = await screen.findByRole("dialog", { name: "Raccourcis et gestes" });
    for (const name of ["Outils", "Édition", "Vue et gestes"])
      expect(within(dialog).getByRole("heading", { level: 3, name })).toBeInTheDocument();
    const row = within(dialog).getByText("Dupliquer").parentElement;
    expect(row).toHaveTextContent("Ctrl+D");
    expect(within(dialog).getByText("Rectangle").parentElement).toHaveTextContent("R");
    expect(within(dialog).queryByText("Calibrer un calque")).not.toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Fermer" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(store.getState().helpOpen).toBe(false);
  });

  it("s'ouvre depuis le store, avec les liaisons et la langue de l'application", async () => {
    const { store } = renderInEditor(
      <ShortcutHelp bindings={{ [EShortcutAction.TOOL_CALIBRATE]: ["k"] }} />,
      { locale: SHAPE_UI_LOCALE_EN },
    );
    act(() => {
      store.setHelpOpen(true);
    });
    const dialog = await screen.findByRole("dialog", { name: "Shortcuts and gestures" });
    const calibrate = SHAPE_UI_LOCALE_EN.editor.tools.calibrate;
    expect(within(dialog).getByText(calibrate).parentElement).toHaveTextContent("K");
  });
});
