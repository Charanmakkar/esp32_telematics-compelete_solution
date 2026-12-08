"""Sample persisted CAN frames on server receipt time using the active DBC library."""

import math
import re
from dataclasses import dataclass
from datetime import datetime, timedelta

import cantools
from sqlalchemy import Integer, cast, func, literal_column, select, tuple_

from app.core.security import utcnow
from app.database.models import CanFrame, CanLatest

EPOCH = datetime(1970, 1, 1)
MS = timedelta(milliseconds=1)

# Earlier messages take precedence for the whole selected window. This keeps
# a series on one reported quantity even if a redundant broadcast drops out.
HVA = {
    "BATT_packSOC": {
        "soc": "BATT_packSOC",
        "userSoc": "BATT_packUserSOC",
        "energyKwh": "BATT_packEnergyRemainingDch",
    },
    "BATT_packSOX2": {"sohc": "BATT_packSOHC", "sohr": "BATT_packSOHR"},
    "BATT_packPwrAvailable": {
        "dischargeKw": "BATT_pwrPackDchLimitCont",
        "chargeKw": "BATT_pwrPackChgLimitCont",
    },
    "BATT_packMinMax": {
        "tempMin": "BATT_tThermMin",
        "tempMax": "BATT_tThermMax",
        "cellMin": "BATT_vBrickMin",
        "cellMax": "BATT_vBrickMax",
    },
    "BATT_packHvStatus": {"currentA": "BATT_iPack", "voltageV": "BATT_vPack"},
    "BMS_VCU_03": {"soc": "BMS_SoC"},
    "BMS_VCU_INV_DCDC_01": {"currentA": "BMS_Current", "voltageV": "BMS_Voltage"},
    "BMS_VCU_DCDC_06": {"cellMin": "BMS_CellMinVoltage", "cellMax": "BMS_CellMaxVoltage"},
    "BMS_VCU_Therm_01": {"tempMin": "BMS_HvBattCellMinT", "tempMax": "BMS_HvBattCellMaxT"},
    "BMS_VCU_02": {
        "dischargeLimitA": "BMS_MaxDisChgCurrLongTerm",
        "chargeLimitA": "BMS_MaxChgCurrLongTerm",
    },
}
SYSTEM = {
    "BATT_Sys_SOC": {"soc": "BATT_Sys_SOC_String_Avg", "energyKwh": "BATT_Sys_Energy_System"},
    "BATT_User_SOC": {"userSoc": "BATT_Sys_User_SOC_String_Avg"},
    "BATT_Sys_SOHC": {"sohc": "BATT_Sys_SOHC_Module_Avg"},
    "BATT_Sys_SOHR": {"sohr": "BATT_Sys_SOHR_Module_Avg"},
    "BATT_Sys_Temp_Module": {
        "tempMin": "BATT_Sys_Temp_Module_Min",
        "tempMax": "BATT_Sys_Temp_Module_Max",
        "tempAvg": "BATT_Sys_Temp_Module_Avg",
    },
    "BATT_Sys_Volt_Cell": {
        "cellMin": "BATT_Sys_Volt_Cell_Min",
        "cellMax": "BATT_Sys_Volt_Cell_Max",
        "cellAvg": "BATT_Sys_Volt_Cell_Avg",
    },
    "BATT_Sys_Volt_String": {"voltageV": "BATT_Sys_Volt_String_Avg"},
    "BATT_Current": {"currentA": "BATT_Current_System"},
    "BATT_Limits_Discharge": {"dischargeKw": "BATT_Limit_DschrgPwr_LongTerm"},
    "BATT_Limits_Regen": {"chargeKw": "BATT_Limit_RegenPwr_LongTerm"},
}
PACK = {
    "Data01": {
        "voltageV": "voltageLevel",
        "currentA": "current",
        "dischargeKw": "availableDischargePower",
        "chargeKw": "availableChargePower",
    },
    "Data02": {
        "soc": "fastUpdateSoc",
        "cellMin": "lowestCellVoltage",
        "cellMax": "highestCellVoltage",
    },
    "Data03": {
        "tempMin": "lowestCellTemperature",
        "tempMax": "highestCellTemperature",
        "tempAvg": "averageCellTemperature",
    },
    "Data08": {"cellAvg": "averageCellVoltage"},
    "Sohr": {"sohr": "packSOHR"},
}
POWER_FLAGS = {"dischargeKw": "BATT_Limit_DschrgPwr_V", "chargeKw": "BATT_Limit_RegenPwr_V"}


@dataclass
class SignalFrame:
    profile: str
    message: object
    filename: str
    metrics: dict
    priority: int = 0
    cells: bool = False


def catalog(database, info):
    if database is None:
        return {}
    if isinstance(database, dict):
        messages = database["messages"]
        filenames = database["sources"]
    else:
        messages = {(m.frame_id, m.is_extended_frame): m for m in database.messages}
        filenames = {}
    result = {}
    for key, msg in messages.items():
        filename = filenames.get(key) or (info or {}).get("filename", "")
        if msg.name in HVA:
            entry = SignalFrame("hva", msg, filename, HVA[msg.name], list(HVA).index(msg.name))
        elif msg.name in SYSTEM:
            entry = SignalFrame("system", msg, filename, SYSTEM[msg.name])
        elif msg.name == "BATT_cellVoltages":
            entry = SignalFrame("hva", msg, filename, {}, cells=True)
        else:
            # MULTI calls addresses 1–8 HVESP01_Data01_1, ..._8.
            match = re.fullmatch(
                r"(HVESP(\d{2}))_(Data0[1238]|Sohr|cellVoltage)(?:_([1-8]))?", msg.name
            )
            if not match:
                continue
            prefix, original_index, kind, address = match.groups()
            profile = f"HVESP{int(address or original_index):02d}"
            suffix = f"_{address}" if address else ""
            metrics = {k: prefix + "_" + v + suffix for k, v in PACK.get(kind, {}).items()}
            entry = SignalFrame(profile, msg, filename, metrics, cells=kind == "cellVoltage")
        # Nothing about the transmitter or scales is inferred from an arbitration ID alone.
        names = {s.name for s in msg.signals}
        entry.metrics = {k: v for k, v in entry.metrics.items() if v in names}
        if entry.metrics or entry.cells:
            result[key] = entry
    return result


def frame_values(entry, payload):
    try:
        return entry.message.decode(
            bytes.fromhex(payload["data"]),
            decode_choices=True,
            allow_truncated=False,
            allow_excess=False,
        )
    except (ValueError, cantools.database.errors.DecodeError):
        return {}


def physical_value(entry, values, metric, signal):
    value = values.get(signal)
    # For continuous signals the DBC's named choices are reserved states like
    # Init or SNA/Fault. cantools returns those as NamedSignalValue objects.
    if not isinstance(value, (int, float)) or not math.isfinite(value):
        return None
    definition = entry.message.get_signal_by_name(signal)
    if definition.minimum is not None and value < definition.minimum - 1e-8:
        return None
    if definition.maximum is not None and value > definition.maximum + 1e-8:
        return None
    if entry.profile == "system" and metric != "userSoc":
        flag = POWER_FLAGS.get(metric, signal + "_V")
        quality = values.get(flag)
        if quality != 0 and str(quality).casefold() != "valid":
            return None
    if metric.startswith("cell") and value <= 0:
        return None
    return round(value, 6)


def milli_time(value):
    return (value - EPOCH) // MS


def sql_millis(db):
    # DATETIME is naive UTC in both schemas. TIMESTAMPDIFF avoids applying the
    # server session's time zone to UTC. SQLite test rows may contain microseconds.
    received = CanFrame.received_at
    if db.bind.dialect.name == "sqlite":
        seconds = func.strftime("%s", func.substr(received, 1, 19))
        return cast(seconds, Integer) * 1000 + cast(func.substr(received, 21, 3), Integer)
    return func.timestampdiff(literal_column("MICROSECOND"), EPOCH, received) / 1000


def last_per_group(filters, groups):
    rank = func.row_number().over(
        partition_by=groups,
        order_by=(CanFrame.received_at.desc(), CanFrame.sequence.desc(), CanFrame.id.desc()),
    )
    ranked = select(CanFrame.id, rank.label("rank")).where(*filters).subquery()
    return select(CanFrame).join(ranked, ranked.c.id == CanFrame.id).where(ranked.c.rank == 1)


def sample_frames(db, filters, keys, start, width):
    if not keys:
        return []
    bucket = func.floor((sql_millis(db) - start) / width)
    # One representative for each message and bucket, independently of its bus
    # frequency. Only bounded representatives' JSON payloads enter Python.
    representatives = last_per_group(
        [*filters, tuple_(CanFrame.can_id, CanFrame.extended).in_(keys)],
        [bucket, CanFrame.can_id, CanFrame.extended],
    )
    return db.scalars(representatives).all()


def cell_snapshot(db, filters, channels, end):
    result = []
    for (can_id, extended), entry in channels.items():
        mux = next((s for s in entry.message.signals if s.is_multiplexer), None)
        if not mux or mux.start != 0 or mux.length != 8 or mux.byte_order != "little_endian":
            continue
        last_pages = last_per_group(
            [
                *filters,
                CanFrame.can_id == can_id,
                CanFrame.extended == extended,
                CanFrame.received_at >= EPOCH + (end - 120_000) * MS,
            ],
            [func.substr(CanFrame.payload["data"].as_string(), 1, 2)],
        )
        for row in db.scalars(last_pages):
            values = frame_values(entry, row.payload)
            for signal in values:
                match = re.fullmatch(r"(?:BATT|HVESP\d{2})_cellVoltage_(\d+)(?:_\d+)?", signal)
                if not match:
                    continue
                value = physical_value(entry, values, "cell", signal)
                if value is not None:
                    result.append(
                        {
                            "index": int(match[1]),
                            "voltage": value,
                            "time": milli_time(row.received_at),
                        }
                    )
    return sorted(result, key=lambda cell: cell["index"])


def series(rows, channels, start, width):
    points, sources, valid, owners = {}, {}, {}, {}
    samples = []
    for row in rows:
        key = row.can_id, row.extended
        entry = channels[key]
        values = frame_values(entry, row.payload)
        measures = {
            metric: physical_value(entry, values, metric, name)
            for metric, name in entry.metrics.items()
        }
        for lo, hi, delta, scale in (
            ("tempMin", "tempMax", "tempSpread", 1),
            ("cellMin", "cellMax", "cellSpreadMv", 1000),
        ):
            if lo in measures and hi in measures:
                lower, upper = measures[lo], measures[hi]
                if lower is not None and upper is not None and upper < lower:
                    measures[lo] = measures[hi] = None
                measures[delta] = (
                    round((upper - lower) * scale, 5)
                    if measures[lo] is not None and measures[hi] is not None
                    else None
                )
        samples.append((key, milli_time(row.received_at), measures))
        valid.setdefault(key, set()).update(k for k, value in measures.items() if value is not None)

    # Prefer a native signal that has valid data in this range. An entirely
    # unavailable native broadcast may fall back to a valid VCU broadcast.
    # Both ends of each envelope always come from the same message.
    group = {
        "cellMin": "cellSpreadMv",
        "cellMax": "cellSpreadMv",
        "tempMin": "tempSpread",
        "tempMax": "tempSpread",
    }
    for key, _, measures in samples:
        for metric in measures:
            family = group.get(metric, metric)
            rank = (family not in valid[key], channels[key].priority, key)
            if family not in owners or rank < owners[family]:
                owners[family] = rank
    for key, observed, measures in samples:
        measures = {
            metric: v
            for metric, v in measures.items()
            if owners[group.get(metric, metric)][-1] == key
        }
        if not measures:
            continue
        t = start + (observed - start) // width * width
        point = points.setdefault(t, {"time": t, "observed": {}})
        point.update(measures)
        point["observed"].update(dict.fromkeys(measures, observed))
        entry = channels[key]
        for metric in measures.keys() - sources.keys():
            if metric == "cellSpreadMv":
                name = f"{entry.metrics['cellMax']} − {entry.metrics['cellMin']}"
            elif metric == "tempSpread":
                name = f"{entry.metrics['tempMax']} − {entry.metrics['tempMin']}"
            else:
                name = entry.metrics[metric]
            sources[metric] = f"{entry.filename} · {name}"
    return [points[t] for t in sorted(points)], sources


def bms_history(can, device_id, profile, window_ms, buckets, start_ms=None, end_ms=None):
    database, info = can.dbc(device_id)
    channels = catalog(database, info)
    with can.runtime.db.session() as db:
        latest = db.scalars(
            select(CanLatest)
            .where(
                CanLatest.device_id == device_id,
                CanLatest.rtr.is_(False),
                tuple_(CanLatest.can_id, CanLatest.extended).in_(list(channels)),
            )
            .order_by(CanLatest.received_at.desc(), CanLatest.can_id)
        ).all()
        profiles = list(dict.fromkeys(channels[r.can_id, r.extended].profile for r in latest))
        active = (profiles[0] if profiles else None) if profile == "auto" else profile
        selected = {k: v for k, v in channels.items() if v.profile == active}
        anchor = next((r for r in latest if (r.can_id, r.extended) in selected), None)
        if end_ms is not None and (anchor is None or milli_time(anchor.received_at) > end_ms):
            # Explicit historical ranges can select a previous capture/boot.
            candidates = channels if profile == "auto" else selected
            anchor = db.scalar(
                select(CanFrame)
                .where(
                    CanFrame.device_id == device_id,
                    CanFrame.rtr.is_(False),
                    CanFrame.received_at < EPOCH + (end_ms + 1) * MS,
                    tuple_(CanFrame.can_id, CanFrame.extended).in_(list(candidates)),
                )
                .order_by(CanFrame.received_at.desc(), CanFrame.id.desc())
                .limit(1)
            )
            if anchor and profile == "auto":
                active = channels[anchor.can_id, anchor.extended].profile
                selected = {k: v for k, v in channels.items() if v.profile == active}
        end = (
            end_ms if end_ms is not None else milli_time(anchor.received_at if anchor else utcnow())
        )
        start = start_ms if start_ms is not None else max(0, end - window_ms)
        if start > end or end - start > 31 * 86_400_000:
            raise ValueError("Time range must be ordered and at most 31 days")
        width = max(1, math.ceil((end - start + 1) / buckets))
        boot_id = anchor.payload.get("boot_id") if anchor else None
        result = {
            "start_ms": start,
            "end_ms": end,
            "bucket_ms": width,
            "boot_id": boot_id,
            "profile": active,
            "profiles": profiles,
            "points": [],
            "cells": [],
            "sampled_frames": 0,
            "sources": {},
            "conflicts": len((info or {}).get("conflicts", [])),
        }
        if not boot_id:
            return result
        filters = [
            CanFrame.device_id == device_id,
            CanFrame.boot_id == boot_id,
            CanFrame.rtr.is_(False),
            CanFrame.received_at >= EPOCH + start * MS,
            CanFrame.received_at < EPOCH + (end + 1) * MS,
        ]
        rows = sample_frames(
            db, filters, [k for k, v in selected.items() if v.metrics], start, width
        )
        result["points"], result["sources"] = series(rows, selected, start, width)
        result["sampled_frames"] = len(rows)
        result["cells"] = cell_snapshot(
            db, filters, {k: v for k, v in selected.items() if v.cells}, end
        )
        return result
