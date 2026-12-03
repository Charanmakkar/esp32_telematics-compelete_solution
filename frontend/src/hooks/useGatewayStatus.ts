import { useEffect, useState } from "react";
import { request } from "../services/api";

export interface GatewayReadings {
  version: string;
  wifi_rssi_dbm?: number;
  wifi_channel?: number;
  ip_address?: string;
  uptime_ms?: number;
}

export interface GatewayReport {
  device_id: string;
  chip: GatewayReadings | null;
  age_seconds: number | null;
  fresh: boolean;
}

// The OTA service expires hardware heartbeats after six seconds.
const heartbeatLifetimeMs = 6000;

export function useGatewayStatus<T extends GatewayReport = GatewayReport>(deviceId: string, intervalMs = 4000) {
  const [status, setStatus] = useState<T | null>(null);
  const [failedDevice, setFailedDevice] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    let controller: AbortController;
    let nextPoll: ReturnType<typeof setTimeout>;
    let expiry: ReturnType<typeof setTimeout>;
    setStatus(null);
    setFailedDevice(null);

    async function poll() {
      controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      try {
        const next = await request<T>(`/api/v1/ota?device_id=${encodeURIComponent(deviceId)}`, {
          signal: controller.signal, cache: "no-store",
        });
        if (!active) return;
        if (next.device_id !== deviceId) throw new Error("Gateway response does not match selection");
        clearTimeout(expiry);
        setStatus(next);
        setFailedDevice(null);
        if (next.fresh) {
          const remaining = heartbeatLifetimeMs - (next.age_seconds ?? 0) * 1000;
          expiry = setTimeout(() => setStatus({ ...next, fresh: false }), Math.max(0, remaining));
        }
      } catch {
        if (active) setFailedDevice(deviceId);
      } finally {
        clearTimeout(timeout);
        if (active) nextPoll = setTimeout(poll, intervalMs);
      }
    }
    void poll();
    return () => {
      active = false;
      controller.abort();
      clearTimeout(nextPoll);
      clearTimeout(expiry);
    };
  }, [deviceId, intervalMs]);
  return { status: status?.device_id === deviceId ? status : null, unreachable: failedDevice === deviceId };
}
