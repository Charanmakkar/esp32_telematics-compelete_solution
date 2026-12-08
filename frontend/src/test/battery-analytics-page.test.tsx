import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import BatteryAnalyticsPage from "../pages/BatteryAnalyticsPage";
import { BmsTrendChart } from "../charts/BmsAnalyticsCharts";
import type { RecordedBmsHistory } from "../analytics/bmsData";

const session = vi.hoisted(() => ({ request: vi.fn(), deviceId: "gateway-a" }));
vi.mock("../services/api", () => ({ request: session.request }));
vi.mock("../hooks/useTelemetry", () => ({ useTelemetry: () => ({ deviceId: session.deviceId }) }));

const end = Date.parse("2026-12-01T08:00:00Z");
function history(soc?: number): RecordedBmsHistory {
  return {
    start_ms: end - 3_600_000, end_ms: end, bucket_ms: 60_000,
    profile: "hva", profiles: ["hva"], boot_id: "boot-a",
    points: soc === undefined ? [] : [{ time: end, observed: { soc: end }, soc }],
    cells: [], sampled_frames: soc === undefined ? 0 : 1, sources: {}, conflicts: 0,
  };
}

function select(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

beforeEach(() => {
  session.deviceId = "gateway-a";
  session.request.mockReset();
});

it("opens the stored demo without a request and changes the plotted time range and signal group", () => {
  render(<BatteryAnalyticsPage />);
  expect(screen.getByRole("button", { name: "Demo recording" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByText("Synthetic demo data")).toBeVisible();
  const socPlot = screen.getByRole("slider", { name: /Charge & health/ });
  const count24h = Number(socPlot.getAttribute("aria-valuemax"));
  select("1h");
  expect(Number(socPlot.getAttribute("aria-valuemax"))).toBeLessThan(count24h);
  select("7d");
  expect(Number(socPlot.getAttribute("aria-valuemax"))).toBeGreaterThan(count24h);
  select("Temperature");
  expect(screen.getByRole("slider", { name: /temperature range/i })).toBeVisible();
  expect(screen.getByRole("slider", { name: /Available power/ })).toBeVisible();
  select("Cells");
  const group = screen.getByRole("group", { name: /Cell voltage map/ });
  const [first, second] = within(group).getAllByRole("button");
  fireEvent.keyDown(first, { key: "ArrowRight" });
  expect(second).toHaveFocus();
  expect(second).toHaveAttribute("aria-pressed", "true");
  expect(session.request).not.toHaveBeenCalled();
});

it("reads only the selected device and window, showing a real zero and missing signals", async () => {
  session.request.mockResolvedValue(history(0));
  render(<BatteryAnalyticsPage />);
  select("1h");
  select("Recorded CAN");
  const plot = await screen.findByRole("slider", { name: /Charge & health/ });
  fireEvent.keyDown(plot, { key: "Home" });
  expect(plot.getAttribute("aria-valuetext")).toContain("Pack SOC 0 %");
  const url = new URL(session.request.mock.calls[0][0], "https://example.invalid");
  expect(url.pathname).toBe("/api/v1/can/bms-analytics");
  expect(url.searchParams.get("device_id")).toBe("gateway-a");
  expect(url.searchParams.get("window_ms")).toBe("3600000");
  expect(screen.queryByText("Synthetic demo data")).not.toBeInTheDocument();
  select("Temperature");
  expect(screen.queryByRole("slider", { name: /temperature range/i })).not.toBeInTheDocument();
  expect(screen.getAllByText(/No matching readings/).length).toBeGreaterThan(0);
});

it("aborts the previous device request and rejects a late result after switching devices", async () => {
  let finishOld!: (value: RecordedBmsHistory) => void;
  session.request.mockImplementationOnce(() => new Promise((resolve) => { finishOld = resolve; }))
    .mockResolvedValueOnce(history(81));
  const { rerender } = render(<BatteryAnalyticsPage />);
  select("Recorded CAN");
  const oldSignal = session.request.mock.calls[0][1].signal as AbortSignal;
  session.deviceId = "gateway-b";
  rerender(<BatteryAnalyticsPage />);
  expect(oldSignal.aborted).toBe(true);
  const plot = await screen.findByRole("slider", { name: /Charge & health/ });
  await act(async () => finishOld(history(12)));
  expect(session.request.mock.calls[1][0]).toContain("device_id=gateway-b");
  fireEvent.keyDown(plot, { key: "End" });
  expect(plot.getAttribute("aria-valuetext")).toContain("Pack SOC 81 %");
});

it("shows a failed request, retries it and keeps an empty recording distinct from the demo", async () => {
  session.request.mockRejectedValueOnce(new Error("Unable to read capture")).mockResolvedValueOnce(history());
  render(<BatteryAnalyticsPage />);
  select("Recorded CAN");
  expect(await screen.findByRole("alert")).toHaveTextContent("Unable to read capture");
  select("Try again");
  expect(await screen.findByRole("heading", { name: "No decoded battery readings" })).toBeVisible();
  expect(screen.queryByRole("slider")).not.toBeInTheDocument();
  select("Open demo recording");
  expect(screen.getByText("Synthetic demo data")).toBeVisible();
});

it("breaks invalid trace segments and inspects only the readings at the chosen timestamp", () => {
  const point = (offset: number, value: number | null) => ({ timestamp_ms: end + offset * 60_000, value });
  render(<BmsTrendChart unit="°C" label="Temperature sensors" series={[
    { label: "Sensor A", color: "teal", points: [point(0, 30), point(1, 31), point(2, null), point(3, 32), point(4, 33)] },
    { label: "Sensor B", color: "purple", points: [point(1, 40), point(1.5, 42)] },
  ]} />);
  const plot = screen.getByRole("slider", { name: /Temperature sensors/ });
  expect(plot.querySelectorAll("path[stroke]")).toHaveLength(3);
  fireEvent.keyDown(plot, { key: "Home" });
  expect(plot.getAttribute("aria-valuetext")).toContain("Sensor A 30 °C");
  fireEvent.keyDown(plot, { key: "ArrowRight" });
  expect(plot.getAttribute("aria-valuetext")).toContain("Sensor B 40 °C");
  fireEvent.keyDown(plot, { key: "ArrowRight" });
  expect(plot.getAttribute("aria-valuetext")).toContain("Sensor B 42 °C");
  expect(plot.getAttribute("aria-valuetext")).not.toContain("Sensor A");
  select("Sensor A");
  expect(plot.querySelectorAll("path[stroke]")).toHaveLength(1);
  expect(screen.getByRole("button", { name: "Sensor B" })).toBeDisabled();
});
