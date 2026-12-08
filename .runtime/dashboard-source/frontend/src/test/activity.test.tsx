import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { MemoryRouter, Link } from "react-router-dom";
import { beforeEach, expect, it, vi } from "vitest";
import { ActivityRecorder } from "../components/ActivityRecorder";
import { ActivityPage } from "../pages/ActivityPage";

const mocks = vi.hoisted(() => ({ request: vi.fn(), role: "admin" }));
vi.mock("../services/api", () => ({ request: mocks.request }));
vi.mock("../hooks/useAuth", () => ({ useAuth: () => ({ user: { role: mocks.role, username: "operator" } }) }));
vi.mock("../hooks/useTelemetry", () => ({ useTelemetry: () => ({ deviceId: "ESP32_001" }) }));

const event = { id: "bms-1", created_at: "2026-12-02T10:20:00+00:00", actor: "operator",
  action: "bms_job", label: "Flash BMS application", category: "BMS", status: "failed",
  details: { device_id: "ESP32_001", instance: 1, filename: "app.hex" } };

beforeEach(() => {
  mocks.role = "admin";
  mocks.request.mockReset().mockImplementation(async (path: string) => {
    if (path.endsWith("/interactions")) return { recorded: true };
    const params = new URL(path, "http://localhost").searchParams;
    return params.has("cursor") || params.get("actor") === "absent"
      ? { events: [], next_cursor: null } : { events: [event], next_cursor: "next" };
  });
});

it("shows the actor, outcome and details and scopes navigation to the active filters", async () => {
  render(<ActivityPage />);
  expect(await screen.findByText("Flash BMS application")).toBeInTheDocument();
  expect(screen.getByText("Failed")).toBeInTheDocument();
  expect(screen.getByText("operator")).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText("Show details for Flash BMS application"));
  expect(screen.getByText("ESP32_001")).toBeVisible();
  fireEvent.change(screen.getByLabelText("Category"), { target: { value: "BMS" } });
  await screen.findByText("Flash BMS application");
  fireEvent.click(screen.getByRole("button", { name: "Older" }));
  expect(await screen.findByText("No activity matches this view.")).toBeInTheDocument();
  expect(mocks.request.mock.calls.some(([path]) => path.includes("category=BMS&cursor=next"))).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Newer" }));
  await screen.findByText("Flash BMS application");
  fireEvent.change(screen.getByLabelText("Username"), { target: { value: "absent" } });
  fireEvent.click(screen.getByRole("button", { name: "Apply" }));
  expect(await screen.findByText("No activity matches this view.")).toBeInTheDocument();
  expect(mocks.request.mock.calls.some(([path]) => path.includes("actor=absent&category=BMS"))).toBe(true);
});

it("offers a retry on API errors and keeps viewer filters private", async () => {
  mocks.role = "viewer";
  mocks.request.mockRejectedValueOnce(new Error("Database unavailable"));
  render(<ActivityPage />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Database unavailable");
  expect(screen.queryByLabelText("Username")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByText("Flash BMS application")).toBeInTheDocument();
});

it("records deliberate navigation once and excludes query strings", async () => {
  render(<StrictMode><MemoryRouter initialEntries={["/ota-bms?token=hidden"]}>
    <ActivityRecorder /><Link to="/guide">Guide</Link>
  </MemoryRouter></StrictMode>);
  fireEvent.click(screen.getByText("Guide"));
  await waitFor(() => expect(mocks.request).toHaveBeenCalledTimes(2));
  const reports = mocks.request.mock.calls.map(([, options]) => JSON.parse(options.body));
  expect(reports.map((r) => r.page)).toEqual(["/ota-bms", "/guide"]);
  expect(reports[0]).toEqual({ action: "page_view", device_id: "ESP32_001", page: "/ota-bms" });
});
