import { act, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { LiveGatewayStatusStrip } from "../components/GatewayStatusStrip";

const { request } = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("../services/api", () => ({ request }));
afterEach(() => { request.mockReset(); vi.useRealTimers(); });

const report = {
  device_id: "unit-A", fresh: true, age_seconds: 1,
  chip: { wifi_rssi_dbm: -72, wifi_channel: 11, ip_address: "10.0.0.3", version: "1.2.3", uptime_ms: 4000 },
};

it("expires the displayed heartbeat when the next request stalls", async () => {
  vi.useFakeTimers();
  request.mockResolvedValueOnce(report).mockImplementation(() => new Promise(() => {}));
  render(<LiveGatewayStatusStrip deviceId="unit-A" />);
  await act(async () => { await vi.advanceTimersByTimeAsync(0); });
  expect(screen.getByText("Live from ESP32")).toBeInTheDocument();
  expect(screen.getByText("11")).toBeInTheDocument();
  await act(async () => { await vi.advanceTimersByTimeAsync(5001); });
  expect(screen.getByText("Last known readings")).toBeInTheDocument();
  expect(screen.getByText("-72 dBm")).toBeInTheDocument();
  expect(screen.queryByText("Live from ESP32")).not.toBeInTheDocument();
});

it("clears the previous gateway's readings immediately when the selection changes", async () => {
  request.mockResolvedValueOnce(report).mockResolvedValueOnce({ device_id: "unit-B", fresh: false, age_seconds: null, chip: null });
  const view = render(<LiveGatewayStatusStrip deviceId="unit-A" />);
  await screen.findByText("-72 dBm");
  view.rerender(<LiveGatewayStatusStrip deviceId="unit-B" />);
  expect(screen.queryByText("-72 dBm")).not.toBeInTheDocument();
  expect(screen.getByText("unit-B")).toBeInTheDocument();
  expect(await screen.findByText("Awaiting ESP32")).toBeInTheDocument();
  expect(request).toHaveBeenCalledWith("/api/v1/ota?device_id=unit-B", expect.anything());
});
