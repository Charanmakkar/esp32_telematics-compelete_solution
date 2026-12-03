import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { CanTransmit } from "../components/CanTransmit";
const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("../services/api", () => ({ request: mocks.request }));
const off = { supported: true, fresh: true, clock_ready: true, mode: "listen_only", profiles: [
  { can_id: 0x014, data: "006000", dlc: 3, period_ms: 100 },
  { can_id: 0x548, data: "0000000000000008", dlc: 8, period_ms: 10 },
], state: { enabled: false, reason: "off", sent_014: 0, sent_548: 0, failures: 0, skipped: 0 } };
beforeEach(() => { mocks.request.mockReset(); mocks.request.mockResolvedValue(off); });
afterEach(() => { vi.useRealTimers(); });
it("shows exact frames and waits for device confirmation before displaying ON", async () => {
  render(<CanTransmit deviceId="ESP32_001" canControl />);
  expect(await screen.findByText("Transmission OFF")).toBeInTheDocument();
  expect(screen.queryByRole("region", { name: "ESP32 link diagnostics" })).not.toBeInTheDocument();
  expect(screen.getByText("0x548")).toBeInTheDocument();
  expect(screen.getByText("00 60 00")).toBeInTheDocument();
  let resolve!: (value: unknown) => void;
  mocks.request.mockImplementationOnce(() => new Promise(done => { resolve = done; }));
  fireEvent.click(screen.getByRole("button", { name: "Turn transmission ON" }));
  expect(screen.getByText("Waiting for ESP32 confirmation…")).toBeInTheDocument();
  expect(screen.queryByText("Transmission ON")).not.toBeInTheDocument();
  expect(JSON.parse(mocks.request.mock.calls.at(-1)![1].body)).toEqual({ device_id: "ESP32_001", enabled: true });
  await act(async () => { resolve({ ...off, state: { ...off.state, enabled: true } }); });
  expect(screen.getByText("Transmission ON")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Turn transmission OFF" }));
  expect(await screen.findByText("Transmission OFF")).toBeInTheDocument();
});
it("allows OFF but never ON using stale status", async () => {
  mocks.request.mockResolvedValue({ ...off, fresh: false });
  render(<CanTransmit deviceId="ESP32_001" canControl />);
  const stop = await screen.findByRole("button", { name: "Turn transmission OFF" });
  expect(screen.queryByRole("button", { name: "Turn transmission ON" })).not.toBeInTheDocument();
  fireEvent.click(stop);
  expect(JSON.parse(mocks.request.mock.calls.at(-1)![1].body).enabled).toBe(false);
  await act(async () => {});
});
it("reports failed commands without claiming ON", async () => {
  render(<CanTransmit deviceId="ESP32_001" canControl />);
  await screen.findByText("Transmission OFF");
  mocks.request.mockRejectedValueOnce(new Error("ESP32 confirmation timed out"));
  fireEvent.click(screen.getByRole("button", { name: "Turn transmission ON" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("ESP32 confirmation timed out");
  expect(screen.getByText("Transmission state unknown")).toBeInTheDocument();
});
it("expires a confirmed ON report while a poll is hung and ignores an overdue reply", async () => {
  vi.useFakeTimers();
  const on = { ...off, state: { ...off.state, enabled: true, reason: "on" } };
  let finishPoll!: (value: unknown) => void;
  mocks.request.mockResolvedValueOnce({ ...on, age_seconds: 3 })
    .mockImplementationOnce(() => new Promise(resolve => { finishPoll = resolve; }));
  render(<CanTransmit deviceId="ESP32_001" canControl />);
  await act(async () => {});
  expect(screen.getByText("Transmission ON")).toBeInTheDocument();
  await act(async () => { await vi.advanceTimersByTimeAsync(1999); });
  expect(screen.getByText("Transmission ON")).toBeInTheDocument();
  await act(async () => { await vi.advanceTimersByTimeAsync(1); });
  expect(screen.getByText("Transmission state unknown")).toBeInTheDocument();
  expect(screen.getByText(/Last confirmed state: ON/)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Turn transmission ON" })).not.toBeInTheDocument();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(5000);
    finishPoll({ ...on, age_seconds: 0 });
  });
  expect(screen.getByText("Transmission state unknown")).toBeInTheDocument();
  await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
  expect(screen.getByText("Transmission OFF")).toBeInTheDocument();
});
it("qualifies a stale stop reason as the last report", async () => {
  mocks.request.mockResolvedValue({
    ...off, fresh: false, state: { ...off.state, reason: "connection_lost" },
  });
  render(<CanTransmit deviceId="ESP32_001" canControl />);
  expect(await screen.findByText(/Last reported event — Stopped after the ESP32 lost its MQTT connection/)).toBeInTheDocument();
  expect(screen.getByText("Transmission state unknown")).toBeInTheDocument();
  expect(screen.getByText(/Last confirmed state: OFF/)).toBeInTheDocument();
  expect(screen.queryByText("Transmission OFF")).not.toBeInTheDocument();
});
it("renders the link measurements and codes actually reported by the gateway", async () => {
  mocks.request.mockResolvedValue({ ...off, fresh: false, link: {
    wifi_rssi_dbm: -67, wifi_disconnects: 2, last_wifi_reason: 201, mqtt_disconnects: 1,
    last_mqtt_error_type: 3, last_socket_errno: 104, last_broker_code: 0,
  } });
  render(<CanTransmit deviceId="ESP32_001" canControl={false} />);
  await screen.findByRole("heading", { name: "Last reported ESP32 link diagnostics" });
  for (const [label, value] of [
    ["Wi-Fi signal strength", "-67 dBm"], ["Wi-Fi disconnects since restart", "2"],
    ["Last Wi-Fi disconnect reason code", "201"], ["MQTT disconnects since restart", "1"],
    ["Last MQTT error type code", "3"], ["Last socket error number", "104"],
    ["Last MQTT broker return code", "0"],
  ]) {
    expect(screen.getByText(label).nextElementSibling).toHaveTextContent(value);
  }
});
it("supports a gateway that only reports Wi-Fi signal strength", async () => {
  mocks.request.mockResolvedValue({ ...off, link: { wifi_rssi_dbm: -61, last_socket_errno: null } });
  render(<CanTransmit deviceId="ESP32_001" canControl={false} />);
  expect(await screen.findByText("-61 dBm")).toBeInTheDocument();
  expect(screen.queryByText("Wi-Fi disconnects since restart")).not.toBeInTheDocument();
  expect(screen.queryByText("Last socket error number")).not.toBeInTheDocument();
});
it("does not expose transmission control to viewers", async () => {
  render(<CanTransmit deviceId="ESP32_001" canControl={false} />);
  await screen.findByText("Transmission OFF");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
it("waits for the ESP32 clock before allowing ON", async () => {
  mocks.request.mockResolvedValue({ ...off, clock_ready: false });
  render(<CanTransmit deviceId="ESP32_001" canControl />);
  expect(await screen.findByText(/Waiting for the ESP32 clock/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Turn transmission ON" })).toBeDisabled();
});
it("shows a device-side failure and disables unsupported firmware", async () => {
  mocks.request.mockResolvedValue({ ...off, supported: false, state: { ...off.state, reason: "transmit_failed" } });
  render(<CanTransmit deviceId="ESP32_001" canControl />);
  expect(await screen.findByText(/Stopped after repeated CAN send failures/)).toBeInTheDocument();
  expect(screen.getByRole("button")).toBeDisabled();
});
