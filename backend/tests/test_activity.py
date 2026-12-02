from uuid import uuid4

from sqlalchemy import select

from app.core.security import hash_password, utcnow
from app.database.models import AuditEvent, BmsJob, User
from app.database.repository import audit

BASE = "/api/v1/activity"


def test_interactions_require_real_identity_and_do_not_log_polling(admin):
    app, client = admin
    body = {"action": "page_view", "page": "/ota-bms", "device_id": "ESP32_001"}
    path = BASE + "/interactions"
    assert client.post(path, json={**body, "actor": "someone_else"}).status_code == 422
    assert client.post(path, json={**body, "action": "ota_start"}).status_code == 422
    assert client.post(path, json={**body, "page": "/ota-bms?token=secret"}).status_code == 422
    assert client.post(path, json=body, headers={"X-CSRF-Token": "wrong"}).status_code == 403
    assert client.post(path, json=body).status_code == 201
    assert client.get("/api/v1/can/latest").status_code == 200
    assert client.get("/api/v1/bms/ota").status_code == 200
    events = client.get(BASE).json()["events"]
    assert [e["action"] for e in events] == ["page_view", "password_changed", "login"]
    assert events[0]["actor"] == "admin"
    assert events[0]["details"] == {"device_id": "ESP32_001", "page": "/ota-bms"}
    assert client.get(BASE).json()["events"] == events
    with app.state.runtime.db.session() as db:
        assert len(db.scalars(select(AuditEvent)).all()) == 3
    client.cookies.clear()
    assert client.get(BASE).status_code == 401


def test_historical_jobs_tied_timestamps_filters_and_redaction(admin):
    app, client = admin
    now = utcnow()
    ids = [str(uuid4()) for _ in range(3)]
    with app.state.runtime.db.session() as db:
        for job_id in ids:
            db.add(
                BmsJob(
                    id=job_id,
                    device_id="ESP32_001",
                    actor="operator",
                    created_at=now,
                    updated_at=now,
                    status="failed",
                    summary={
                        "instance": 1,
                        "ota_component": "application",
                        "image": {"name": "app.hex", "bytes": 2048},
                        "request_hex": "sensitive-request",
                    },
                    result={"decoded": ["sensitive-result"]},
                )
            )
        for _ in range(3):
            db.add(
                AuditEvent(
                    created_at=now,
                    actor="operator",
                    action="bms_preview",
                    details={"raw": "sensitive-data", "instance": 1},
                )
            )
        db.commit()
    args = {"limit": 2, "actor": "operator", "category": "BMS"}
    events = []
    while True:
        response = client.get(BASE, params=args)
        assert response.status_code == 200
        assert "sensitive" not in response.text
        page = response.json()
        events.extend(page["events"])
        if page["next_cursor"] is None:
            break
        args["cursor"] = page["next_cursor"]
    assert len(events) == len({e["id"] for e in events}) == 6
    jobs = [e for e in events if e["action"] == "bms_job"]
    assert {e["details"]["job_id"] for e in jobs} == set(ids)
    assert jobs[0]["label"] == "Flash BMS application"
    assert jobs[0]["details"]["size"] == 2048
    assert client.get(BASE, params={"cursor": "invalid"}).status_code == 422
    assert client.get(BASE, params={"actor": "operator", "category": "CAN"}).json()["events"] == []


def test_operations_record_outcomes_and_exclude_upload_body(admin):
    _, client = admin
    from test_can import DBC

    response = client.post(
        "/api/v1/can/dbc/files", json={"filename": "sensors.dbc", "content": DBC}
    )
    assert response.status_code == 200
    response = client.post(
        "/api/v1/can/dbc/files", json={"filename": "bad.dbc", "content": "secret"}
    )
    assert response.status_code == 422
    response = client.post(
        "/api/v1/commands", json={"device_id": "ESP32_001", "key": "A", "value": 1}
    )
    assert response.status_code == 503
    events = client.get(BASE).json()["events"]
    assert [(e["action"], e["status"]) for e in events[:3]] == [
        ("command_requested", "failed"),
        ("library_dbc_upload", "failed"),
        ("library_dbc_upload", "recorded"),
    ]
    assert events[0]["details"]["device_id"] == "ESP32_001"
    assert events[1]["details"] == {"filename": "bad.dbc", "http_status": 422}
    assert events[2]["details"] == {"filename": "sensors.dbc", "http_status": 200}
    assert "secret" not in str(events) and "BO_ 291" not in str(events)


def test_viewer_is_scoped_and_cross_site_requests_cannot_impersonate(application):
    app, client = application
    with app.state.runtime.db.session() as db:
        db.add(
            User(username="viewer", password_hash=hash_password("viewer-password"), role="viewer")
        )
        audit(db, "admin", "login", {})
        audit(db, "viewer", "login_failed", {})
        db.commit()
    auth = client.post(
        "/api/v1/auth/login", json={"username": "viewer", "password": "viewer-password"}
    )
    client.headers["X-CSRF-Token"] = auth.json()["csrf_token"]
    body = {"device_id": "ESP32_001", "enabled": True}
    assert (
        client.post(
            "/api/v1/can/tx", json=body, headers={"Origin": "https://outside.test"}
        ).status_code
        == 403
    )
    assert client.post("/api/v1/can/tx", json=body).status_code == 403
    assert client.get(BASE, params={"actor": "admin"}).status_code == 403
    events = client.get(BASE).json()["events"]
    assert [e["action"] for e in events] == ["can_tx_toggle", "login"]
    assert {e["actor"] for e in events} == {"viewer"}
    assert events[0]["status"] == "failed"
