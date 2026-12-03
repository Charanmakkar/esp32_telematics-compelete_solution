import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { OtaBmsPage } from "../pages/OtaBmsPage";

const mocks = vi.hoisted(() => ({ request: vi.fn(), role: "admin" }));
vi.mock("../services/api", () => ({ request: mocks.request }));
vi.mock("../hooks/useTelemetry", () => ({ useTelemetry: () => ({ deviceId: "ESP32_001" }) }));
vi.mock("../hooks/useAuth", () => ({ useAuth: () => ({ user: { role: mocks.role, must_change_password: false } }) }));

const image = { name: "release #1.hex", bytes: 16384, sha256: "d".repeat(64), version: "6.4.2",
  crc32: "F8EDD468", header_hex: "F8 ED D4 68 00 00 00 01" };
const ready = { ready: true, reason: null, jobs: [], default_instance: 1, gateway_version: 4,
  targets: [1, 2, 3].map((instance) => ({ instance, tx_id: 0x640 + instance, rx_id: 0x650 + instance })) };
const job = {
  id: "bench-job",
  status: "running",
  summary: { name: "Program calibration", ota_component: "calibration", image },
  result: { message: "Transferring image", progress: { transferred_bytes: 8192, total_bytes: 16384 } },
};

beforeEach(() => {
  mocks.role = "admin";
  mocks.request.mockReset().mockImplementation(async (path: string) => {
    if (path.includes("/events")) return { events: [], older_before: null };
    if (path.startsWith("/api/v1/bms/ota/preview?")) {
      const params = new URLSearchParams(path.split("?")[1]);
      return { token: "preview", confirmation: "CONFIRM", expires_seconds: 300, instance: Number(params.get("instance")),
        tx_id: 1601, rx_id: 1617, ota_component: params.get("component"), image };
    }
    if (path === "/api/v1/bms/jobs" || path === "/api/v1/bms/jobs/bench-job?include_exchanges=false") return job;
    return ready;
  });
});

async function uploadRelease() {
  const file = new File([":00000001FF"], image.name);
  fireEvent.change(screen.getByLabelText("BMS firmware file"), { target: { files: [file] } });
  await screen.findByText("Image validated");
  return file;
}

it("binds raw upload to the selected component and instance and requires separate confirmation to program", async () => {
  render(<OtaBmsPage />);
  await screen.findByText("Gateway ready");
  fireEvent.click(screen.getByRole("radio", { name: /Calibration/ }));
  fireEvent.change(screen.getByLabelText("BMS instance"), { target: { value: "3" } });
  const file = await uploadRelease();
  const [path, options] = mocks.request.mock.calls.find(([url]) => url.startsWith("/api/v1/bms/ota/preview?"))!;
  expect(Object.fromEntries(new URLSearchParams(path.split("?")[1]))).toEqual({ device_id: "ESP32_001", filename: file.name, component: "calibration", instance: "3", allow_file_review: "true" });
  expect(options).toMatchObject({ method: "POST", headers: { "Content-Type": "application/octet-stream" }, body: file });
  expect(screen.getByText(image.version)).toBeInTheDocument();
  const slider = screen.getByRole("slider", { name: "Slide to program calibration on instance 3" });
  const bounds = new DOMRect(0, 0, 300, 44);
  vi.spyOn(slider.parentElement!, "getBoundingClientRect").mockReturnValue(bounds);
  slider.setPointerCapture = vi.fn();
  const pointer = (type: string, x: number) => {
    const event = new MouseEvent(type, { bubbles: true, clientX: x, button: 0 });
    Object.defineProperty(event, "pointerId", { value: 1 });
    fireEvent(slider, event);
  };
  fireEvent.click(slider);
  pointer("pointerdown", 20);
  pointer("pointermove", 170);
  expect(slider).toHaveAttribute("aria-valuenow", "50");
  pointer("pointerup", 170);
  expect(slider).toHaveAttribute("aria-valuenow", "0");
  pointer("pointerdown", 20);
  pointer("pointermove", 320);
  pointer("pointercancel", 320);
  pointer("pointerup", 320);
  expect(mocks.request.mock.calls.some(([url]) => url === "/api/v1/bms/jobs")).toBe(false);
  pointer("pointerdown", 20);
  pointer("pointermove", 320);
  pointer("pointerup", 320);
  pointer("pointerup", 320);
  await waitFor(() => expect(screen.getByRole("progressbar", { name: "CAN transfer progress" })).toHaveAttribute("value", "50"));
  expect(mocks.request).toHaveBeenCalledWith("/api/v1/bms/jobs", { method: "POST", body: JSON.stringify({ token: "preview", confirmation: "CONFIRM" }) });
  expect(mocks.request.mock.calls.filter(([url]) => url === "/api/v1/bms/jobs")).toHaveLength(1);
});

it("lets a keyboard user reach the end and confirm, and clears progress on blur", async () => {
  render(<OtaBmsPage />);
  await uploadRelease();
  const slider = screen.getByRole("slider", { name: /Slide to program application/ });
  fireEvent.keyDown(slider, { key: "End" });
  fireEvent.blur(slider);
  fireEvent.keyDown(slider, { key: "Enter" });
  expect(mocks.request.mock.calls.some(([url]) => url === "/api/v1/bms/jobs")).toBe(false);
  fireEvent.keyDown(slider, { key: "End" });
  fireEvent.keyDown(slider, { key: "Enter" });
  await screen.findByRole("progressbar", { name: "CAN transfer progress" });
});

it("keeps the client file for retry when only file validation is available", async () => {
  const request = mocks.request.getMockImplementation()!;
  let workflowAvailable = false;
  mocks.request.mockImplementation((path: string, ...args: unknown[]) =>
    path.startsWith("/api/v1/bms/ota/preview?") && !workflowAvailable
      ? Promise.resolve({ image, workflow_error: "Configure the matching BMS release on the server." })
      : request(path, ...args));
  render(<OtaBmsPage />);
  const file = new File([":00000001FF"], image.name, { type: "application/octet-stream" });
  fireEvent.change(screen.getByLabelText("BMS firmware file"), { target: { files: [file] } });
  expect(await screen.findByText("Uploaded file checked")).toBeInTheDocument();
  expect(screen.getByText(image.name)).toBeInTheDocument();
  expect(screen.getByText(image.sha256)).toBeInTheDocument();
  expect(screen.getByText(image.crc32)).toBeInTheDocument();
  expect(screen.getByText(image.header_hex)).toBeInTheDocument();
  expect(screen.getByRole("slider", { name: /Slide to program application/ })).toBeDisabled();
  workflowAvailable = true;
  fireEvent.click(screen.getByRole("button", { name: "Review selected file again" }));
  expect(await screen.findByText("Image validated")).toBeInTheDocument();
  const uploads = mocks.request.mock.calls.filter(([url]) => url.startsWith("/api/v1/bms/ota/preview?"));
  expect(uploads).toHaveLength(2);
  for (const [, options] of uploads) expect(options.body).toBe(file);
  expect(screen.getByRole("slider", { name: /Slide to program application/ })).toBeEnabled();
});

it("invalidates a preview when its target changes", async () => {
  render(<OtaBmsPage />);
  await uploadRelease();
  fireEvent.change(screen.getByLabelText("BMS instance"), { target: { value: "2" } });
  expect(screen.queryByRole("slider", { name: /Slide to program application/ })).not.toBeInTheDocument();
});

it("lets administrators prepare offline but blocks programming until the gateway is ready", async () => {
  const request = mocks.request.getMockImplementation()!;
  mocks.request.mockImplementation((path: string, ...args: unknown[]) => path.startsWith("/api/v1/bms/ota?")
    ? Promise.resolve({ ...ready, ready: false, reason: "Waiting for CAN status" }) : request(path, ...args));
  render(<OtaBmsPage />);
  expect(await screen.findByText("Waiting for CAN status")).toBeInTheDocument();
  await uploadRelease();
  const slider = screen.getByRole("slider", { name: /Slide to program application/ });
  expect(slider).toBeDisabled();
  fireEvent.keyDown(slider, { key: "End" });
  fireEvent.keyDown(slider, { key: "Enter" });
  expect(mocks.request.mock.calls.some(([url]) => url === "/api/v1/bms/jobs")).toBe(false);
});

it("resumes tracking a running update after reopening the page", async () => {
  const request = mocks.request.getMockImplementation()!;
  mocks.request.mockImplementation((path: string, ...args: unknown[]) => path.startsWith("/api/v1/bms/ota?")
    ? Promise.resolve({ ...ready, ready: false, jobs: [{ id: job.id, status: job.status, component: "calibration", created_at: "2026-12-02T00:00:00Z" }] })
    : request(path, ...args));
  render(<OtaBmsPage />);
  expect(await screen.findByText(job.result.message)).toBeInTheDocument();
  expect(screen.getByRole("radio", { name: /Calibration/ })).toBeChecked();
  expect(screen.getByLabelText("BMS firmware file")).toBeDisabled();
});

it("shows the BMS checksum and restored CAN mode only when reported by the completed job", async () => {
  const request = mocks.request.getMockImplementation()!;
  mocks.request.mockImplementation((path: string, ...args: unknown[]) => {
    if (path.startsWith("/api/v1/bms/ota?")) {
      return Promise.resolve({ ...ready, jobs: [{ id: job.id, status: "completed", component: "calibration", created_at: "2026-12-02T00:00:00Z" }] });
    }
    if (path === "/api/v1/bms/jobs/bench-job?include_exchanges=false") {
      return Promise.resolve({ ...job, status: "completed", result: { message: "Checksum matched", verification: { mode: "application", crc32: "09ABCDEF" }, listen_only_restored: true } });
    }
    return request(path, ...args);
  });
  render(<OtaBmsPage />);
  expect(await screen.findByText("09ABCDEF")).toBeInTheDocument();
  expect(screen.getByText("CAN listen-only mode restored.")).toBeInTheDocument();
});

it("shows failed BMS startup with verified bootloader CRC and complete CAN transfer", async () => {
  const request = mocks.request.getMockImplementation()!;
  const message = "The programmed checksum matched, but the BMS stayed in the bootloader.";
  mocks.request.mockImplementation((path: string, ...args: unknown[]) => {
    if (path.startsWith("/api/v1/bms/ota?")) {
      return Promise.resolve({ ...ready, jobs: [{ id: job.id, status: "failed", component: "application", created_at: "2026-12-02T00:00:00Z" }] });
    }
    if (path === "/api/v1/bms/jobs/bench-job?include_exchanges=false") {
      return Promise.resolve({
        ...job,
        status: "failed",
        summary: { ...job.summary, ota_component: "application" },
        result: { message, verification: { mode: "bootloader", crc32: "CAFEBABE" }, progress: { transferred_bytes: 16384, total_bytes: 16384 } },
      });
    }
    return request(path, ...args);
  });
  render(<OtaBmsPage />);
  const flashStatus = within(screen.getByRole("region", { name: "Flash status" }));
  expect(await flashStatus.findByText(message)).toBeInTheDocument();
  expect(flashStatus.getByText("Failed")).toBeInTheDocument();
  expect(flashStatus.getByText("Verified bootloader CRC32")).toBeInTheDocument();
  expect(flashStatus.getByText("CAFEBABE")).toBeInTheDocument();
  expect(flashStatus.getByRole("progressbar", { name: "CAN transfer progress" })).toHaveAttribute("value", "100");
});

it("allows read-only monitoring for viewers", async () => {
  mocks.role = "viewer";
  render(<OtaBmsPage />);
  expect(await screen.findByText("Gateway ready")).toBeInTheDocument();
  expect(screen.getByLabelText("BMS firmware file")).toBeDisabled();
  expect(screen.getByLabelText("BMS instance")).toBeDisabled();
  expect(screen.getByRole("button", { name: "Check BMS connection" })).toBeDisabled();
});

it("checks the selected instance and clears its result when the target changes", async () => {
  const original = mocks.request.getMockImplementation()!;
  mocks.request.mockImplementation((path: string, ...args: unknown[]) => {
    if (path === "/api/v1/bms/read") return Promise.resolve({ ...job, id: "probe", status: "queued" });
    if (path.includes("/jobs/probe?")) return Promise.resolve({ ...job, id: "probe", status: "completed",
      result: { message: "BMS instance 1 replied in application mode." } });
    return original(path, ...args);
  });
  render(<OtaBmsPage />);
  await screen.findByText("Gateway ready");
  expect(screen.getAllByRole("option")).toHaveLength(3);
  fireEvent.click(screen.getByRole("button", { name: "Check BMS connection" }));
  expect(await screen.findByText("BMS instance 1 replied in application mode.")).toBeInTheDocument();
  expect(mocks.request).toHaveBeenCalledWith("/api/v1/bms/read", expect.objectContaining({
    body: JSON.stringify({ device_id: "ESP32_001", instance: 1, ecu: "abs_hv", command: "ota_target" }),
  }));
  fireEvent.change(screen.getByLabelText("BMS instance"), { target: { value: "2" } });
  expect(screen.queryByText("BMS instance 1 replied in application mode.")).not.toBeInTheDocument();
});

it("pages through recorded CAN events and reports acknowledged bytes", async () => {
  const original = mocks.request.getMockImplementation()!;
  const event = { id: 20, created_at: "2026-12-02T00:00:00Z", status: "completed", elapsed_ms: 40 };
  mocks.request.mockImplementation((path: string, ...args: unknown[]) => {
    if (path.startsWith("/api/v1/bms/ota?")) return Promise.resolve({ ...ready, jobs: [
      { id: job.id, status: "running", component: "calibration", created_at: event.created_at },
    ] });
    if (path.endsWith("/events")) return Promise.resolve({ events: [{ ...event, gateway_elapsed_ms: 0, action: "Transfer block 17 · 126 bytes" }], older_before: 20 });
    if (path.endsWith("/events?before=20")) return Promise.resolve({ events: [{ ...event, id: 9, action: "Enter programming session" }], older_before: null });
    return original(path, ...args);
  });
  render(<OtaBmsPage />);
  expect(await screen.findByText("Transfer block 17 · 126 bytes")).toBeInTheDocument();
  expect(screen.getByText("Total 40 ms")).toBeInTheDocument();
  expect(screen.getByText("ESP32 0 ms")).toBeInTheDocument();
  expect(screen.getByText(/8,192 \/ 16,384 bytes acknowledged by BMS/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Older" }));
  expect(await screen.findByText("Enter programming session")).toBeInTheDocument();
  expect(screen.queryByText("ESP32 0 ms")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Latest" }));
  expect(await screen.findByText("Transfer block 17 · 126 bytes")).toBeInTheDocument();
});
