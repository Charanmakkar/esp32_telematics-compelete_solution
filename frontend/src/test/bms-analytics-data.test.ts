import { describe, expect, it } from "vitest";
import {
  getDemoDataset, getInsights, normalizeRecorded, projectSoc,
  type BmsDataset, type RecordedBmsHistory,
} from "../analytics/bmsData";

const minute = 60_000;
const hour = 60 * minute;

describe("BMS demo capture", () => {
  it("retains fixed windows, a complete last cell scan and simultaneous extrema", () => {
    const week = getDemoDataset(7 * 24 * hour);
    const session = getDemoDataset(hour);
    expect(week.series.soc).toHaveLength(2017);
    expect(session.series.soc).toEqual(week.series.soc?.slice(-13));
    expect(session.end_ms).toBe(week.end_ms);
    expect(session.cells).toHaveLength(96);
    const volts = session.cells.map((cell) => cell.voltage!);
    expect(Math.min(...volts)).toBe(session.series.cellMin?.at(-1)?.value);
    expect(Math.max(...volts)).toBe(session.series.cellMax?.at(-1)?.value);
    expect(session.series.cellSpreadMv?.at(-1)?.value).toBeCloseTo((Math.max(...volts) - Math.min(...volts)) * 1000);
    expect(getInsights(session).map((i) => i.kind)).toEqual(["forecast", "thermal", "cells", "power"]);
    expect(projectSoc(session)?.projected).toBeLessThan(session.series.soc!.at(-1)!.value!);
  });
  it("keeps synthetic current direction, pack energy and available limits consistent with the SOx capture", () => {
    const data = getDemoDataset(7 * 24 * hour);
    const series = data.series;
    for (let i = 1; i < series.soc!.length; i++) {
      const delta = series.soc![i].value! - series.soc![i - 1].value!;
      const amps = series.currentA![i].value!;
      if (Math.abs(delta) > 0.11) expect(Math.sign(amps)).toBe(Math.sign(delta));
      const magnitudeKw = Math.abs(amps) * series.voltageV![i].value! / 1000;
      expect(magnitudeKw).toBeLessThanOrEqual(series[amps < 0 ? "dischargeKw" : "chargeKw"]![i].value!);
      expect(series.energyKwh![i].value!).toBeCloseTo(series.soc![i].value! * 53.3 / 100, 1);
    }
  });
});

describe("recorded BMS series", () => {
  it("retains original sample times, missing buckets, zero readings and explicit invalid values", () => {
    const history: RecordedBmsHistory = {
      start_ms: 0, end_ms: 40, bucket_ms: 10, profile: "hva", profiles: ["hva"],
      boot_id: "boot", cells: [], sources: {}, sampled_frames: 4, conflicts: 0,
      points: [
        { time: 0, observed: { soc: 2, tempMin: 7 }, soc: 40, tempMin: 0 },
        { time: 10, observed: { tempMax: 14 }, tempMax: 18 },
        { time: 20, observed: { soc: 22 }, soc: 39 },
        { time: 30, observed: { soc: 33 }, soc: null },
      ],
    };
    const { series } = normalizeRecorded(history);
    expect(series.soc).toEqual([
      { timestamp_ms: 2, value: 40 }, { timestamp_ms: 10, value: null },
      { timestamp_ms: 22, value: 39 }, { timestamp_ms: 33, value: null },
    ]);
    expect(series.tempMin).toEqual([{ timestamp_ms: 7, value: 0 }]);
    expect(series.tempSpread).toBeUndefined();
  });
});

describe("short-horizon SOC projection", () => {
  function capture(values: (number | null)[], end = 60 * minute): BmsDataset {
    const soc = values.map((value, i) => ({ timestamp_ms: i * 5 * minute, value }));
    return { source: "recorded", start_ms: 0, end_ms: end, cells: [], series: { soc } };
  }
  const charge = Array.from({ length: 13 }, (_, i) => 40 + i);
  it("extrapolates a continuous recent trend to 15 minutes after the recording", () => {
    expect(projectSoc(capture(charge))).toMatchObject({ projected: 55, ratePerHour: 12, minutes: 60 });
    expect(projectSoc(capture(charge, 65 * minute))?.projected).toBeCloseTo(56);
  });
  it("withholds extrapolation for stale, missing, charging-to-rest and out-of-range series", () => {
    expect(projectSoc(capture(charge, 70 * minute))).toBeNull();
    expect(projectSoc(capture([40, 41, null, ...charge.slice(3)]))).toBeNull();
    expect(projectSoc(capture([...charge.slice(0, 10), 49, 49, 49]))).toBeNull();
    expect(projectSoc(capture([...charge.slice(0, 10), 46, 47, 48]))).toBeNull();
    expect(projectSoc(capture(charge.map((v) => v + 48)))).toBeNull();
  });
  it("withholds after a known current reversal, an invalid SOC or a long time gap", () => {
    const data = capture(charge);
    data.chargingCurrentIsPositive = true;
    data.series.currentA = [{ timestamp_ms: data.end_ms, value: -15 }];
    expect(projectSoc(data)).toBeNull();
    data.chargingCurrentIsPositive = false; // No sign convention confirmed for this profile.
    expect(projectSoc(data)?.projected).toBe(55);
    data.series.soc = data.series.soc!.filter((_, i) => i < 3 || i > 6);
    expect(projectSoc(data)).toBeNull();
    expect(projectSoc(capture([...charge.slice(0, 12), null]))).toBeNull();
  });
  it("holds the forecast when recent same-time recorded pack voltage and current both read zero", () => {
    const data = capture(charge);
    data.series.currentA = [{ timestamp_ms: data.end_ms, value: 0 }];
    data.series.voltageV = [{ timestamp_ms: data.end_ms, value: 0 }];
    expect(projectSoc(data)).toBeNull();
    expect(getInsights(data).map((i) => i.kind)).toEqual(["packState"]);

    data.series.voltageV[0].timestamp_ms--;
    expect(getInsights(data)[0].kind).toBe("forecast");
    data.series.voltageV[0].timestamp_ms = data.series.currentA[0].timestamp_ms = data.end_ms - 6 * minute;
    expect(getInsights(data)[0].kind).toBe("forecast");
    data.series.voltageV[0].timestamp_ms = data.series.currentA[0].timestamp_ms = data.end_ms;
    data.series.voltageV[0].value = null;
    expect(getInsights(data)[0].kind).toBe("forecast");
    data.series.voltageV[0].value = 0;
    data.source = "demo";
    expect(getInsights(data)[0].kind).toBe("forecast");
  });
});

describe("power limit interpretation", () => {
  it("relates limits only to matching temperature observations and never substitutes an ampere limit for kW", () => {
    const data: BmsDataset = { source: "recorded", start_ms: 0, end_ms: 10, cells: [], series: {
      dischargeLimitA: [{ timestamp_ms: 5, value: 90 }],
      tempMax: [{ timestamp_ms: 5, value: 48 }],
    } };
    expect(getInsights(data).some((insight) => insight.kind === "power")).toBe(false);
    data.series.dischargeKw = [{ timestamp_ms: 4, value: 20 }, { timestamp_ms: 10, value: 32 }];
    expect(getInsights(data).find((i) => i.kind === "power")?.detail).not.toContain("°C");
    data.series.tempMax![0].timestamp_ms = 4;
    expect(getInsights(data).find((i) => i.kind === "power")?.detail).toContain("48.0 °C");
  });
});
