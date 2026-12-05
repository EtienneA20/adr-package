import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StatusChip } from "./status-chip";

const STATUSES = {
  available: { label: "Disponible", color: "success" },
  loaned: { label: "Emprunté" },
} as const;

describe("StatusChip", () => {
  it("affiche le libellé de l'état", () => {
    render(<StatusChip status="available" statuses={STATUSES} variant="filled" size="medium" />);
    expect(screen.getByText("Disponible")).toBeInTheDocument();
  });

  it("affiche un état inconnu tel quel, et « — » sans état", () => {
    const { rerender } = render(<StatusChip<string> status="lost" statuses={STATUSES} />);
    expect(screen.getByText("lost")).toBeInTheDocument();
    rerender(<StatusChip status={null} statuses={STATUSES} />);
    expect(screen.getByText("—")).toBeInTheDocument();
    rerender(<StatusChip status="loaned" statuses={STATUSES} />);
    expect(screen.getByText("Emprunté")).toBeInTheDocument();
  });
});
