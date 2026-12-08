import { memo, useEffect, useMemo, useState } from "react";
import {
  Activity, BatteryCharging, BatteryMedium, BookOpen, CalendarDays, ChartNoAxesCombined,
  ChevronDown, CircuitBoard, Database, FlaskConical, Gauge, HeartPulse,
  Layers3, Lightbulb, RefreshCw, Thermometer, TrendingUp, Waves, Zap,
  type LucideIcon,
} from "lucide-react";
import { BmsCellChart, BmsTrendChart } from "../charts/BmsAnalyticsCharts";
import {
  getDemoDataset, getInsights, normalizeRecorded,
  type BmsDataset, type RecordedBmsHistory,
} from "../analytics/bmsData";
import { useTelemetry } from "../hooks/useTelemetry";
import { request } from "../services/api";
import "../styles/battery-analytics.css";

type Source = "demo" | "recorded";
type Topic = "state" | "power" | "temperature" | "cells";
type Metric = keyof BmsDataset["series"];
type Trace = [Metric, string, string];

const hour = 3_600_000;
const windows = [[1, "1h"], [6, "6h"], [24, "24h"], [168, "7d"]] as const;
const recordedWindows = [[1 / 12, "5m"], ...windows] as const;
const colors = {
  mint: "var(--ba-mint)", sky: "var(--ba-sky)", lilac: "var(--ba-lilac)", warm: "var(--ba-warm)",
};
const states: Trace[] = [
  ["soc", "Pack SOC", colors.mint], ["userSoc", "User SOC", colors.sky],
  ["sohc", "Capacity SOH", colors.lilac], ["sohr", "Resistance SOH", colors.warm],
];
const limits: Trace[] = [["dischargeKw", "Discharge limit", colors.mint], ["chargeKw", "Charge limit", colors.lilac]];
const currentLimits: Trace[] = [["dischargeLimitA", "Discharge limit", colors.mint], ["chargeLimitA", "Charge limit", colors.lilac]];
const cellSpread: Trace[] = [["cellSpreadMv", "Cell spread", colors.mint]];
const packCurrent: Trace[] = [["currentA", "Measured current", colors.sky]];
const packVoltage: Trace[] = [["voltageV", "Measured voltage", colors.lilac]];
const energy: Trace[] = [["energyKwh", "Reported energy", colors.warm]];
const systemStates: Trace[] = [["soc", "Mean string SOC", colors.mint], ...states.slice(1)];
const temperatures: Trace[] = [
  ["tempMax", "Hottest", colors.warm], ["tempAvg", "Average", colors.lilac], ["tempMin", "Coolest", colors.sky],
];
const voltages: Trace[] = [
  ["cellMax", "Highest cell", colors.lilac], ["cellAvg", "Average cell", colors.mint], ["cellMin", "Lowest cell", colors.sky],
];
const topics: { id: Topic; label: string; icon: LucideIcon }[] = [
  { id: "state", label: "SOx", icon: HeartPulse }, { id: "power", label: "Power", icon: Zap },
  { id: "temperature", label: "Temperature", icon: Thermometer }, { id: "cells", label: "Cells", icon: Layers3 },
];
const insightIcons = { forecast: TrendingUp, thermal: Thermometer, cells: Layers3, power: Zap, packState: CircuitBoard };
const dateTime = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
const number = (value: number, digits: number) => value.toLocaleString(undefined, { maximumFractionDigits: digits });
function profileName(profile: string) {
  if (profile === "auto") return "Most recent profile";
  if (profile === "hva") return "HVA powertrain";
  if (profile === "system") return "Battery system";
  return profile;
}

function useRecordedHistory(device: string, duration: number, profile: string, enabled: boolean, revision: number) {
  const [result, setResult] = useState<{ key: string; data?: RecordedBmsHistory; error?: string }>();
  const key = enabled ? JSON.stringify([device, duration, profile, revision]) : "";
  useEffect(() => {
    if (!enabled) { setResult(undefined); return; }
    const controller = new AbortController();
    const query = new URLSearchParams({
      device_id: device, window_ms: String(duration), buckets: "480", profile,
    });
    request<RecordedBmsHistory>(`/api/v1/can/bms-analytics?${query}`, { signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) setResult({ key, data }); })
      .catch((error: unknown) => {
        if (!controller.signal.aborted)
          setResult({ key, error: error instanceof Error ? error.message : "The recording could not be loaded." });
      });
    return () => controller.abort();
  }, [key, enabled, device, duration, profile]);
  return result?.key === key ? result : undefined;
}

function MetricCard({ data, metric, title, unit, digits, mode, icon: Icon, color }: {
  data: BmsDataset; metric: Metric; title: string; unit: string; digits: number;
  mode: "last" | "peak"; icon: LucideIcon; color: string;
}) {
  const points = data.series[metric] ?? [];
  const reading = points.reduce<{ value: number; timestamp_ms: number } | undefined>((best, point) => {
    if (point.value === null || !Number.isFinite(point.value)) return best;
    if (!best || mode === "last" || point.value >= best.value) return { value: point.value, timestamp_ms: point.timestamp_ms };
    return best;
  }, undefined);
  return <article className={`ba-kpi ba-tone-${color}`}>
    <div className="ba-kpi-top"><span className="ba-kpi-icon"><Icon size={17} /></span><h2>{title}</h2></div>
    <p className="ba-value">{reading ? number(reading.value, digits) : "—"}{reading && <small>{unit}</small>}</p>
    <p className="ba-caption">{reading
      ? <>{mode === "peak" ? "Peak shown" : "Last valid"} · <time dateTime={new Date(reading.timestamp_ms).toISOString()}>{dateTime.format(reading.timestamp_ms)}</time></>
      : "No reading in this window"}</p>
  </article>;
}

function PlotPanel({ data, title, description, traces, unit, height, maxGapMs }: {
  data: BmsDataset; title: string; description: string; traces: Trace[]; unit: string; height?: number; maxGapMs?: number;
}) {
  const series = useMemo(() => traces.filter(([key]) => data.series[key]?.some(p => p.value !== null))
    .map(([key, label, color]) => ({ label, color, points: data.series[key] ?? [], dashed: key === "sohr" || key === "userSoc" })), [data, traces]);
  const range = useMemo(() => [data.start_ms, data.end_ms] as const, [data.start_ms, data.end_ms]);
  return <section className="ba-card ba-plot">
    <header><h3>{title}</h3><p>{description}</p></header>
    {series.length > 0
      ? <BmsTrendChart label={title} series={series} unit={unit} height={height} range={range} maxGapMs={maxGapMs} />
      : <div className="ba-plot-empty"><Waves size={21} />No matching readings in this window.</div>}
  </section>;
}

function Trends({ data, profile, bucketMs }: { data: BmsDataset; profile: string; bucketMs?: number }) {
  const [topic, setTopic] = useState<Topic>("state");
  const hasCurrentLimits = currentLimits.some(([key]) => data.series[key]?.some(p => p.value !== null));
  const hasPowerLimits = limits.some(([key]) => data.series[key]?.some(p => p.value !== null));
  const powerDescription = profile === "system" ? "Long-term discharge and regenerative charge capability."
    : profile === "hva" || profile === "demo" ? "Continuous charge and discharge capability reported in kW."
    : "Reported charge and discharge capability. The broadcast does not specify a duration.";
  const plots = {
    state: { title: "Charge & health over time", description: profile === "system"
      ? "Compare mean string SOC with mean module capacity and resistance health."
      : "Compare pack and user SOC with capacity and resistance health estimates.", traces: profile === "system" ? systemStates : states, unit: "%" },
    power: hasCurrentLimits && !hasPowerLimits
      ? { title: "Continuous current limits", description: "This recording supplies charge and discharge limits in amperes.", traces: currentLimits, unit: "A" }
      : { title: "Available power", description: powerDescription, traces: limits, unit: "kW" },
    temperature: { title: profile === "system" ? "Module temperature range" : "Cell temperature range", description: "Follow the hottest and coolest readings through the same duty cycle.", traces: temperatures, unit: "°C" },
    cells: { title: "Cell voltage range", description: "Compare the highest and lowest reported cell voltages at each point.", traces: voltages, unit: "V" },
  };
  const related = topic === "cells"
    ? { title: "Cell voltage spread", description: "Difference between the highest and lowest cell readings in the same frame.", traces: cellSpread, unit: "mV" }
    : topic === "power" ? plots.temperature : plots.power;
  const insights = useMemo(() => getInsights(data), [data]);
  return <>
    <div className="ba-trend-heading"><h2><ChartNoAxesCombined size={21} /> Trend explorer</h2>
      <div className="ba-topics" role="group" aria-label="Trend category">{topics.map(({ id, icon: Icon, label }) =>
        <button key={id} onClick={() => setTopic(id)} aria-pressed={topic === id}><Icon size={15} />{label}</button>)}</div>
    </div>
    <div className="ba-analysis-grid">
      <div className="ba-plots">
        <PlotPanel data={data} {...plots[topic]} height={234} maxGapMs={bucketMs ? bucketMs * 2.5 : undefined} />
        <PlotPanel data={data} {...related} height={160} maxGapMs={bucketMs ? bucketMs * 2.5 : undefined} />
        {topic === "state" && data.series.energyKwh?.some(p => p.value !== null) && <PlotPanel data={data}
          title="Reported energy" description={profile === "system" ? "Energy reported by the battery system." : "Discharge energy remaining across this window."}
          traces={energy} unit="kWh" height={145} />}
        {topic === "power" && hasPowerLimits && hasCurrentLimits && <PlotPanel data={data} title="Continuous current limits"
          description="Reported DC charge and discharge current limits." traces={currentLimits} unit="A" height={160} maxGapMs={bucketMs ? bucketMs * 2.5 : undefined} />}
        {topic === "power" && data.series.currentA?.some(p => p.value !== null) && <PlotPanel data={data} title="Pack current"
          description={data.chargingCurrentIsPositive ? "Positive values indicate charging. Negative values indicate discharge." : "Measured current with the sign reported by this bus profile."}
          traces={packCurrent} unit="A" height={145} />}
        {topic === "power" && data.series.voltageV?.some(p => p.value !== null) && <PlotPanel data={data}
          title={profile === "system" ? "Mean string voltage" : "Pack voltage"} description="Measured voltage through the same time window."
          traces={packVoltage} unit="V" height={145} />}
        {topic === "cells" && <section className="ba-card ba-plot">
          <header><h3>Individual cell voltages</h3><p>Indexed readings from the final two minutes of this window. Tap a cell to inspect its voltage.</p></header>
          {data.cells.length ? <BmsCellChart cells={data.cells} />
            : <div className="ba-plot-empty"><CircuitBoard size={22} />No indexed cell readings in this window.</div>}
        </section>}
      </div>
      <aside className="ba-card ba-insights"><h2><span><Lightbulb size={18} /></span> Pack insights</h2>
        {insights.length ? insights.map(insight => {
          const Icon = insightIcons[insight.kind] ?? Activity;
          return <article className={`ba-insight ba-insight-${insight.tone}`} key={insight.kind}>
            <h3><Icon size={16} />{insight.title}</h3><p>{insight.detail}</p>
            {insight.action && <p className="ba-action"><strong>Next step</strong> {insight.action}</p>}
          </article>;
        }) : <p className="ba-muted">More valid readings are needed to assess this window.</p>}
      </aside>
    </div>
  </>;
}

function SignalNotes({ source, recorded }: { source: Source; recorded?: RecordedBmsHistory }) {
  return <details className="ba-card ba-notes"><summary><BookOpen size={16} /> Signal guide &amp; data sources <ChevronDown size={15} /></summary>
    <div className="ba-notes-body">
      <p><strong>SOx</strong> groups the BMS state estimates. SOC tracks charge. SOHC tracks capacity health and SOHR tracks resistance health. Power capability (SOP) appears as separate charge and discharge limits in kW.</p>
      <p>{source === "demo" ? "The demo is a stored synthetic recording. Changing the selected device affects Recorded CAN only."
        : "Times are local and use the server’s CAN receipt time. The window ends at the latest supported capture for the selected device, profile and boot. Each time bucket shows the last frame for each message. Brief excursions between displayed readings can be missed."}</p>
      {recorded && Object.keys(recorded.sources).length > 0 && <details className="ba-sources"><summary>Decoded signals used in this window</summary>
        <dl>{Object.entries(recorded.sources).map(([key, origin]) => <div key={key}><dt>{key}</dt><dd>{origin}</dd></div>)}</dl>
      </details>}
      <p>For background on how BMS estimators use capacity, current and temperature, see <a href="https://www.analog.com/en/resources/technical-articles/2023/03/30/06/27/a-closer-look-at-state-of-charge-and-state-health-estimation-tech.html" target="_blank" rel="noreferrer">Analog Devices’ SOC and SOH guide</a>.</p>
    </div>
  </details>;
}

const BatteryWorkbench = memo(function BatteryWorkbench({ deviceId }: { deviceId: string }) {
  const [source, setSource] = useState<Source>("demo");
  const [demoHours, setDemoHours] = useState<number>(24);
  const [recordedHours, setRecordedHours] = useState<number>(1);
  const hours = source === "demo" ? demoHours : recordedHours;
  const setHours = source === "demo" ? setDemoHours : setRecordedHours;
  const [choice, setChoice] = useState({ deviceId, profile: "auto" });
  const [revision, setRevision] = useState(0);
  const profile = choice.deviceId === deviceId ? choice.profile : "auto";
  const result = useRecordedHistory(deviceId, hours * hour, profile, source === "recorded", revision);
  const recorded = result?.data;
  const resolvedProfile = recorded?.profile ?? profile;
  const data = useMemo(() => source === "demo" ? getDemoDataset(hours * hour)
    : recorded ? normalizeRecorded(recorded) : undefined, [source, hours, recorded]);
  const hasReadings = data && (data.cells.length > 0 || Object.values(data.series).some(points => points?.some(p => p.value !== null)));
  const retry = () => setRevision(version => version + 1);
  return <div className="ba-page">
    <section className="ba-hero">
      <div className="ba-hero-copy"><h1>Battery analytics</h1>
        <p>Follow the charge cycle, track cell balance and see how temperature moves with available power.</p>
      </div>
    </section>
    <div className="ba-toolbar">
      <div className="ba-segment" role="group" aria-label="Data source">
        <button aria-pressed={source === "demo"} onClick={() => setSource("demo")}><FlaskConical size={15} /> Demo recording</button>
        <button aria-pressed={source === "recorded"} onClick={() => setSource("recorded")}><Database size={15} /> Recorded CAN</button>
      </div>
      <div className="ba-window"><span>Time window</span><div className="ba-segment" role="group" aria-label="Time window">
        {(source === "demo" ? windows : recordedWindows).map(([duration, label]) => <button key={duration} aria-pressed={duration === hours} onClick={() => setHours(duration)}>{label}</button>)}
      </div></div>
    </div>
    {source === "recorded" && <div className="ba-record-controls">
      <label>Bus profile <select value={profile} onChange={e => setChoice({ deviceId, profile: e.target.value })}>
        {[...new Set(["auto", ...(recorded?.profiles ?? []), profile])].map(p => <option value={p} key={p}>{profileName(p)}</option>)}
      </select></label>
      <button className="ba-refresh" onClick={retry}><RefreshCw size={14} /> Refresh recording</button>
      {recorded && recorded.conflicts > 0 && <span>{number(recorded.conflicts, 0)} conflicting IDs excluded across the DBC library</span>}
    </div>}
    {data && hasReadings ? <>
      <div className="ba-metadata"><span><CalendarDays size={14} />
        {dateTime.format(data.start_ms)} – {dateTime.format(data.end_ms)}</span>
        <span className="ba-origin">{source === "demo" ? "Synthetic demo data"
          : `${deviceId} · ${profileName(resolvedProfile)}`}</span></div>
      <div className="ba-kpis">
        <MetricCard data={data} metric="soc" title={source === "recorded" && resolvedProfile === "system" ? "Mean string charge" : "State of charge"} unit="%" digits={1} mode="last" icon={BatteryMedium} color="mint" />
        <MetricCard data={data} metric="sohc" title="Capacity health" unit="%" digits={1} mode="last" icon={HeartPulse} color="lilac" />
        <MetricCard data={data} metric="tempMax" title={source === "recorded" && resolvedProfile === "system" ? "Peak module temperature" : "Peak cell temperature"} unit="°C" digits={1} mode="peak" icon={Thermometer} color="warm" />
        <MetricCard data={data} metric="cellSpreadMv" title="Cell voltage spread" unit="mV" digits={1} mode="last" icon={Waves} color="sky" />
      </div>
      <Trends data={data} profile={source === "demo" ? "demo" : resolvedProfile} bucketMs={recorded?.bucket_ms} />
    </> : source === "recorded" && <section className="ba-card ba-status" role={result?.error ? "alert" : "status"}>
      {result?.error ? <><Database size={28} /><h2>Recording unavailable</h2><p>{result.error}</p><button onClick={retry}>Try again</button></>
        : !recorded ? <><Gauge size={28} /><h2>Loading recorded CAN data…</h2></>
        : <><BatteryCharging size={28} /><h2>No decoded battery readings</h2>
          <p>Check the selected device and bus profile. CAN data shows saved frames, loaded DBC files and conflicting definitions.</p>
          <button onClick={() => setSource("demo")}>Open demo recording</button></>}
    </section>}
    <SignalNotes source={source} recorded={recorded} />
  </div>;
});

export default function BatteryAnalyticsPage() {
  const { deviceId } = useTelemetry();
  return <BatteryWorkbench deviceId={deviceId} />;
}
