import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { TruncatedText } from "./truncated-text";

describe("TruncatedText", () => {
  it("garde le texte complet lisible et l'affiche en info-bulle au focus", async () => {
    const user = userEvent.setup();
    const text = "Les Misérables, roman de Victor Hugo paru en 1862";
    render(<TruncatedText text={text} lines={2} />);
    const span = screen.getByText(text);
    expect(span).toHaveStyle({ WebkitLineClamp: "2" });
    await user.tab();
    expect(span).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent(text);
  });
});
