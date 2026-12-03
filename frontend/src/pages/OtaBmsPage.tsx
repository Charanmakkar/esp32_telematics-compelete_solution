import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  BatteryCharging,
  Cable,
  CircleAlert,
  CircleCheck,
  CloudUpload,
  Cpu,
  FileCode2,
  History,
  Layers3,
  Monitor,
  Radio,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { BmsTransferLog } from "../components/BmsTransferLog";
import { LiveGatewayStatusStrip } from "../components/GatewayStatusStrip";
import { SlideToProgram } from "../components/SlideToProgram";
import { recordInteraction } from "../services/activity";
import { useTelemetry } from "../hooks/useTelemetry";
import { request } from "../services/api";
import "../styles/ota-bms.css";

type Component = "application" | "calibration";
type Preview = {
  token: string;
  confirmation: string;
  expires_seconds: number;
  instance: number;
  tx_id: number;
  rx_id: number;
  ota_component: Component;
  image: {
    name: string; bytes: number; sha256: string; version: string;
    crc32?: string; header_hex?: string;
    calibration_revisions?: { hardware: number; customer: number; internal: number };
  };
};
type UploadReview = Preview | { image: Preview["image"]; workflow_error: string };
type HistoryItem = {
  id: string;
  name: string;
  status: string;
  created_at: string;
  component: Component;
  image_name?: string;
};
type UpdateStatus = {
  ready: boolean;
  reason: string | null;
  jobs: HistoryItem[];
  default_instance: number;
  gateway_version?: number | null;
  targets: { instance: number; tx_id: number; rx_id: number; wake_supported: boolean }[];
};
type Job = {
  id: string;
  status: string;
  actor?: string;
  summary: { ota_component?: Component; image?: Preview["image"]; name: string; instance?: number; tx_id?: number; rx_id?: number };
  result: {
    message?: string;
    progress?: { transferred_bytes: number; total_bytes: number };
    verification?: { mode: "application" | "bootloader"; crc32: string };
    listen_only_restored?: boolean;
    restore_note?: string;
    target_mode?: string;
  };
};

const components = {
  application: { label: "Application", description: "BMS program firmware", Icon: Layers3 },
  calibration: { label: "Calibration", description: "BMS calibration data", Icon: SlidersHorizontal },
};
const heroStyle = { "--ob-hero-image": `url(${import.meta.env.BASE_URL}media/ota-bms-hero.webp)` } as CSSProperties;
const isActive = (status: string) => status === "queued" || status === "running";
const statusLabel = (status: string) => (
  { queued: "Queued", running: "In progress", completed: "Completed", failed: "Failed", cancelled: "Cancelled", interrupted: "Interrupted" }[status] ?? status
);
const hexId = (value: number) => `0x${value.toString(16).toUpperCase().padStart(3, "0")}`;
const sizeLabel = (bytes: number) => bytes >= 1024 ? `${(bytes / 1024).toFixed(1)} KiB` : `${bytes} bytes`;

export function OtaBmsPage() {
  const { deviceId } = useTelemetry();
  const { user } = useAuth();
  return <BmsUpdate key={deviceId} deviceId={deviceId} admin={user?.role === "admin" && !user.must_change_password} />;
}

function BmsUpdate({ deviceId, admin }: { deviceId: string; admin: boolean }) {
  const [component, setComponent] = useState<Component>("application");
  const [instance, setInstance] = useState<number | null>(null);
  const [status, setStatus] = useState<UpdateStatus | null>(null);
  const [statusError, setStatusError] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [review, setReview] = useState<UploadReview | null>(null);
  const preview = review && "token" in review ? review : null;
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [jobError, setJobError] = useState(false);
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState<"upload" | "start" | "check" | null>(null);
  const [probe, setProbe] = useState<Job | null>(null);
  const [probeError, setProbeError] = useState(false);
  const [dragging, setDragging] = useState(false);
  const mutation = useRef<AbortController | null>(null);
  const session = useRef(true);
  const updateHistory = status?.jobs ?? [];
  const activeJob = updateHistory.find((entry) => isActive(entry.status));
  const currentJobId = activeJob?.id ?? selectedJob ?? updateHistory[0]?.id;
  const currentJob = job?.id === currentJobId ? job : null;
  const jobBusy = Boolean(activeJob || (currentJob && isActive(currentJob.status)));
  const runningSummary = jobBusy ? currentJob?.summary : undefined;
  const displayedComponent = runningSummary?.ota_component ?? activeJob?.component ?? component;
  const target = runningSummary?.instance ?? instance ?? status?.default_instance ?? 1;
  const targets = status?.targets ?? [];
  const address = targets.find((entry) => entry.instance === target);
  const checking = Boolean(probe && isActive(probe.status));
  const canPrepare = admin && !pending && !jobBusy && !checking;
  const canProgram = canPrepare && !statusError && Boolean(status?.ready && preview?.confirmation &&
    preview.ota_component === component && preview.instance === target);

  useEffect(() => {
    session.current = true;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    async function refresh() {
      try {
        const response = await request<UpdateStatus>(`/api/v1/bms/ota?device_id=${encodeURIComponent(deviceId)}`, { signal: controller.signal });
        if (!controller.signal.aborted) {
          setStatus(response);
          setStatusError(false);
        }
      } catch {
        if (!controller.signal.aborted) setStatusError(true);
      }
      if (!controller.signal.aborted) timer = setTimeout(refresh, 3500);
    }

    void refresh();
    return () => {
      session.current = false;
      controller.abort();
      mutation.current?.abort();
      clearTimeout(timer);
    };
  }, [deviceId]);

  useEffect(() => {
    if (!currentJobId) return;
    const jobPath = `/api/v1/bms/jobs/${encodeURIComponent(currentJobId)}?include_exchanges=false`;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    async function refresh() {
      try {
        const next = await request<Job>(jobPath, { signal: controller.signal });
        if (controller.signal.aborted) return;
        setJob(next);
        setJobError(false);
        if (!isActive(next.status)) return;
      } catch {
        if (controller.signal.aborted) return;
        setJobError(true);
      }
      timer = setTimeout(refresh, 1000);
    }

    void refresh();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [currentJobId]);

  const checkingId = checking ? probe?.id : undefined;
  useEffect(() => {
    if (!checkingId) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const result = await request<Job>(`/api/v1/bms/jobs/${checkingId}?include_exchanges=false`, { signal: controller.signal });
        if (controller.signal.aborted) return;
        setProbeError(false);
        setProbe(result);
        if (!isActive(result.status)) return;
      } catch {
        if (controller.signal.aborted) return;
        setProbeError(true);
      }
      timer = setTimeout(refresh, 1000);
    }
    void refresh();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [checkingId]);

  async function checkTarget() {
    if (!canPrepare || !status?.ready || statusError || mutation.current) return;
    const controller = new AbortController();
    mutation.current = controller;
    setPending("check");
    setFormError("");
    setProbeError(false);
    setProbe(null);
    try {
      const result = await request<Job>("/api/v1/bms/read", {
        method: "POST",
        body: JSON.stringify({ device_id: deviceId, instance: target, ecu: "abs_hv", command: "ota_target" }),
        signal: controller.signal,
      });
      if (!controller.signal.aborted) setProbe(result);
    } catch (error) {
      if (!controller.signal.aborted) setFormError(error instanceof Error ? error.message : "Connection check failed.");
    } finally {
      mutation.current = null;
      if (!controller.signal.aborted) setPending(null);
    }
  }

  useEffect(() => {
    if (!preview) return;
    const timer = setTimeout(() => {
      setReview(null);
      setFormError("Image review expired. Review the selected file again to continue.");
    }, preview.expires_seconds * 1000);
    return () => clearTimeout(timer);
  }, [preview]);

  function resetReview() {
    setReview(null);
    setSelectedFile(null);
    setFormError("");
  }

  async function upload(file: File) {
    if (!canPrepare || mutation.current) return;
    resetReview();
    if (!/\.hex$/i.test(file.name) || file.size === 0) {
      setFormError("Choose a nonempty Intel HEX (.hex) file.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setFormError("Choose a HEX file of 8 MiB or less.");
      return;
    }
    setSelectedFile(file);
    const controller = new AbortController();
    mutation.current = controller;
    setPending("upload");
    const query = new URLSearchParams({ device_id: deviceId, filename: file.name, component, instance: String(target), allow_file_review: "true" });
    try {
      const next = await request<UploadReview>(`/api/v1/bms/ota/preview?${query}`, {
        method: "POST",
        headers: { "Content-Type": "application/octet-stream" },
        body: file,
        signal: controller.signal,
      });
      if (!controller.signal.aborted) setReview(next);
    } catch (error) {
      if (!controller.signal.aborted) setFormError(error instanceof Error ? error.message : "The image could not be validated.");
    } finally {
      mutation.current = null;
      if (!controller.signal.aborted) setPending(null);
    }
  }

  async function program() {
    if (!canProgram || !preview || mutation.current) return;
    // The server owns an accepted job even if the operator navigates away.
    const controller = new AbortController();
    mutation.current = controller;
    setPending("start");
    setFormError("");
    try {
      const result = await request<Job>("/api/v1/bms/jobs", {
        method: "POST",
        body: JSON.stringify({ token: preview.token, confirmation: preview.confirmation }),
      });
      if (!session.current) return;
      setJob(result);
      setJobError(false);
      setSelectedJob(result.id);
      resetReview();
    } catch (error) {
      if (session.current) setFormError(error instanceof Error ? error.message : "Programming could not be started.");
    } finally {
      mutation.current = null;
      if (session.current) setPending(null);
    }
  }

  const transportReady = status?.ready && !statusError;
  const transportLabel = statusError ? "Status unavailable" : jobBusy ? "Update running" : !status ? "Checking gateway" : transportReady ? "Gateway ready" : "Gateway unavailable";
  const transfer = currentJob?.result.progress;
  const verification = currentJob?.result.verification;
  const total = transfer?.total_bytes ?? currentJob?.summary.image?.bytes ?? 0;
  const transferred = transfer?.transferred_bytes ?? 0;
  const knownTransfer = Boolean(transfer || currentJob?.status === "queued");
  const percent = total > 0 && knownTransfer ? Math.min(100, Math.max(0, Math.floor(transferred / total * 100))) : null;

  return (
    <div className="ob-page">
      <header className="ob-hero" style={heroStyle}>
        <div className="ob-hero-copy">
          <div className="ob-hero-kicker"><BatteryCharging size={16} /> Battery management</div>
          <h1>OTA-BMS</h1>
          <p>Update BMS application firmware or calibration over CAN through your ESP32 gateway.</p>
          <nav className="ob-hero-nav" aria-label="OTA-BMS sections">
            <a className="ob-hero-primary" href="#ob-prepare">Prepare update <ArrowDownRight size={16} /></a>
            <a className="ob-hero-secondary" href="#ob-history"><History size={16} /> Flash history</a>
          </nav>
        </div>
      </header>

      <section className="ob-path" aria-label="Programming connection">
        <div className="ob-path-node"><span className="ob-icon ob-mint"><Monitor size={19} /></span><div><strong>Dashboard</strong><small>HEX upload</small></div></div>
        <span className="ob-path-edge"><Radio size={14} /><span>Wi-Fi</span><ArrowRight size={15} /></span>
        <div className="ob-path-node"><span className="ob-icon ob-lilac"><Cpu size={19} /></span><div><strong>ESP32</strong><small>{deviceId}</small></div></div>
        <span className="ob-path-edge"><Cable size={14} /><span>CAN</span><ArrowRight size={15} /></span>
        <div className="ob-path-node"><span className="ob-icon ob-blue"><BatteryCharging size={19} /></span><div><strong>BMS</strong><small>Instance {target}</small></div></div>
        <span className={`ob-status ob-path-status ${transportReady ? "ob-status-good" : ""}`} role="status"><span />{transportLabel}</span>
      </section>

      <LiveGatewayStatusStrip deviceId={deviceId} />
      <div className="ob-workspace">
        <section id="ob-prepare" className="ob-card ob-prepare" aria-labelledby="ob-prepare-heading">
          <div className="ob-card-heading">
            <span className="ob-icon ob-mint"><CloudUpload size={22} /></span>
            <div><h2 id="ob-prepare-heading">Prepare a BMS update</h2><p>Choose the component and validate its Intel HEX image.</p></div>
          </div>

          {!admin && <p className="ob-message">Uploading and programming require an administrator with an updated password.</p>}
          <fieldset className="ob-component-field" disabled={!canPrepare}>
            <legend>Update type</legend>
            <div className="ob-component-options">
              {Object.entries(components).map(([kind, option]) => (
                <label className={`ob-component${displayedComponent === kind ? " ob-component-active" : ""}`} key={kind}>
                  <input type="radio" name="ob-component" value={kind} checked={displayedComponent === kind}
                    onChange={() => { setComponent(kind as Component); resetReview(); }} />
                  <span className={`ob-icon ${kind === "application" ? "ob-mint" : "ob-lilac"}`}><option.Icon size={19} /></span>
                  <span><strong>{option.label}</strong><small>{option.description}</small></span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="ob-target" htmlFor="ob-instance">BMS instance
            <select id="ob-instance" disabled={!canPrepare} value={target} onChange={(event) => { setInstance(Number(event.target.value)); setProbe(null); resetReview(); }}>
              {targets.length ? targets.map((entry) => <option key={entry.instance} value={entry.instance}>{entry.instance}</option>) : <option value={target}>{target}</option>}
            </select>
          </label>

          <div className="ob-target-check">
            {address && <p className="ob-target-address">CAN request {hexId(address.tx_id)} · Response {hexId(address.rx_id)}</p>}
            <button type="button" disabled={!canPrepare || !transportReady} onClick={() => void checkTarget()}>
              <Cable size={16} />{checking || pending === "check" ? "Checking BMS…" : "Check BMS connection"}
            </button>
            <p>{(status?.gateway_version ?? 0) >= 4 && address?.wake_supported ? "The ESP32 sends a network wake before checking the selected BMS and before programming." :
              status?.gateway_version ? "If the BMS is asleep, wake it on the bench before checking or programming." :
              "Check the selected BMS run mode before programming."} Keep periodic CAN TX off.</p>
            {probe && <p role="status" className={`ob-message${probe.status === "failed" ? " ob-message-error" : ""}`}>
              {probe.result.message}{probeError && " Reconnecting to the check…"}
            </p>}
            {probe?.result.listen_only_restored === false && <p className="ob-message ob-message-error">{probe.result.restore_note}</p>}
          </div>

          <label className={`ob-drop${dragging ? " ob-drop-active" : ""}${!canPrepare ? " ob-drop-disabled" : ""}`}
            onDragOver={(event) => { event.preventDefault(); if (canPrepare) setDragging(true); }}
            onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              if (!canPrepare) return;
              if (event.dataTransfer.files.length === 1) void upload(event.dataTransfer.files[0]);
              else { resetReview(); setFormError("Drop one firmware file at a time."); }
            }}>
            <span className="ob-icon ob-mint"><FileCode2 size={23} /></span>
            <strong>{pending === "upload" ? "Uploading and checking file…" : "Choose a HEX file from this device"}</strong>
            <small>Or drop one .hex file here · Up to 8 MiB</small>
            <input type="file" aria-label="BMS firmware file" disabled={!canPrepare} onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void upload(file);
            }} />
          </label>

          {selectedFile && !review && <p className="ob-message ob-selected-file" role="status">Selected {selectedFile.name} ({sizeLabel(selectedFile.size)}) on this device.</p>}
          {formError && <p className="ob-message ob-message-error" role="alert"><CircleAlert size={17} />{formError}</p>}

          {review && <div className="ob-review" aria-labelledby="ob-review-heading">
            <h3 id="ob-review-heading"><CircleCheck size={18} /> {preview ? "Image validated" : "Uploaded file checked"}</h3>
            <dl>
              <div><dt>Uploaded file</dt><dd>{review.image.name}</dd></div>
              <div><dt>Image version</dt><dd><strong>{review.image.version}</strong></dd></div>
              {review.image.crc32 && <div><dt>HEX CRC32</dt><dd><code>{review.image.crc32}</code></dd></div>}
              {review.image.header_hex && <div><dt>First 8 data bytes</dt><dd className="ob-fingerprint">{review.image.header_hex}</dd></div>}
              {review.image.calibration_revisions && <div><dt>Calibration revisions</dt><dd>
                HW {review.image.calibration_revisions.hardware} · Customer {review.image.calibration_revisions.customer} · Internal {review.image.calibration_revisions.internal}
              </dd></div>}
              <div><dt>Data size</dt><dd>{sizeLabel(review.image.bytes)}</dd></div>
              {preview && <div><dt>CAN request / response</dt><dd>{hexId(preview.tx_id)} / {hexId(preview.rx_id)}</dd></div>}
              <div><dt>File SHA-256</dt><dd className="ob-fingerprint">{review.image.sha256}</dd></div>
            </dl>
            {"workflow_error" in review && <p className="ob-message" role="status">{review.workflow_error}</p>}
            <p>Keep the BMS awake and both devices powered until verification finishes.</p>
            {!transportReady && <p>Wait for a ready gateway before starting.</p>}
            <SlideToProgram key={`${preview?.token}:${canProgram}`}
              component={component} instance={target} disabled={!canProgram} starting={pending === "start"}
              onConfirm={() => void program()} />
          </div>}
          {selectedFile && !preview && !pending && <button type="button" className="primary-button" disabled={!canPrepare}
            onClick={() => void upload(selectedFile)}>Review selected file again</button>}
        </section>

        <div className="ob-aside">
          <section id="ob-progress" className="ob-card ob-progress-card" aria-labelledby="ob-progress-heading">
            <div className="ob-card-heading">
              <span className="ob-icon ob-lilac"><Radio size={21} /></span>
              <div><h2 id="ob-progress-heading">Flash status</h2><p>Live feedback from the programming job.</p></div>
            </div>
            <div className="ob-progress-body" aria-live="polite">
              {jobError && <p className="ob-message ob-message-error">Could not refresh this job. Reconnecting…</p>}
              {currentJob ? <>
                <div className="ob-job-heading">
                  <strong>{currentJob.summary.ota_component ? components[currentJob.summary.ota_component].label : currentJob.summary.name}</strong>
                  <span className={`ob-status ob-job-status ob-job-${currentJob.status}`}><span />{statusLabel(currentJob.status)}</span>
                </div>
                {currentJob.summary.image && <p className="ob-job-filename">{currentJob.summary.image.name}</p>}
                <p className="ob-job-meta">{[
                  currentJob.actor, currentJob.summary.instance != null && `Instance ${currentJob.summary.instance}`,
                  currentJob.summary.tx_id != null && currentJob.summary.rx_id != null && `${hexId(currentJob.summary.tx_id)} → ${hexId(currentJob.summary.rx_id)}`,
                ].filter(Boolean).join(" · ")}</p>
                <p>{currentJob.result.message || statusLabel(currentJob.status)}</p>
                {(percent !== null || isActive(currentJob.status)) && <div className="ob-transfer">
                  <progress aria-label="CAN transfer progress" max={100} value={percent ?? undefined} />
                  {percent !== null && <span><strong>{percent}%</strong> · {transferred.toLocaleString()} / {total.toLocaleString()} bytes acknowledged by BMS</span>}
                </div>}
                {verification && <p className="ob-restored" data-verification-mode={verification.mode}>
                  <CircleCheck size={15} />
                  <span>{verification.mode === "bootloader" ? "Verified bootloader CRC32" : "Verified BMS CRC32"}</span>
                  <code>{verification.crc32}</code>
                </p>}
                {currentJob.result.listen_only_restored === true && <p className="ob-restored"><ShieldCheck size={15} /> CAN listen-only mode restored.</p>}
                {currentJob.result.listen_only_restored === false && currentJob.result.restore_note && <p className="ob-message ob-message-error">{currentJob.result.restore_note}</p>}
              </> : <div className="ob-progress-empty">
                <span className="ob-empty-icon"><Cable size={25} /></span>
                <strong>{currentJobId ? "Loading job" : "Awaiting an update"}</strong>
                <p>{currentJobId ? "Reading the latest result." : "Start programming to see progress here."}</p>
              </div>}
            </div>
            <a className="ob-text-link" href="#ob-history">View flash history <ArrowDown size={15} /></a>
          </section>

          <aside className="ob-card ob-checks" aria-labelledby="ob-checks-heading">
            <div className="ob-card-heading">
              <span className="ob-icon ob-blue"><ShieldCheck size={21} /></span>
              <div><h2 id="ob-checks-heading">Before programming</h2><p>Keep the target and gateway ready.</p></div>
            </div>
            <ul>
              <li><CircleCheck size={16} /> Match the image type and BMS instance.</li>
              <li><CircleCheck size={16} /> Keep the BMS awake and CAN connected.</li>
              <li><CircleCheck size={16} /> Stop other tools from sending CAN commands.</li>
            </ul>
            {(statusError || (!status?.ready && status?.reason)) && !jobBusy && <p className="ob-message"><CircleAlert size={17} />{statusError ? "Gateway status cannot be refreshed. Reconnecting…" : status?.reason}</p>}
          </aside>
        </div>
      </div>

      {currentJob && <BmsTransferLog key={currentJob.id} jobId={currentJob.id} live={isActive(currentJob.status)} />}

      <section id="ob-history" className="ob-card ob-history" aria-labelledby="ob-history-heading">
        <div className="ob-card-heading">
          <span className="ob-icon ob-lilac"><History size={21} /></span>
          <div><h2 id="ob-history-heading">Flash history</h2><p>Application and calibration updates through {deviceId}.</p></div>
        </div>
        {updateHistory.length ? <ul>{updateHistory.map((entry) => (
          <li key={entry.id}><button type="button" onClick={() => {
            void recordInteraction("bms_history_opened", { device_id: deviceId, job_id: entry.id });
            setJobError(false);
            setSelectedJob(entry.id);
            document.getElementById("ob-progress")?.scrollIntoView?.({ block: "nearest" });
          }}
            disabled={jobBusy && entry.id !== currentJobId} aria-pressed={entry.id === currentJobId}>
            <span className={`ob-icon ${entry.component === "application" ? "ob-mint" : "ob-lilac"}`}><FileCode2 size={17} /></span>
            <span className="ob-history-name"><strong>{components[entry.component].label}</strong>{entry.image_name && <small>{entry.image_name}</small>}<small>{new Date(entry.created_at).toLocaleString()}</small></span>
            <span className={`ob-status ob-job-status ob-job-${entry.status}`}><span />{statusLabel(entry.status)}</span>
          </button></li>
        ))}</ul> : <p className="ob-history-empty">{statusError ? "History is temporarily unavailable." : status ? "No OTA-BMS updates recorded for this gateway." : "Loading flash history…"}</p>}
      </section>
    </div>
  );
}
