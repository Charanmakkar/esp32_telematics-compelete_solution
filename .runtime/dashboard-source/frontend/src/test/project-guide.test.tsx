import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import { ProjectGuidePage } from "../pages/ProjectGuidePage";

it("opens the operating guide, follows a local chapter and filters its reference index", () => {
  render(<MemoryRouter initialEntries={["/guide"]}><ProjectGuidePage /></MemoryRouter>);
  const article = screen.getByRole("article");
  expect(within(article).getByText("Update the BMS on instance 1")).toBeVisible();
  fireEvent.click(within(article).getByRole("link", { name: "wiring and termination" }));
  expect(article).toHaveAccessibleName("CAN capture and wiring");
  const nav = screen.getByRole("navigation", { name: "Project guide chapters" });
  const count = within(nav).getAllByRole("link").length;
  expect(count).toBeGreaterThan(20);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "transceiver" } });
  expect(within(nav).getAllByRole("link").length).toBeLessThan(count);
  expect(within(nav).getByRole("link", { name: "Dashboard and BMS updates" })).toBeVisible();
});

it("keeps the circuit drawing and OpenAPI schema accessible from the local installation", () => {
  render(<MemoryRouter initialEntries={["/guide?chapter=index"]}><ProjectGuidePage /></MemoryRouter>);
  const article = screen.getByRole("article");
  expect(within(article).getByRole("link", { name: "Circuit SVG" })).toHaveAttribute("href", "/guide-assets/navsphere-circuit.svg");
  expect(within(article).getByRole("link", { name: "OpenAPI" })).toHaveAttribute("href", "/openapi.json");
});
