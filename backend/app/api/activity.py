from typing import Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, ConfigDict, Field

from app.core.security import authenticate, csrf_header
from app.database.repository import audit
from app.services.activity import ACTIONS, read_timeline

router = APIRouter(prefix="/api/v1/activity", tags=["User activity"])


class Interaction(BaseModel):
    model_config = ConfigDict(extra="forbid")
    action: Literal[
        "page_view",
        "device_selected",
        "theme_changed",
        "api_docs_opened",
        "csv_export",
        "history_range",
        "chart_view",
        "channel_toggle",
        "refresh_view",
        "history_opened",
        "can_view",
        "bms_history_opened",
        "search_applied",
        "list_page",
        "guide_chapter",
    ]
    page: str = Field(
        pattern=r"^(/|/(controls|can|bms|ota|ota-bms|account|activity|guide|system-architecture|documentation)|/analytics/analog-[1-6])$"
    )
    device_id: str | None = Field(None, max_length=64)
    theme: Literal["light", "dark"] | None = None
    job_id: UUID | None = None
    can_id: int | None = Field(None, ge=0, le=0x1FFFFFFF)
    channel: int | None = Field(None, ge=1, le=6)
    view: Literal["live", "history", "current", "all"] | None = None
    points: int | None = Field(None, ge=0, le=2**31 - 1)
    range_ms: int | None = Field(None, gt=0, le=31 * 86_400_000)
    chapter: str | None = Field(None, pattern=r"^[a-z0-9_-]{1,80}$")


@router.post("/interactions", status_code=201, dependencies=[Depends(csrf_header)])
def interaction(body: Interaction, request: Request):
    user, _ = authenticate(request, mutation=True)
    runtime = request.app.state.runtime
    if body.device_id is not None and body.device_id not in runtime.settings.allowed_devices:
        raise HTTPException(422, "Unknown device")
    with runtime.db.session() as db:
        audit(
            db,
            user.username,
            body.action,
            body.model_dump(mode="json", exclude={"action"}, exclude_none=True),
        )
        db.commit()
    return {"recorded": True}


@router.get("")
def history(
    request: Request,
    actor: str | None = Query(None, min_length=1, max_length=64),
    category: str | None = Query(None, max_length=20),
    cursor: str | None = Query(None, max_length=150),
    limit: int = Query(40, ge=1, le=100),
):
    user, _ = authenticate(request)
    admin = user.role == "admin"
    if category is not None and category not in ACTIONS:
        raise HTTPException(422, "Unknown category")
    if not admin and actor not in (None, user.username):
        raise HTTPException(403, "You can view only your own activity")
    with request.app.state.runtime.db.session() as db:
        return read_timeline(db, actor if admin else user.username, category, cursor, limit, admin)
