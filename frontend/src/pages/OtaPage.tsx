import { WorkspaceHero } from "../components/WorkspaceHero";
import { GatewayStatusStrip } from "../components/GatewayStatusStrip";
import { useGatewayStatus, type GatewayReadings } from "../hooks/useGatewayStatus";
import { useEffect, useState } from "react";
import { Cpu, Upload, Wifi } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useTelemetry } from "../hooks/useTelemetry";
import { request } from "../services/api";
import "../styles/ota.css";

type ImageInfo = { upload_id: string; filename: string; version: string; size: number; image_sha256: string };
type OtaStatus = {
  device_id: string; fresh: boolean; age_seconds: number | null; busy: boolean;
  chip: (GatewayReadings & { build: string; image_sha256: string; boot_id: string; partition: string; confirmed: boolean; state: string;
    slot_size?: number; mqtt_tls?: boolean }) | null;
  limits?: { max_application_bytes: number; max_upload_bytes: number };
  transport?: { server_mqtt_tls: boolean };
  prepared: ImageInfo | null;
  job: { id: string; state: string; progress: number; message: string; image: ImageInfo } | null;
};

export function OtaPage() {
  const { deviceId } = useTelemetry();
  return <DeviceUpdate key={deviceId} deviceId={deviceId} />;
}

function DeviceUpdate({ deviceId }: { deviceId: string }) {
  const { user } = useAuth();
  const { status: current, unreachable } = useGatewayStatus<OtaStatus>(deviceId, 1000);
  const [error, setError] = useState("");
  const [fileFeedback, setFileFeedback] = useState("");
  const [fileRejected, setFileRejected] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<ImageInfo | null>(null);
  const [working, setWorking] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [dragging, setDragging] = useState(false);
  const candidate = fileRejected ? null : uploadedImage ?? current?.prepared;
  const staged = Boolean(candidate && current?.prepared && candidate.upload_id === current.prepared.upload_id);
  const admin = user?.role === "admin" && !user.must_change_password;
  const ready = admin && current?.fresh && current.chip?.confirmed && current.chip.state === "idle" && !current.busy && !unreachable && staged;
  useEffect(() => setAccepted(false), [current?.prepared?.upload_id]);

  async function upload(file?: File) {
    if (!file) return;
    setError(""); setFileFeedback(`Checking ${file.name}…`); setFileRejected(true); setAccepted(false); setWorking(true);
    try {
      if (!/\.(bin|hex)$/i.test(file.name)) throw new Error("Choose an application .bin or .hex file.");
      if (file.size > (current?.limits?.max_upload_bytes ?? 6 * 1024 * 1024)) throw new Error("Choose a file no larger than 6 MiB.");
      const image = await request<ImageInfo>(`/api/v1/ota/image?device_id=${encodeURIComponent(deviceId)}&filename=${encodeURIComponent(file.name)}`, {
        method: "POST", headers: { "Content-Type": "application/octet-stream" }, body: file,
      });
      setUploadedImage(image);
      setFileFeedback(`File accepted: ${file.name}`);
      setFileRejected(false);
    } catch (e) {
      setFileFeedback(`File not accepted: ${file.name}`);
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally { setWorking(false); }
  }
  async function start() {
    if (!candidate || !ready || !accepted) return;
    setWorking(true); setError("");
    try {
      await request("/api/v1/ota/start", { method: "POST", body: JSON.stringify({ device_id: deviceId, upload_id: candidate.upload_id }) });
      setAccepted(false);
    } catch (e) { setError(e instanceof Error ? e.message : "Update could not start"); }
    finally { setWorking(false); }
  }
  const chip = current?.chip;
  const canUpload = admin && !working && !current?.busy;
  const maxApplication = Math.min(current?.limits?.max_application_bytes ?? 1984 * 1024, chip?.slot_size || Infinity);
  const encrypted = (value?: boolean) => value === undefined ? "Not reported" : value ? "TLS encrypted" : "Unencrypted";
  return <section className="ota-page">
    <WorkspaceHero icon={Wifi} art="gateway" title="OTA-TMU"
      description="Upload an ESP32 firmware image, install it over Wi-Fi, and verify the version reported by the device." />
    <GatewayStatusStrip deviceId={deviceId} status={current} unreachable={unreachable} />
    {unreachable && <p className="notice warning" role="alert">Device status cannot be refreshed. Displayed values are from the last report.</p>}
    {!admin && <p className="notice info">An administrator with a changed password can upload and install firmware.</p>}
    <div className="ota-grid">
      <article className="ota-card">
        <h2><Cpu size={20} /> Running on {deviceId}</h2>
        <span className={`ota-state ${current?.fresh && !unreachable ? "live" : ""}`}>
          {chip ? current?.fresh && !unreachable ? "Live report from chip" : "Last seen — device not confirmed online" : "Waiting for OTA-capable firmware"}
        </span>
        {chip ? <dl><dt>Build</dt><dd>{chip.build}</dd><dt>Boot ID</dt><dd>{chip.boot_id}</dd>
          <dt>Running slot</dt><dd>{chip.partition}</dd><dt>Startup check</dt><dd>{chip.confirmed ? "Passed" : "Awaiting confirmation"}</dd>
          <dt>Image fingerprint (SHA-256)</dt><dd className="ota-hash">{chip.image_sha256}</dd></dl> :
          <p>The first OTA installation requires a USB firmware and partition update. Your existing firmware version remains visible above.</p>}
        <p className="ota-note">These values come from the running firmware on the ESP32, independently of the GUI version and uploaded file.</p>
      </article>
      <article className="ota-card">
        <h2><Upload size={20} /> Choose firmware</h2>
        <p>Use a NavSphere application <strong>.bin</strong> or application-only Intel <strong>.hex</strong> with OTA support.</p>
        <label className={`ota-upload ${dragging ? "dragging" : ""}`} data-testid="firmware-drop-zone"
          onDragOver={e => { e.preventDefault(); if (canUpload) setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => {
            e.preventDefault(); setDragging(false);
            if (!canUpload) return;
            if (e.dataTransfer.files.length !== 1) { setError("Drop one firmware file at a time."); setFileRejected(true); setAccepted(false); return; }
            void upload(e.dataTransfer.files[0]);
          }}>
          <strong>Choose a firmware file or drop it here</strong>
          <span>ESP32 application · .bin or Intel .hex</span>
          <input key={deviceId} aria-label="Firmware file" type="file" accept=".bin,.hex" disabled={!canUpload}
            onClick={e => { e.currentTarget.value = ""; }} onChange={e => { void upload(e.target.files?.[0]); }} />
        </label>
        {fileFeedback && <p role="status">{fileFeedback}</p>}
        {error && <p className="error-text" role="alert">{error}</p>}
        <p className="ota-note">Maximum application: {(maxApplication / 1024).toFixed(0)} KiB. Upload limit: {((current?.limits?.max_upload_bytes ?? 6 * 1024 * 1024) / 1024 / 1024).toFixed(0)} MiB, including HEX text.</p>
        {candidate && <dl><dt>Selected image</dt><dd>{candidate.filename}</dd><dt>Target version</dt><dd><strong>v{candidate.version}</strong></dd>
          {chip && <><dt>Last chip report</dt><dd>{chip.image_sha256 === candidate.image_sha256 ? "Same image" : chip.version === candidate.version ? "Same version, different image" : "Different version"}</dd></>}
          <dt>Size</dt><dd>{(candidate.size / 1024).toFixed(1)} KiB</dd><dt>Target fingerprint</dt><dd className="ota-hash">{candidate.image_sha256}</dd></dl>}
        {uploadedImage && candidate && !staged && <p className="ota-note">Waiting for the server to confirm this staged file. If it expired or was replaced, select it again.</p>}
        <label className="ota-consent"><input type="checkbox" checked={accepted} disabled={!ready || working || !current?.prepared} onChange={e => setAccepted(e.target.checked)} />
          Controls and CAN transmission are OFF, diagnostics are closed, and this device may reboot. Live CAN uploads pause during transfer; telemetry pauses at reboot.</label>
        <button className="primary-button" disabled={!ready || working || !current?.prepared || !accepted} onClick={() => void start()}>
          {working ? "Processing…" : "Install firmware over Wi-Fi"}</button>
        <p className="ota-note">The chip checks that controls and diagnostics are idle before accepting an update. Keep its power connected.</p>
      </article>
    </div>
    <article className="ota-card ota-guide">
      <h2>Before you upload</h2>
      <ol>
        <li><strong>Build for this board</strong><p>Use classic ESP32 NavSphere firmware with OTA support and the existing OTA partition layout.</p></li>
        <li><strong>Select an application BIN or HEX</strong><p>HEX is checked and converted by the server. Bootloaders, partition tables, full-flash bundles and firmware for other chips are rejected.</p></li>
        <li><strong>Keep power connected</strong><p>Turn controls and CAN transmission OFF and close diagnostics. The chip verifies the image, restarts, then reports its actual running version.</p></li>
      </ol>
      <p className="ota-note">Keep OTA support in future builds. The first installation needs the USB migration described in the project’s OTA guide.</p>
    </article>
    <aside className="ota-security" aria-label="Connection security">
      <strong>Connection security</strong>
      <span>Browser: {location.protocol === "https:" ? "HTTPS encrypted" : "HTTP unencrypted"}</span>
      <span>Server MQTT: {encrypted(current?.transport?.server_mqtt_tls)}</span>
      <span>Device MQTT: {encrypted(chip?.mqtt_tls)}{chip && (!current?.fresh || unreachable) ? " (last reported)" : ""}</span>
      <p>Use a trusted network for unencrypted connections. Production deployments should use HTTPS and MQTT TLS. Firmware updates require your existing administrator login.</p>
    </aside>
    {current?.job && <article className="ota-card ota-progress" aria-live="polite">
      <h2>{current.job.state === "confirmed" ? "Update confirmed by chip" : `Update: ${current.job.state}`}</h2>
      <p>{current.job.message}</p>
      <progress aria-label="Firmware transfer progress" max={100} value={current.job.progress} />
      <p>{current.job.progress}% transferred · Target v{current.job.image.version}</p>
      <p className="ota-note">100% transfer is followed by a reboot check. Success requires a new boot ID and the expected fingerprint in a live chip report.</p>
    </article>}
  </section>;
}
