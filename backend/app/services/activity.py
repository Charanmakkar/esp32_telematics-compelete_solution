"""Read the dashboard timeline from the existing append-only audit and BMS job tables."""

import logging
from datetime import datetime

from fastapi import HTTPException
from sqlalchemy import and_, or_, select
from sqlalchemy.exc import SQLAlchemyError

from app.core.security import authenticate
from app.database.models import AuditEvent, BmsJob, Command
from app.database.repository import audit, iso

logger = logging.getLogger(__name__)
# The boolean marks routes whose successful operations already have a durable record.
OPERATIONS = {
    "/auth/password": ("password_changed", True),
    "/auth/logout": ("logout", True),
    "/can/dbc": ("device_dbc_upload", False),
    "/can/dbc/files": ("library_dbc_upload", False),
    "/can/tx": ("can_tx_toggle", True),
    "/commands": ("command_requested", True),
    "/ota/image": ("ota_image_uploaded", False),
    "/ota/start": ("ota_start", True),
    "/bms/preview": ("bms_preview", False),
    "/bms/ota/preview": ("bms_ota_preview", False),
    "/bms/jobs": ("bms_job", True),
    "/bms/read": ("bms_read", True),
    "/bms/jobs/{job_id}/cancel": ("bms_cancel", False),
}

ACTIONS = {
    "Account": {
        "login": "Sign in",
        "login_failed": "Sign-in attempt (unverified user)",
        "logout": "Sign out",
        "password_changed": "Change password",
    },
    "Dashboard": {
        "page_view": "Open page",
        "device_selected": "Select device",
        "theme_changed": "Change theme",
        "api_docs_opened": "Open API reference",
        "csv_export": "Export telemetry CSV",
        "history_range": "Change chart range",
        "chart_view": "Change chart view",
        "channel_toggle": "Toggle chart channel",
        "refresh_view": "Refresh view",
        "history_opened": "View CAN frame history",
        "can_view": "Change CAN frame view",
        "bms_history_opened": "View BMS job history",
        "search_applied": "Search records",
        "list_page": "Browse records",
        "guide_chapter": "Open guide chapter",
    },
    "Controls": {
        "command_requested": "Request control change",
        "command_ack": "Device acknowledgement",
        "command_timeout": "Control acknowledgement timeout",
    },
    "CAN": {
        "can_tx_toggle": "Request CAN transmission change",
        "device_dbc_upload": "Upload device DBC",
        "library_dbc_upload": "Upload library DBC",
    },
    "ESP32 OTA": {
        "ota_image_uploaded": "Upload ESP32 firmware",
        "ota_start": "Start ESP32 update",
        "ota_result": "ESP32 update result",
    },
    "BMS": {
        "bms_preview": "Preview diagnostic",
        "bms_ota_preview": "Preview BMS firmware",
        "bms_job": "Run BMS job",
        "bms_read": "Read BMS",
        "bms_cancel": "Request cancellation",
    },
}
CATEGORIES = {key: category for category, actions in ACTIONS.items() for key in actions}
# Never copy raw request bodies, credentials, firmware data or diagnostic exchanges into the feed.
DISPLAY_FIELDS = (
    "device_id",
    "page",
    "theme",
    "filename",
    "size",
    "component",
    "instance",
    "entry_id",
    "command",
    "name",
    "ecu",
    "key",
    "value",
    "enabled",
    "job_id",
    "command_id",
    "http_status",
    "can_id",
    "channel",
    "view",
    "points",
    "range_ms",
    "transferred_bytes",
    "upload_bytes",
    "chapter",
)


def display_details(values):
    details = {
        key: value[:128] if isinstance(value, str) else value
        for key in DISPLAY_FIELDS
        if isinstance(value := values.get(key), (str, int, float, bool))
    }
    if "filename" in details:
        details["filename"] = str(details["filename"]).replace("\\", "/").rsplit("/", 1)[-1]
    return details


def record_operation(request, operation, status):
    """Attribute only requests carrying a verified session, origin and CSRF token."""
    action, already_recorded = operation
    if already_recorded and status < 400:
        return
    try:
        actor = getattr(request.state, "activity_actor", None)
        if actor is None:
            # Validation errors can occur before the route invokes its authentication helper.
            actor = authenticate(request, mutation=True)[0].username
        context = {
            key: request.query_params[key]
            for key in ("device_id", "filename", "component", "instance")
            if key in request.query_params
        }
        context.update(getattr(request.state, "activity_details", {}))
        if "job_id" in request.path_params:
            context["job_id"] = request.path_params["job_id"]
        with request.app.state.runtime.db.session() as db:
            audit(db, actor, action, {**display_details(context), "http_status": status})
            db.commit()
    except HTTPException:
        pass
    except SQLAlchemyError:
        # The operation may already have affected hardware. Preserve its actual HTTP result.
        logger.error("Database unavailable while recording dashboard activity")


def timeline_item(row):
    if isinstance(row, BmsJob):
        summary = row.summary or {}
        image = summary.get("image") or {}
        action, category = "bms_job", "BMS"
        component = summary.get("ota_component")
        label = (
            "Flash BMS " + component
            if component in ("application", "calibration")
            else summary.get("name") or "Run BMS job"
        )
        status = row.status
        details = display_details(
            {
                "device_id": row.device_id,
                "job_id": row.id,
                "name": summary.get("name"),
                "component": component,
                "instance": summary.get("instance"),
                "ecu": summary.get("ecu"),
                "filename": image.get("name"),
                "size": image.get("bytes"),
                "transferred_bytes": ((row.result or {}).get("progress") or {}).get(
                    "transferred_bytes"
                ),
            }
        )
        identifier = f"bms-{row.id}"
    else:
        action = row.action
        category = CATEGORIES.get(action, "Other")
        label = ACTIONS.get(category, {}).get(action, action.replace("_", " ").capitalize())
        values = row.details or {}
        if action == "bms_read" and values.get("command") == "ota_target":
            label = "Check OTA-BMS connection"
        details = display_details(values)
        if action in ("ota_start", "ota_result"):
            image = values.get("image") or {}
            details.update(
                display_details(
                    {
                        "filename": image.get("filename"),
                        "size": image.get("size"),
                        "job_id": values.get("id"),
                    }
                )
            )
        if values.get("http_status", 200) >= 400 or action in ("login_failed", "command_timeout"):
            status = "failed"
        elif action == "ota_result":
            status = values.get("state", "recorded")
        elif action == "command_ack":
            status = values.get("status", "recorded")
        elif action in ("ota_start", "can_tx_toggle", "command_requested", "bms_cancel"):
            status = "requested"
        else:
            status = "recorded"
        identifier = f"event-{row.id}"
    return {
        "id": identifier,
        "created_at": iso(row.created_at),
        "actor": row.actor,
        "action": action,
        "label": label,
        "category": category,
        "status": status,
        "details": details,
    }


def decode_cursor(cursor):
    if not cursor:
        return None
    try:
        raw_time, source, identifier = cursor.split("|")
        timestamp = datetime.fromisoformat(raw_time)
        if timestamp.tzinfo or source not in ("event", "bms") or not identifier:
            raise ValueError
        if source == "event":
            identifier = int(identifier)
            if not 0 < identifier <= 2**63 - 1:
                raise ValueError
        return timestamp, source, identifier
    except (ValueError, OverflowError) as exc:
        raise HTTPException(422, "Invalid activity cursor") from exc


def read_timeline(db, actor, category, cursor, limit, admin):
    boundary = decode_cursor(cursor)
    rows = []
    for source, model in (("event", AuditEvent), ("bms", BmsJob)):
        query = select(model)
        if actor is not None:
            query = query.where(model.actor == actor)
        if source == "bms":
            if category and category != "BMS":
                continue
        else:
            if category:
                query = query.where(model.action.in_(ACTIONS[category]))
            if not admin:
                # These rows name an attempted account, a device or a system process.
                query = query.where(
                    model.action.not_in(("login_failed", "command_timeout", "command_ack"))
                )
        if boundary:
            timestamp, last_source, last_id = boundary
            if source == last_source:
                query = query.where(
                    or_(
                        model.created_at < timestamp,
                        and_(model.created_at == timestamp, model.id < last_id),
                    )
                )
            elif source < last_source:
                query = query.where(model.created_at <= timestamp)
            else:
                query = query.where(model.created_at < timestamp)
        page = db.scalars(query.order_by(model.created_at.desc(), model.id.desc()).limit(limit + 1))
        rows.extend((row.created_at, source, row.id, row) for row in page)
    rows.sort(key=lambda item: item[:3], reverse=True)
    events = [timeline_item(row) for *_, row in rows[:limit]]
    controls = {
        item["details"]["command_id"]: item
        for item in events
        if item["action"] == "command_requested" and "command_id" in item["details"]
    }
    if controls:
        # The immutable request retains the operator. The device may acknowledge it much later.
        for command_id, status in db.execute(
            select(Command.command_id, Command.status).where(Command.command_id.in_(controls))
        ):
            controls[command_id]["status"] = status
    next_cursor = None
    if len(rows) > limit:
        timestamp, source, identifier, _ = rows[limit - 1]
        next_cursor = f"{timestamp.isoformat()}|{source}|{identifier}"
    return {"events": events, "next_cursor": next_cursor}
