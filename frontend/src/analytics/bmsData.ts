import demo from "./demo-cycle.json";

const metrics = [
  "soc", "userSoc", "sohc", "sohr", "energyKwh", "dischargeKw", "chargeKw",
  "currentA", "voltageV", "chargeLimitA", "dischargeLimitA", "tempMin", "tempAvg", "tempMax", "tempSpread",
  "cellMin", "cellAvg", "cellMax", "cellSpreadMv",
] as const;

export type Metric = (typeof metrics)[number];
export type BmsPoint = { timestamp_ms: number; value: number | null };
type BmsSeries = Partial<Record<Metric, BmsPoint[]>>;
export type BmsDataset = {
  source: "demo" | "recorded";
  start_ms: number;
  end_ms: number;
  chargingCurrentIsPositive?: boolean;
  series: BmsSeries;
  cells: { index: number; voltage: number | null; time: number }[];
};
export type RecordedBmsHistory = {
  start_ms: number;
  end_ms: number;
  bucket_ms: number;
  profile: string | null;
  profiles: string[];
  boot_id: string | null;
  points: (Partial<Record<Metric, number | null>> & {
    time: number;
    observed: Partial<Record<Metric, number>>;
  })[];
  cells: BmsDataset["cells"];
  sources: Record<string, string>;
  sampled_frames: number;
  conflicts: number;
};

function append(series: BmsSeries, metric: Metric, time: number, value: number | null) {
  (series[metric] ??= []).push({ timestamp_ms: time, value });
}

export function getDemoDataset(windowMs: number): BmsDataset {
  const captureStart = Date.parse(demo.start_utc);
  const end = captureStart + (demo.samples.length - 1) * demo.interval_ms;
  const start = Math.max(captureStart, end - windowMs);
  const series: BmsSeries = {};
  const columns = demo.columns as Metric[];
  const first = Math.ceil((start - captureStart) / demo.interval_ms);
  const cellLo = columns.indexOf("cellMin"), cellHi = columns.indexOf("cellMax");
  const tempLo = columns.indexOf("tempMin"), tempHi = columns.indexOf("tempMax");
  for (let index = first; index < demo.samples.length; index++) {
    const time = captureStart + index * demo.interval_ms;
    const row = demo.samples[index];
    columns.forEach((metric, col) => append(series, metric, time, row[col]));
    append(series, "cellSpreadMv", time, Math.round((row[cellHi] - row[cellLo]) * 1000));
    append(series, "tempSpread", time, row[tempHi] - row[tempLo]);
  }
  return {
    source: "demo", start_ms: start, end_ms: end, chargingCurrentIsPositive: true, series,
    cells: demo.final_cell_volts.map((voltage, i) => ({ index: i + 1, voltage, time: end })),
  };
}

export function normalizeRecorded(history: RecordedBmsHistory): BmsDataset {
  const series: BmsSeries = {};
  const previousBucket: Partial<Record<Metric, number>> = {};
  for (const row of history.points) {
    for (const key of metrics) {
      const observed = row.observed[key];
      if (observed === undefined || !Number.isFinite(observed)) continue;
      const previous = previousBucket[key];
      if (previous !== undefined && row.time > previous + history.bucket_ms) {
        // A missing bucket breaks the trace for this signal only.
        append(series, key, previous + history.bucket_ms, null);
      }
      const value = row[key];
      append(series, key, observed, typeof value === "number" && Number.isFinite(value) ? value : null);
      previousBucket[key] = row.time;
    }
  }
  return {
    source: "recorded", start_ms: history.start_ms, end_ms: history.end_ms,
    chargingCurrentIsPositive: history.profile === "hva", series, cells: history.cells,
  };
}

const MINUTE = 60_000;
type ValidPoint = { timestamp_ms: number; value: number };
function valid(p: BmsPoint): p is ValidPoint {
  return p.value !== null && Number.isFinite(p.value);
}

function hasRecentZeroPair(data: BmsDataset): boolean {
  const voltage = data.series.voltageV?.at(-1);
  const current = data.series.currentA?.at(-1);
  return data.source === "recorded" && voltage?.value === 0 && current?.value === 0
    && voltage.timestamp_ms === current.timestamp_ms
    && voltage.timestamp_ms >= data.end_ms - 5 * MINUTE && voltage.timestamp_ms <= data.end_ms;
}

/**
 * Fit the recent SOC trend in percentage points per minute. Conditions here
 * describe the evidence needed to extrapolate, not the pack's operating limits.
 */
export function projectSoc(data: BmsDataset) {
  if (hasRecentZeroPair(data)) return null;
  const lookback = data.end_ms - 60 * MINUTE;
  const points = (data.series.soc ?? []).filter((p) => p.timestamp_ms >= lookback);
  if (points.length < 5 || !points.every(valid)) return null;
  if (points.some(p => p.value < 0 || p.value > 100 || p.timestamp_ms > data.end_ms)) return null;
  const first = points[0], last = points[points.length - 1];
  const minutes = (last.timestamp_ms - first.timestamp_ms) / MINUTE;
  if (minutes < 30 || data.end_ms - last.timestamp_ms > 5 * MINUTE) return null;
  const change = last.value - first.value;
  if (Math.abs(change) < 1) return null;
  // HVA explicitly defines positive as charging. A recent rest or reversal
  // in pack current can predate the corresponding change in the SOC estimate.
  const current = data.series.currentA?.at(-1);
  if (data.chargingCurrentIsPositive && current && data.end_ms - current.timestamp_ms <= 5 * MINUTE
      && (current.value === null || current.value * change <= 0)) return null;

  const times = points.map((p) => (p.timestamp_ms - first.timestamp_ms) / MINUTE);
  for (let i = 1; i < points.length; i++) {
    const step = points[i].value - points[i - 1].value;
    const elapsed = times[i] - times[i - 1];
    if (elapsed <= 0 || elapsed > 15 || Math.sign(change) * step < -0.4) return null;
  }
  const meanTime = times.reduce((sum, n) => sum + n, 0) / points.length;
  const meanSoc = points.reduce((sum, p) => sum + p.value, 0) / points.length;
  let covariance = 0, timeVariance = 0, socVariance = 0;
  points.forEach((p, i) => {
    const dt = times[i] - meanTime, ds = p.value - meanSoc;
    covariance += dt * ds;
    timeVariance += dt * dt;
    socVariance += ds * ds;
  });
  const slope = covariance / timeVariance;
  const fit = covariance ** 2 / (timeVariance * socVariance);
  // A recent plateau can hide behind an excellent full-window fit.
  const tail = points.reduce((prior, p) => p.timestamp_ms <= last.timestamp_ms - 15 * MINUTE ? p : prior, first);
  const tailRate = (last.value - tail.value) / ((last.timestamp_ms - tail.timestamp_ms) / MINUTE);
  if (fit < 0.92 || tailRate / slope < 0.5 || tailRate / slope > 1.5) return null;
  const horizon = 15 + (data.end_ms - last.timestamp_ms) / MINUTE;
  const projected = last.value + horizon * slope;
  if (projected < 0 || projected > 100) return null;
  return { projected, ratePerHour: slope * 60, minutes: Math.round(minutes), samples: points.length };
}

export type BmsInsight = {
  kind: "forecast" | "thermal" | "cells" | "power" | "packState";
  title: string;
  detail: string;
  action: string;
  tone: "info" | "watch";
};

function spreadInsight(points: BmsPoint[], kind: "thermal" | "cells"): BmsInsight | null {
  const values = points.filter(valid).map((p) => p.value).sort((a, b) => a - b);
  if (!values.length) return null;
  const n = values.length, middle = Math.floor(n / 2);
  const median = (values[middle] + values[Math.floor((n - 1) / 2)]) / 2;
  const max = values[n - 1], thermal = kind === "thermal";
  const unit = thermal ? "°C" : "mV";
  const label = thermal ? "Sensor temperature" : "Cell voltage";
  // This is a change relative to the selected pack history, not a fault threshold.
  const widened = n >= 5 && max > 1.5 * median && max - median >= (thermal ? 2 : 5);
  const peak = Number(max.toFixed(1));
  return {
    kind,
    title: `${label} spread ${widened ? "widened" : `reached ${peak} ${unit}`}`,
    detail: n > 1
      ? `Paired high and low readings were up to ${peak} ${unit} apart. The median difference was ${Number(median.toFixed(1))} ${unit}.`
      : `One paired high and low reading differed by ${peak} ${unit}.`,
    action: thermal
      ? "Compare the warmest sensors under a similar load and check whether the gradient persists during cooldown."
      : "Compare the spread at similar SOC after the load settles. Check whether the same cell repeatedly reads lowest.",
    tone: widened ? "watch" : "info",
  };
}

export function getInsights(data: BmsDataset): BmsInsight[] {
  const insights: BmsInsight[] = [];
  if (hasRecentZeroPair(data)) {
    insights.push({
      kind: "packState", tone: "watch", title: "Confirm the pack state",
      detail: "The latest voltage and current readings share a timestamp and report 0 V and 0 A. The SOC projection is on hold.",
      action: "Check the BMS operating state at that timestamp before interpreting the charge and health estimates.",
    });
  } else if (data.series.soc?.some(valid)) {
    const projection = projectSoc(data);
    insights.push(projection ? {
      kind: "forecast", tone: "info",
      title: `Projected SOC of ${projection.projected.toFixed(1)}% at +15 min`,
      detail: `SOC ${projection.ratePerHour < 0 ? "fell" : "rose"} at ${Math.abs(projection.ratePerHour).toFixed(1)} percentage points per hour over the last ${projection.minutes} minutes of readings.`,
      action: "This estimate starts at capture end and assumes the recent trend continues. Recheck after a load change.",
    } : {
      kind: "forecast", tone: "info", title: "SOC projection on hold",
      detail: "A 15-minute estimate needs a consistent SOC slope across at least 30 minutes of recent readings and a compatible current direction when available.",
      action: "Review the last hour for data gaps, rest periods or a switch between charging and discharging.",
    });
  }
  for (const [key, kind] of [["tempSpread", "thermal"], ["cellSpreadMv", "cells"]] as const) {
    const insight = spreadInsight(data.series[key] ?? [], kind);
    if (insight) insights.push(insight);
  }
  const power = (data.series.dischargeKw ?? []).filter(valid);
  if (power.length) {
    const low = power.reduce((lowest, p) => p.value < lowest.value ? p : lowest);
    const highest = power.reduce((max, p) => Math.max(max, p.value), -Infinity);
    const temp = data.series.tempMax?.find((p) => p.timestamp_ms === low.timestamp_ms)?.value;
    const coincidence = temp == null ? "" : ` At the lowest limit, the hottest reading with the same timestamp was ${temp.toFixed(1)} °C.`;
    insights.push({
      kind: "power", tone: "info", title: "Discharge power availability",
      detail: low.value === highest ? `The observed discharge limit was ${low.value.toFixed(1)} kW.`
        : `The BMS reported discharge limits from ${low.value.toFixed(1)} to ${highest.toFixed(1)} kW.${coincidence}`,
      action: "Compare the lowest limit with SOC and temperature at the same time to investigate changes in available power.",
    });
  }
  return insights;
}
