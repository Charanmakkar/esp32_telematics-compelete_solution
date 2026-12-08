import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { Activity, BatteryMedium } from "lucide-react";
import "./bmsAnalyticsCharts.css";

export type BmsTrendPoint = { timestamp_ms: number; value: number | null };
export type BmsTrendSeries = {
  label: string;
  color: string;
  points: readonly BmsTrendPoint[];
  dashed?: boolean;
};

type Reading = { timestamp_ms: number; value: number };
type TrendProps = {
  series: readonly BmsTrendSeries[];
  unit: string;
  label: string;
  height?: number;
  range?: readonly [number, number];
  maxGapMs?: number;
};

const formatValue = new Intl.NumberFormat(undefined, { maximumFractionDigits: 3 });
const clock = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const shortDate = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const dateAndTime = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "medium" });
const minute = 60_000;
const hour = 60 * minute;
const day = 24 * hour;

function makeSegments(points: readonly BmsTrendPoint[], range: TrendProps["range"], maxGapMs?: number) {
  const ordered = points.filter(({ timestamp_ms }) => Number.isFinite(timestamp_ms)
    && (!range || (timestamp_ms >= range[0] && timestamp_ms <= range[1])))
    .sort((a, b) => a.timestamp_ms - b.timestamp_ms);
  const intervals = ordered.slice(1).map((point, i) => point.timestamp_ms - ordered[i].timestamp_ms)
    .filter((delta) => delta > 0).sort((a, b) => a - b);
  const cadence = intervals[Math.floor((intervals.length - 1) / 2)];
  const gap = maxGapMs ?? (cadence ? cadence * 3 : Infinity);
  const segments: Reading[][] = [];
  let segment: Reading[] = [];
  for (const point of ordered) {
    if (point.value === null || !Number.isFinite(point.value)) {
      segment = [];
      continue;
    }
    if (segment.length && point.timestamp_ms - segment[segment.length - 1].timestamp_ms > gap) segment = [];
    if (!segment.length) segments.push(segment);
    segment.push({ timestamp_ms: point.timestamp_ms, value: point.value });
  }
  return segments;
}

function yScale(low: number, high: number, unit: string) {
  // Flat traces still need a readable axis. Voltage retains millivolt precision.
  const minSpan = unit === "V" ? 0.004 : 1;
  const span = Math.max(minSpan, high - low);
  const magnitude = 10 ** Math.floor(Math.log10(span / 4));
  const step = magnitude * ([1, 2, 2.5, 5, 10].find((factor) => factor * magnitude >= span / 4) ?? 10);
  const padding = (span - (high - low)) / 2;
  let bottom = Math.floor((low - padding) / step) * step;
  let top = Math.ceil((high + padding) / step) * step;
  if (unit === "%" && low >= 0 && high <= 100) {
    bottom = Math.max(0, bottom);
    top = Math.min(100, top);
  }
  const ticks: number[] = [];
  for (let tick = bottom; tick <= top + step / 100; tick += step) ticks.push(Number(tick.toPrecision(12)));
  return { bottom, top, ticks };
}

function timeTicks(start: number, end: number, width: number) {
  const target = Math.max(2, Math.min(8, Math.floor(width / 83)));
  const steps = [1000, 5000, 15000, 30000, minute, 5 * minute, 15 * minute, 30 * minute, hour,
    2 * hour, 3 * hour, 6 * hour, 12 * hour, day, 2 * day, 7 * day, 14 * day, 30 * day];
  const step = steps.find((value) => value >= (end - start) / target) ?? Math.ceil((end - start) / target);
  const ticks: number[] = [];
  // Anchor clock ticks to local midnight, including in fractional-offset time zones.
  const offset = -new Date(start).getTimezoneOffset() * minute;
  for (let t = Math.ceil((start + offset) / step) * step - offset; t <= end; t += step) ticks.push(t);
  if (ticks.length < 2) return [start, end];
  return ticks;
}

function formatTick(timestamp: number, interval: number) {
  if (interval >= day) return shortDate.format(timestamp);
  if (interval < minute) return new Date(timestamp).toLocaleTimeString(undefined, { hourCycle: "h23" });
  if (interval >= 6 * hour) return shortDate.format(timestamp) + " " + clock.format(timestamp);
  return clock.format(timestamp);
}

function nearest(times: number[], timestamp: number) {
  let start = 0;
  let end = times.length - 1;
  while (start < end) {
    const middle = Math.floor((start + end) / 2);
    if (times[middle] < timestamp) start = middle + 1;
    else end = middle;
  }
  return start > 0 && timestamp - times[start - 1] < times[start] - timestamp ? start - 1 : start;
}

export function BmsTrendChart({ series, unit, label, height = 248, range, maxGapMs }: TrendProps) {
  const id = useId();
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [hidden, setHidden] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  useLayoutEffect(() => {
    const node = frame.current;
    if (!node) return;
    const update = () => {
      const measured = Math.round(node.getBoundingClientRect().width);
      if (measured > 0) setWidth(measured);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const traces = useMemo(() => series.map((item) => {
    const segments = makeSegments(item.points, range, maxGapMs);
    const readings = new Map(segments.flat().map((p) => [p.timestamp_ms, p.value]));
    return { ...item, segments, readings };
  }), [series, range, maxGapMs]);
  // Moving the cursor on a week of samples only updates the guide and reading labels.
  const { shown, filtered, times, scale, start, end, left, right, top, bottom, x, y, ticks, paths } = useMemo(() => {
    const present = traces.filter((trace) => trace.readings.size);
    const filtered = present.filter((trace) => !hidden.includes(trace.label));
    const shown = filtered.length ? filtered : present;
    const times = [...new Set(shown.flatMap((trace) => [...trace.readings.keys()]))].sort((a, b) => a - b);
    let low = Infinity;
    let high = -Infinity;
    for (const trace of shown) {
      for (const value of trace.readings.values()) {
        low = Math.min(low, value);
        high = Math.max(high, value);
      }
    }
    let start = range?.[0] ?? times[0];
    let end = range?.[1] ?? times[times.length - 1];
    if (start === end) { start -= minute; end += minute; }
    const scale = times.length ? yScale(low, high, unit) : { bottom: 0, top: 1, ticks: [] };
    const left = Math.max(29, ...scale.ticks.map((t) => formatValue.format(t).length * 6.8 + 11));
    const right = width - 12;
    const top = 9;
    const bottom = height - 27;
    const x = (t: number) => left + (t - start) / (end - start) * (right - left);
    const y = (value: number) => bottom - (value - scale.bottom) / (scale.top - scale.bottom) * (bottom - top);
    const ticks = times.length ? timeTicks(start, end, right - left) : [];
    const paths = shown.map((trace, index) => <g key={trace.label}>
      {trace.segments.map((segment, j) => {
        const first = segment[0];
        const last = segment[segment.length - 1];
        if (segment.length === 1) return <circle key={j} cx={x(first.timestamp_ms)} cy={y(first.value)} r="3" fill={trace.color} />;
        const path = segment.map((p, i) => `${i ? "L" : "M"}${x(p.timestamp_ms).toFixed(2)},${y(p.value).toFixed(2)}`).join(" ");
        return <g key={j}>
          {index === 0 && <path d={`${path} L${x(last.timestamp_ms)},${bottom} L${x(first.timestamp_ms)},${bottom} Z`} fill={`url(#${id})`} />}
          <path d={path} fill="none" stroke={trace.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"
            strokeDasharray={trace.dashed ? "6 5" : undefined} />
          {j === trace.segments.length - 1 && <circle cx={x(last.timestamp_ms)} cy={y(last.value)} r="3.4" fill={trace.color}
            stroke="var(--surface)" strokeWidth="1.6" />}
        </g>;
      })}
    </g>);
    return { shown, filtered, times, scale, start, end, left, right, top, bottom, x, y, ticks, paths };
  }, [traces, hidden, range, unit, width, height, id]);
  const tickInterval = ticks[1] - ticks[0];
  const active = cursor === null || !times.includes(cursor) ? null : cursor;
  const activeIndex = active === null ? times.length - 1 : times.indexOf(active);
  const rows = active === null ? [] : shown.flatMap((trace) => {
    const value = trace.readings.get(active);
    return value === undefined ? [] : [{ label: trace.label, color: trace.color, value }];
  });

  function inspect(event: PointerEvent<HTMLDivElement>) {
    if (!times.length) return;
    const position = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const timestamp = start + Math.max(0, Math.min(1, (position - left) / (right - left))) * (end - start);
    setCursor(times[nearest(times, timestamp)]);
  }
  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    let index = activeIndex;
    if (event.key === "ArrowLeft") index--;
    else if (event.key === "ArrowRight") index++;
    else if (event.key === "Home") index = 0;
    else if (event.key === "End") index = times.length - 1;
    else if (event.key === "Escape") { setCursor(null); return; }
    else return;
    event.preventDefault();
    setCursor(times[Math.max(0, Math.min(times.length - 1, index))]);
  }

  return <div className="bms-trend-viz" ref={frame}>
    <div className="bms-viz-legend">
      {traces.map((trace) => {
        const visible = shown.includes(trace);
        return <button type="button" key={trace.label} aria-pressed={visible}
          disabled={!trace.readings.size || (visible && shown.length === 1)}
          title={trace.readings.size ? trace.label : `${trace.label} · no readings`}
          onClick={() => {
            const previous = filtered.length ? hidden : [];
            setHidden(visible ? [...previous, trace.label] : previous.filter((key) => key !== trace.label));
            setCursor(null);
          }}>
          <span className={trace.dashed ? "dashed" : ""} style={{ borderColor: trace.color }} />
          {trace.label}
        </button>;
      })}
      <span className="bms-viz-unit">{unit}</span>
    </div>
    {!times.length ? <div className="bms-viz-empty" style={{ height }}><Activity size={22} />No readings in this time window</div>
      : <div className="bms-viz-plot" style={{ height }} role="slider" tabIndex={0}
        aria-label={`${label}. Use left and right arrows to inspect readings.`}
        aria-valuemin={0} aria-valuemax={times.length - 1} aria-valuenow={activeIndex}
        aria-valuetext={active === null ? dateAndTime.format(times[activeIndex]) : [dateAndTime.format(active),
          ...rows.map((row) => `${row.label} ${formatValue.format(row.value)} ${unit}`)].join(", ")}
        onFocus={() => setCursor((value) => value !== null && times.includes(value) ? value : times[times.length - 1])}
        onBlur={() => setCursor(null)} onKeyDown={navigate}
        onPointerMove={inspect} onPointerDown={inspect}
        onPointerLeave={(event) => { if (event.pointerType === "mouse") setCursor(null); }}>
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={shown[0].color} stopOpacity=".24" />
            <stop offset="100%" stopColor={shown[0].color} stopOpacity=".012" />
          </linearGradient></defs>
          {scale.ticks.map((tick) => <g key={tick}>
            <line x1={left} x2={right} y1={y(tick)} y2={y(tick)} className="bms-viz-grid" />
            <text x={left - 9} y={y(tick)} dy="0.32em" textAnchor="end">{formatValue.format(tick)}</text>
          </g>)}
          {ticks.map((tick) => {
            const axisText = formatTick(tick, tickInterval);
            const halfLabel = axisText.length * 3.4;
            const labelX = Math.max(halfLabel, Math.min(width - halfLabel, x(tick)));
            return <text key={tick} x={labelX} y={height - 6} textAnchor="middle">{axisText}</text>;
          })}
          {paths}
          {active !== null && <g>
            <line x1={x(active)} x2={x(active)} y1={top} y2={bottom} className="bms-viz-guide" />
            {rows.map((row) => <circle key={row.label} cx={x(active)} cy={y(row.value)} r="4.2"
              fill={row.color} stroke="var(--surface)" strokeWidth="2" />)}
          </g>}
        </svg>
        {active !== null && <div className="bms-viz-tip" aria-hidden="true" style={{
          left: x(active) > width / 2 ? undefined : Math.min(x(active) + 9, width / 2),
          right: x(active) > width / 2 ? Math.min(width - x(active) + 9, width / 2) : undefined,
        }}>
          <time>{dateAndTime.format(active)}</time>
          {rows.map((row) => <div key={row.label}><span style={{ background: row.color }} />
            {row.label}<strong>{formatValue.format(row.value)} {unit}</strong></div>)}
        </div>}
      </div>}
  </div>;
}

export type BmsCellReading = { index: number; voltage: number | null };

export function BmsCellChart({ cells }: { cells: readonly BmsCellReading[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const buttons = useRef(new Map<number, HTMLButtonElement>());
  const sorted = useMemo(() => [...cells].sort((a, b) => a.index - b.index), [cells]);
  const values = sorted.map((cell) => cell.voltage).filter((v): v is number => v !== null && Number.isFinite(v));
  if (!values.length) return <div className="bms-viz-empty"><BatteryMedium size={23} />No individual cell voltages in this window</div>;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const current = sorted.find((cell) => cell.index === selected) ?? sorted.find((cell) => Number.isFinite(cell.voltage))!;
  function move(event: KeyboardEvent<HTMLButtonElement>, position: number) {
    let next = position;
    if (event.key === "ArrowLeft") next--;
    else if (event.key === "ArrowRight") next++;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = sorted.length - 1;
    else return;
    event.preventDefault();
    buttons.current.get(sorted[Math.max(0, Math.min(next, sorted.length - 1))].index)?.focus();
  }
  return <div className="bms-cell-viz">
    <div className="bms-cell-viz-scale"><span>Cell voltage</span>
      <b>{min.toFixed(3)} V</b><i aria-hidden="true" /><b>{max.toFixed(3)} V</b>
    </div>
    <div role="group" aria-label="Cell voltage map. Use the arrow keys to inspect cells." className="bms-cell-viz-grid">
      {sorted.map((cell, i) => {
        const valid = cell.voltage !== null && Number.isFinite(cell.voltage);
        const level = valid && max !== min ? ((cell.voltage! - min) / (max - min)) * 100 : 50;
        const value = valid ? `${cell.voltage!.toFixed(3)} V` : "No reading";
        return <button type="button" key={cell.index} style={{ "--level": `${level}%` } as CSSProperties}
          data-missing={!valid || undefined} aria-pressed={cell.index === current.index} tabIndex={cell.index === current.index ? 0 : -1}
          title={`Cell ${cell.index} · ${value}`} aria-label={`Cell ${cell.index}, ${value}`}
          ref={(element) => { if (element) buttons.current.set(cell.index, element); else buttons.current.delete(cell.index); }}
          onFocus={() => setSelected(cell.index)} onClick={() => setSelected(cell.index)} onKeyDown={(event) => move(event, i)}>
          {String(cell.index).padStart(2, "0")}
        </button>;
      })}
    </div>
    <div className="bms-cell-detail" aria-live="polite"><BatteryMedium size={17} />
      <span>Cell {String(current.index).padStart(2, "0")}</span>
      <strong>{current.voltage !== null && Number.isFinite(current.voltage) ? current.voltage.toFixed(3) + " V" : "No reading"}</strong>
    </div>
  </div>;
}
