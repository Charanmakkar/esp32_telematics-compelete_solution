import { Cpu, Wifi, WifiHigh, WifiLow, WifiOff } from "lucide-react";
import { useGatewayStatus, type GatewayReport } from "../hooks/useGatewayStatus";
import "../styles/gateway-status.css";

function formatUptime(ms?: number) {
  if (ms === undefined) return "—";
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 3600)}h ${Math.floor(seconds % 3600 / 60)}m ${seconds % 60}s`;
}

function signalIcon(rssi?: number) {
  if (rssi === undefined) return WifiOff;
  if (rssi < -75) return WifiLow;
  if (rssi < -60) return WifiHigh;
  return Wifi;
}

export function GatewayStatusStrip({ deviceId, status, unreachable }: {
  deviceId: string; status: GatewayReport | null; unreachable: boolean;
}) {
  const chip = status?.chip;
  const Signal = signalIcon(chip?.wifi_rssi_dbm);
  const live = Boolean(chip && status?.fresh && !unreachable);
  let state = "Awaiting ESP32";
  if (unreachable) state = chip ? "Last known · refresh failed" : "Status unavailable";
  else if (chip) state = live ? "Live from ESP32" : "Last known readings";

  return <section className="gateway-strip" aria-label="Gateway connection details">
    <div className="gateway-identity">
      <span className="gateway-icon"><Cpu size={18} aria-hidden="true" /></span>
      <div><strong>{deviceId}</strong><span className={`gateway-freshness${live ? " is-live" : ""}`}>{state}</span></div>
    </div>
    <dl className="gateway-readings">
      <div><dt><Signal size={13} aria-hidden="true" /> Wi-Fi signal</dt><dd>{chip?.wifi_rssi_dbm == null ? "—" : `${chip.wifi_rssi_dbm} dBm`}</dd></div>
      <div><dt>Channel</dt><dd>{chip?.wifi_channel ?? "—"}</dd></div>
      <div><dt>IP address</dt><dd>{chip?.ip_address ?? "—"}</dd></div>
      <div><dt>Installed version</dt><dd>{chip?.version ? `v${chip.version}` : "—"}</dd></div>
      <div><dt>Uptime</dt><dd>{formatUptime(chip?.uptime_ms)}</dd></div>
    </dl>
  </section>;
}

export function LiveGatewayStatusStrip({ deviceId }: { deviceId: string }) {
  const { status, unreachable } = useGatewayStatus(deviceId);
  return <GatewayStatusStrip deviceId={deviceId} status={status} unreachable={unreachable} />;
}
