import { DateCalendar } from "@mui/x-date-pickers";
import { render, screen } from "@testing-library/react";
import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { DateLocalizationProvider } from "./date-localization-provider";

describe("DateLocalizationProvider", () => {
  it("affiche les composants de date en français, semaine commençant le lundi", () => {
    render(
      <DateLocalizationProvider>
        <DateCalendar defaultValue={dayjs("2026-02-10")} />
      </DateLocalizationProvider>,
    );
    expect(screen.getByText("février 2026")).toBeInTheDocument();
    const headers = screen
      .getAllByRole("columnheader")
      .map((header) => header.getAttribute("aria-label"));
    expect(headers[0]).toBe("lundi");
  });
});
