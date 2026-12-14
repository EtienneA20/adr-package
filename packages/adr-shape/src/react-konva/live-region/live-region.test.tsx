import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LiveRegion } from "./live-region";

describe("LiveRegion", () => {
  it("expose le message dans une région d'état polie", () => {
    render(<LiveRegion message="Outil : Cote" />);
    const region = screen.getByRole("status");
    expect(region).toHaveTextContent("Outil : Cote");
    expect(region).toHaveAttribute("aria-live", "polite");
  });
});
