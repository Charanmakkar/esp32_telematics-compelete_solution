import hashlib
import json
import zlib

import pytest
from conftest import wait_for

from app.api import bms as bms_api
from app.services.bms_client_workflows import cmac, verify_programmed_image


def make_hex(start, software_id, *, major=6, bad_crc=False):
    data = bytearray(144)
    data[4:10] = bytes.fromhex("000000014EA2")
    data[10:14] = bytes([major, 4, 2, software_id])
    if software_id == 2:
        data[36:40] = len(data).to_bytes(4, "big")
        data[40:43] = bytes([6, 50, 19])
    crc = zlib.crc32(data[4:]) ^ int(bad_crc)
    data[:4] = crc.to_bytes(4, "big")

    def record(address, kind, value=b""):
        content = bytes([len(value)]) + address.to_bytes(2, "big") + bytes([kind]) + value
        return b":" + (content + bytes([-sum(content) & 255])).hex().encode()

    text = b"\n".join(
        [record(0, 4, (start >> 16).to_bytes(2, "big"))]
        + [record((start & 0xFFFF) + i, 0, data[i : i + 16]) for i in range(0, len(data), 16)]
        + [record(0, 1)]
    )
    return text, data


@pytest.fixture
def ota_bms(admin, monkeypatch, tmp_path):
    application, client = admin
    runtime = application.state.runtime
    catalog = runtime.bms.catalog
    catalog.error = None
    catalog.release = tmp_path
    (tmp_path / "client").mkdir()
    (tmp_path / "client" / "config.json").write_text('{"ecus":{"abs_hv":{}}}')
    catalog.metadata = dict(
        cdd_sha256="test-cdd",
        targets=[dict(ecu="abs_hv", instance=1, tx_id=0x7E4, rx_id=0x7EC)],
    )
    for kind in ("app", "cal"):
        entry_id = f"abs_hv_program_{kind}"
        catalog.presets[entry_id] = dict(
            id=entry_id,
            name=f"program {kind}",
            source=entry_id + ".bat",
            ecu="abs_hv",
            notes=[],
            app=False,
            operation="program",
            image_kind=kind,
            did=None,
            risk="critical",
        )
    key = bytes(range(16))
    monkeypatch.setattr(catalog, "security_key", lambda _: key)
    monkeypatch.setattr(
        "app.services.bms_service.client_reference",
        lambda _: {"version": "test", "sha256": "test-sha", "boot_auth_key": key},
    )
    runtime.mqtt.connected = True
    device_status = dict(diag_supported=True, diag_version=3, mode="listen_only")
    monkeypatch.setattr(
        runtime.can.statistics,
        "snapshot",
        lambda _: dict(available=True, age_seconds=0, boot_id="bench", device=device_status),
    )
    return client, runtime, key, device_status


def upload(
    client,
    raw,
    component="application",
    filename="release.hex",
    *,
    allow_file_review=False,
    device_id="ESP32_001",
    **kwargs,
):
    params = {"device_id": device_id, "component": component, "filename": filename}
    if allow_file_review:
        params["allow_file_review"] = True
    return client.post(
        "/api/v1/bms/ota/preview",
        params=params,
        content=raw,
        **kwargs,
    )


def test_post_reset_readback_tolerates_missing_can_ack_and_checks_checksum():
    replies = iter([None, "62F01001", "62F01002", "62F0FF12345678"])
    events = []

    def exchange(data, timeout):
        events.append(data.hex().upper())
        if (reply := next(replies)) is None:
            raise ValueError("CAN transmission failed")
        return bytes.fromhex(reply)

    with pytest.raises(ValueError, match="12345678 differs from expected 19000000"):
        verify_programmed_image(exchange, "app", "19000000", pause=events.append)
    assert events == [6, "22F010", 6, "22F010", 6, "22F010", "22F0FF"]


def test_post_reset_missing_final_mode_does_not_report_bootloader_readback():
    modes = iter([b"\x62\xf0\x10\x01"] * 5 + [None])

    def exchange(data, timeout):
        assert data == b"\x22\xf0\x10"
        if (mode := next(modes)) is None:
            raise ValueError("response timeout")
        return mode

    with pytest.raises(ValueError, match="application mode could not be confirmed"):
        verify_programmed_image(exchange, "app", "19000000", pause=lambda _: None)


def test_bms_ota_upload_rejects_unsafe_or_unconfirmed_images(ota_bms, monkeypatch):
    client, runtime, _, status = ota_bms
    monkeypatch.setattr(
        runtime.mqtt, "publish_diagnostic", lambda *_: pytest.fail("Unexpected CAN")
    )
    good, _ = make_hex(0x1000000, 1)
    assert upload(client, good, headers={"X-CSRF-Token": "bad"}).status_code == 403
    assert upload(client, good, filename="../release.hex").status_code == 400
    assert upload(client, good, component="bootloader").status_code == 422
    assert upload(client, good, component="calibration").status_code == 400
    for raw, error in [
        (make_hex(0x1000000, 1, bad_crc=True)[0], "embedded BMS CRC"),
        (make_hex(0x1000000, 1, major=0xFF)[0], "Bootloader migration"),
        (make_hex(0x1000000, 2)[0], "build descriptor"),
        (make_hex(0x1000008, 1)[0], "base address"),
    ]:
        reply = upload(client, raw)
        assert reply.status_code == 400 and error in reply.json()["detail"]

    preview = upload(client, good).json()
    assert preview["expires_seconds"] == 300
    assert preview["image"]["version"] == "6.4.2"
    with pytest.raises(ValueError, match="expired"):
        runtime.bms.submit(preview["token"], "CONFIRM", "another-admin")
    body = dict(token=preview["token"], confirmation="CONFIRM")
    assert client.post("/api/v1/bms/jobs", json={**body, "confirmation": ""}).status_code == 400
    status["mode"] = "periodic_tx"
    readiness = client.get("/api/v1/bms/ota").json()
    assert readiness["ready"] is False and "periodic CAN" in readiness["reason"]
    assert client.post("/api/v1/bms/jobs", json=body).status_code == 400
    monkeypatch.setattr(bms_api, "MAX_HEX_UPLOAD", 64)
    assert upload(client, good).status_code == 413


@pytest.mark.parametrize(
    "component,start,software_id",
    [("application", 0x1000000, 1), ("calibration", 0xFD0000, 2)],
)
def test_file_review_without_release_profile(ota_bms, monkeypatch, component, start, software_id):
    client, runtime, _, _ = ota_bms
    runtime.bms.catalog.error = "Missing release package"
    monkeypatch.setattr(
        runtime.mqtt, "publish_diagnostic", lambda *_: pytest.fail("Unexpected device request")
    )
    raw, data = make_hex(start, software_id)
    assert upload(client, raw, component).status_code == 400
    reply = upload(client, raw, component, allow_file_review=True)
    assert reply.status_code == 200
    receipt = reply.json()
    assert set(receipt) == {"image", "workflow_error"}
    assert "BMS_REFERENCE_ROOT" in receipt["workflow_error"]
    assert receipt["image"]["name"] == "release.hex"
    assert receipt["image"]["version"] == "6.4.2"
    assert receipt["image"]["crc32"] == data[:4].hex().upper()
    assert receipt["image"]["header_hex"] == data[:8].hex(" ").upper()
    if component == "calibration":
        assert receipt["image"]["calibration_revisions"] == {
            "hardware": 6,
            "customer": 50,
            "internal": 19,
        }
    else:
        assert "calibration_revisions" not in receipt["image"]
    assert receipt["image"]["sha256"] == hashlib.sha256(raw).hexdigest()
    assert receipt["image"]["download_sha256"] == hashlib.sha256(data).hexdigest()
    assert not runtime.bms.previews and not runtime.bms.active
    assert client.get("/api/v1/bms/jobs").json()["jobs"] == []


def test_file_review_rejects_invalid_uploads_without_a_release(ota_bms, monkeypatch):
    client, runtime, _, _ = ota_bms
    runtime.bms.catalog.presets.clear()
    good, _ = make_hex(0x1000000, 1)
    bad_crc, _ = make_hex(0x1000000, 1, bad_crc=True)
    for raw, options, expected in [
        (good, {"headers": {"X-CSRF-Token": "invalid"}}, 403),
        (good, {"device_id": "another-device"}, 404),
        (good, {"filename": "../release.hex"}, 400),
        (b"", {}, 400),
        (b"invalid HEX", {}, 400),
        (bad_crc, {}, 400),
        (good, {"component": "calibration"}, 400),
    ]:
        reply = upload(client, raw, allow_file_review=True, **options)
        assert reply.status_code == expected
        assert "image" not in reply.json()
    monkeypatch.setattr(bms_api, "MAX_HEX_UPLOAD", 64)
    assert upload(client, good, allow_file_review=True).status_code == 413
    assert not runtime.bms.previews


def test_same_filename_keeps_distinct_uploads(ota_bms, monkeypatch):
    client, runtime, _, _ = ota_bms
    (runtime.bms.catalog.release / "release.hex").write_bytes(b"server-side decoy")
    monkeypatch.setattr(
        "app.services.bms_service.load_hex", lambda *_a, **_kw: pytest.fail("Server file lookup")
    )
    expected_segments = {}
    for major in (6, 7):
        raw, data = make_hex(0x1000000, 1, major=major)
        reply = upload(client, raw, allow_file_review=True)
        assert reply.status_code == 200
        preview = reply.json()
        assert preview["image"]["name"] == "release.hex"
        assert preview["image"]["version"] == f"{major}.4.2"
        assert preview["image"]["sha256"] == hashlib.sha256(raw).hexdigest()
        expected_segments[preview["token"]] = data
    assert len(expected_segments) == 2
    for token, data in expected_segments.items():
        assert runtime.bms.previews[token]["segments"][0][1] == data


def test_file_review_does_not_mask_configured_workflow_errors(ota_bms, monkeypatch):
    client, runtime, _, _ = ota_bms

    def invalid_profile(_release):
        raise ValueError("Invalid reference fingerprint")

    monkeypatch.setattr("app.services.bms_service.client_reference", invalid_profile)
    raw, _ = make_hex(0x1000000, 1)
    reply = upload(client, raw, allow_file_review=True)
    assert reply.status_code == 400
    assert reply.json()["detail"] == "Invalid reference fingerprint"
    assert not runtime.bms.previews


@pytest.mark.parametrize(
    "component,start,software_id,erase,integrity,compatibility,did,starts_application",
    [
        ("application", 0x1000000, 1, "FF00", "0210", "0211", "F0FF", True),
        ("calibration", 0xFD0000, 2, "0201", "0212", "0213", "F0FE", True),
        ("application", 0x1000000, 1, "FF00", "0210", "0211", "F0FF", False),
    ],
)
def test_bms_ota_transfer_and_readback(
    ota_bms,
    monkeypatch,
    component,
    start,
    software_id,
    erase,
    integrity,
    compatibility,
    did,
    starts_application,
):
    client, runtime, key, device = ota_bms
    if component == "calibration":
        device["diag_version"] = 4
    raw, image = make_hex(start, software_id)
    checksum = image[:4].hex().upper()
    commands = []
    challenge = b""
    restart_count = 0

    def publish(device, body):
        nonlocal challenge, restart_count
        request = body["data"]
        commands.append(request)
        if body["op"] == "wake_bms":
            assert body["tx_id"] == 0x7E4 and body["rx_id"] == 0x7EC
            assert body["lease"] and body["boot_id"] == "bench"
            assert not body["expect_response"] and body["timeout_ms"] == 5000
            assert not request and body["repeat"] == 1
        if request == "1101":
            restart_count += 1
        responses = {
            "": "",
            "3E80": "",
            "1101": "5101",
            "22F010": "62F01002" if restart_count == 2 and starts_application else "62F01001",
            "1002": "5002",
            "2701": "6701" + "00" * 16,
            "3101" + erase: "7101" + erase,
            "3103" + erase: "7103" + erase + "02",
            "340044" + f"{start:08X}{len(image):08X}": "74200080",
            "37": "77",
            "3101" + integrity: "7101" + integrity,
            "3103" + integrity: "7103" + integrity + "0201",
            "3101" + compatibility: "7101" + compatibility + "00",
            "22" + did: "62" + did + checksum,
        }
        if request.startswith("2706"):
            challenge = bytes.fromhex(request[4:])
            reply = "6706"
        elif request == "2705":
            reply = "6705" + cmac(key, challenge).hex()
        elif request.startswith("36"):
            reply = "76" + request[2:4]
        else:
            reply = responses[request]
        runtime.bms.enqueue(
            f"navsphere/{device}/diagnostic/response",
            json.dumps(
                dict(id=body["id"], boot_id="bench", status="completed", response_hex=reply)
            ).encode(),
            False,
        )
        return True

    monkeypatch.setattr(runtime.mqtt, "publish_diagnostic", publish)
    if not starts_application:
        monkeypatch.setattr(
            "app.services.bms_service.verify_programmed_image",
            lambda exchange, image_kind, crc, pause: verify_programmed_image(
                exchange, image_kind, crc, pause=lambda _: None
            ),
        )
    preview = upload(client, raw, component).json()
    assert commands == [] and preview["image"]["crc32"] == checksum
    assert preview["instance"] == 1 and preview["tx_id"] == 0x7E4 and preview["rx_id"] == 0x7EC
    confirmation = dict(token=preview["token"], confirmation="CONFIRM")
    started = client.post("/api/v1/bms/jobs", json=confirmation)
    assert started.status_code == 202
    assert client.post("/api/v1/bms/jobs", json=confirmation).status_code == 400
    job_id = started.json()["id"]
    url = f"/api/v1/bms/jobs/{job_id}"
    job = wait_for(
        lambda: (
            row
            if (row := client.get(url, params={"include_exchanges": False}).json())["status"]
            in ("completed", "failed")
            else None
        ),
        timeout=15,
    )
    assert job["status"] == ("completed" if starts_application else "failed"), job["result"]
    mode = "application" if starts_application else "bootloader"
    assert job["result"]["verification"] == {"mode": mode, "crc32": checksum}
    if not starts_application:
        assert job["result"]["message"] == (
            "The programmed checksum matched, but the BMS stayed in bootloader mode"
        )
    assert job["result"]["progress"] == {"transferred_bytes": len(image), "total_bytes": len(image)}
    assert job["result"]["listen_only_restored"] and job["exchanges"] == []
    blocks = [bytes.fromhex(command[4:]) for command in commands if command.startswith("36")]
    assert b"".join(blocks) == image
    exchanges = client.get(url).json()["exchanges"]
    transfers = [exchange for exchange in exchanges if "transfer_bytes" in exchange]
    assert [exchange["transfer_bytes"] for exchange in transfers] == list(map(len, blocks))
    assert all(exchange["request_hex"] == "[redacted]" for exchange in transfers)
    assert commands[-3:] == ["22F010", "22" + did, ""]
    assert commands.count("22F010") == (3 if starts_application else 8)
    expected_start = ["", "22F010", "1101"] if device["diag_version"] == 4 else ["22F010", "1101"]
    assert commands[: len(expected_start)] == expected_start
    assert restart_count == 2
    history = client.get("/api/v1/bms/ota").json()
    assert history["ready"] is True and history["jobs"][0]["id"] == job_id
    assert history["jobs"][0]["component"] == component
    assert history["targets"] == [
        {"instance": 1, "tx_id": 0x7E4, "rx_id": 0x7EC, "wake_supported": True}
    ]
    path = f"/api/v1/bms/ota/jobs/{job_id}/events"
    latest = client.get(path, params={"limit": 2}).json()
    assert latest["events"][0]["action"] == "Restore CAN listen-only mode"
    assert latest["older_before"] == latest["events"][1]["id"]
    older = client.get(path, params={"before": latest["older_before"], "limit": 100}).json()
    assert all(event["id"] < latest["older_before"] for event in older["events"])
    assert older["older_before"] is None
    assert any(e["action"].startswith("Transfer block") for e in older["events"])
    assert all("request_hex" not in e and "response_hex" not in e for e in older["events"])


@pytest.mark.parametrize("component", ["check", "application"])
def test_ota_unresponsive_target_stops_before_reset_or_erase(ota_bms, monkeypatch, component):
    client, runtime, _, device = ota_bms
    runtime.bms.catalog.presets["abs_cust_hw_part_number_read"] = {
        **runtime.bms.catalog.presets["abs_hv_program_app"],
        "app": True,
        "operation": "read",
    }
    device["diag_version"] = 4
    commands = []

    def publish(device, body):
        commands.append((body["op"], body["data"]))
        reply = dict(id=body["id"], boot_id=body["boot_id"], status="completed", response_hex="")
        if body["op"] == "request":
            reply.update(status="failed", error="can_transmit_failed")
        runtime.bms.enqueue(
            f"navsphere/{device}/diagnostic/response",
            json.dumps(reply).encode(),
            False,
        )
        return True

    monkeypatch.setattr(runtime.mqtt, "publish_diagnostic", publish)
    if component == "check":
        body = dict(device_id="ESP32_001", instance=1, command="ota_target")
        device["mode"] = "periodic_tx"
        assert client.post("/api/v1/bms/read", json=body).status_code == 400
        device["mode"] = "listen_only"
        reply = client.post("/api/v1/bms/read", json=body)
    else:
        preview = upload(client, make_hex(0x1000000, 1)[0]).json()
        reply = client.post(
            "/api/v1/bms/jobs", json=dict(token=preview["token"], confirmation="CONFIRM")
        )
    assert reply.status_code == 202
    url = "/api/v1/bms/jobs/" + reply.json()["id"]
    job = wait_for(lambda: row if (row := client.get(url).json())["status"] == "failed" else None)
    assert commands == [("wake_bms", ""), ("request", "22F010"), ("close", "")]
    assert job["result"]["listen_only_restored"]
    assert "before reset or erase" in job["result"]["message"]
    if component == "application":
        assert job["result"]["progress"]["transferred_bytes"] == 0


@pytest.mark.parametrize("tx,rx,expect_wake", [(0x7E4, 0x7EC, True), (0x641, 0x651, False)])
def test_target_check_reads_mode_without_changing_bms(ota_bms, monkeypatch, tx, rx, expect_wake):
    client, runtime, _, device = ota_bms
    catalog = runtime.bms.catalog
    catalog.metadata["targets"][0].update(tx_id=tx, rx_id=rx)
    catalog.presets["abs_cust_hw_part_number_read"] = {
        **catalog.presets["abs_hv_program_app"],
        "app": True,
        "operation": "read",
    }
    device["diag_version"] = 4
    sent = []

    def publish(device, body):
        sent.append((body["op"], body["data"]))
        reply = dict(
            id=body["id"],
            boot_id=body["boot_id"],
            status="completed",
            response_hex="62F01002" if body["op"] == "request" else "",
        )
        runtime.bms.enqueue(
            f"navsphere/{device}/diagnostic/response",
            json.dumps(reply).encode(),
            False,
        )
        return True

    monkeypatch.setattr(runtime.mqtt, "publish_diagnostic", publish)
    check = client.post("/api/v1/bms/read", json=dict(device_id="ESP32_001", command="ota_target"))
    assert check.status_code == 202
    url = "/api/v1/bms/jobs/" + check.json()["id"]
    job = wait_for(
        lambda: row if (row := client.get(url).json())["status"] == "completed" else None
    )
    assert job["result"]["target_mode"] == "application" and job["result"]["listen_only_restored"]
    assert sent == ([("wake_bms", "")] if expect_wake else []) + [
        ("request", "22F010"),
        ("close", ""),
    ]
