import json
import logging
import re
import secrets
import sys
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from fastapi.testclient import TestClient
from playwright.sync_api import expect, sync_playwright

repo = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(repo / "backend"))
from app.main import create_app
from app.core.config import Settings

base = "http://localhost:5173"
calibration = Path("D:/be_repo/45_Release/abs_hv_bms_release/calibration_tool/hex/hva_cal.hex")
image_path = repo / "output/firmware/navsphere.bin"
chrome = r"C:/Program Files/Google/Chrome/Application/chrome.exe"
device = "ESP32_001"
boot = "12345678-1234-1234-1234-123456789abc"

def ihex(app):
    def rec(addr, kind, data):
        record = bytes([len(data)]) + addr.to_bytes(2, "big") + bytes([kind]) + data
        return b":" + (record + bytes([-sum(record) & 255])).hex().upper().encode()
    lines = []
    for address in range(0, len(app), 128):
        if address % 65536 == 0:
            lines.append(rec(0, 4, (address >> 16).to_bytes(2, "big")))
        lines.append(rec(address % 65536, 0, app[address:address+128]))
    return b"\n".join(lines + [rec(0, 1, b"")])

def run(temp):
    app = create_app(Settings(_env_file=None, environment="test", auto_migrate=True,
                              database_retry_seconds=0, mqtt_enabled=False, bms_reference_root="D:/be_repo",
                              database_url=f"sqlite:///{temp.as_posix()}/smoke.db"))
    runtime = app.state.runtime
    binary = image_path.read_bytes()
    version = binary[48:80].split(b"\0", 1)[0].decode()
    source = temp / "candidate.hex"
    source.write_bytes(ihex(binary))
    assert not runtime.bms.catalog.error
    starts, previews, page_errors = [], [], []
    results = {}
    with TestClient(app) as client:
        for logger in ("httpx", "httpcore"):
            logging.getLogger(logger).setLevel(logging.WARNING)
        login = client.post("/api/v1/auth/login", json={"username":"admin","password":"admin"})
        assert login.status_code == 200
        rotate = client.post("/api/v1/auth/password", headers={"X-CSRF-Token":login.json()["csrf_token"]},
                             json={"current_password":"admin","new_password":secrets.token_urlsafe(28)})
        assert rotate.status_code == 200
        assert client.get("/api/v1/auth/me").json()["user"]["must_change_password"] is False
        runtime.mqtt.connected = True  # readiness fixture only; MQTT is disabled
        runtime.bms._diagnostic_readiness = lambda d: ({"device":{"diag_version":4,"mode":"listen_only"}}, None)

        class ApiProxy(BaseHTTPRequestHandler):
            def log_message(self, *args):
                pass
            def handle_api(self):
                path = urlsplit(self.path).path
                payload = self.rfile.read(int(self.headers.get("content-length", 0)))
                if self.command == "OPTIONS":
                    status, body = 204, b""
                elif self.command == "POST" and path == "/api/v1/bms/jobs":
                    starts.append(json.loads(payload))
                    status, body = 409, b'{"detail":"Browser check intercepted programming request"}'
                elif self.command == "GET" or self.command == "POST" and path in (
                    "/api/v1/activity/interactions", "/api/v1/bms/ota/preview", "/api/v1/ota/image"
                ):
                    if path == "/api/v1/ota":
                        sample = {"protocol":1,"source":"hardware","boot_id":boot,"image_sha256":"a"*64,"confirmed":True,
                                  "slot_size":0x1f0000,"version":"1.0.0","state":"idle","uptime_ms":124000,
                                  "wifi_rssi_dbm":-67,"wifi_channel":11,"ip_address":"192.0.2.32","build":"smoke-fixture",
                                  "partition":"ota_0","mqtt_tls":False}
                        runtime.ota.receive(f"navsphere/{device}/ota/status", json.dumps(sample))
                    hdrs = {k:v for k,v in self.headers.items() if k.lower() in ("content-type","x-csrf-token","origin")}
                    response = client.request(self.command, self.path, content=payload, headers=hdrs)
                    status, body = response.status_code, response.content
                    if path == "/api/v1/bms/ota/preview" and status == 200:
                        previews.append(response.json())
                else:
                    status, body = 405, b"{}"
                self.send_response(status)
                self.send_header("Content-Type","application/json")
                self.send_header("Access-Control-Allow-Origin", base)
                self.send_header("Access-Control-Allow-Credentials","true")
                self.send_header("Access-Control-Allow-Headers","Content-Type,X-CSRF-Token")
                self.send_header("Access-Control-Allow-Methods","GET,POST,OPTIONS")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                try: self.wfile.write(body)
                except (ConnectionResetError, BrokenPipeError, ConnectionAbortedError): pass
            do_POST = do_GET = do_OPTIONS = handle_api

        server = ThreadingHTTPServer(("127.0.0.1",0),ApiProxy)
        target = f"http://127.0.0.1:{server.server_port}"
        serve_thread = threading.Thread(target=server.serve_forever,daemon=True)
        serve_thread.start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=chrome, headless=True)
                for profile, opts in [
                    ("desktop", {"viewport":{"width":1440,"height":960}}),
                    ("mobile", {k:v for k,v in pw.devices["Pixel 7"].items() if k != "default_browser_type"}),
                ]:
                    ctx = browser.new_context(**opts, service_workers="block")
                    ctx.route_web_socket("**/ws/**", lambda ws: ws.close(code=1000))
                    def guard(r):
                        url = urlsplit(r.request.url)
                        if url.path.startswith("/api/"):
                            r.continue_(url=target+url.path+("?" + url.query if url.query else ""))
                        elif url.hostname in ("localhost","127.0.0.1") and r.request.method == "GET":
                            r.continue_()
                        else:
                            r.abort()
                    ctx.route("**/*",guard)
                    page = ctx.new_page()
                    page.set_default_timeout(15000)
                    page.on("pageerror",lambda e:page_errors.append(str(e)))
                    def open_page(path, heading):
                        page.goto(base+path,wait_until="domcontentloaded")
                        expect(page.get_by_role("heading",name=heading,exact=True)).to_be_visible()
                        strip = page.get_by_role("region",name="Gateway connection details")
                        for value in ("-67 dBm","11","192.0.2.32","v1.0.0","0h 2m 4s","Live from ESP32"):
                            expect(strip.get_by_text(value,exact=True)).to_be_visible()
                        assert strip.evaluate("(e)=>e.scrollWidth<=e.clientWidth+1"), f"{profile} {path} header overflows"
                        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), f"{profile} {path} page overflows"
                        return strip
                    strip = open_page("/can","CAN data")
                    assert strip.evaluate("(e)=>e.nextElementSibling?.getAttribute('aria-label')")=="Periodic CAN transmission"
                    strip = open_page("/ota","OTA-TMU")
                    page.get_by_label("Firmware file").set_input_files(source)
                    candidate = page.locator("dt").filter(has_text=re.compile("^Target version$")).locator("xpath=following-sibling::dd[1]")
                    expect(candidate).to_have_text("v"+version)
                    expect(page.get_by_text("Different version", exact=True)).to_be_visible()
                    strip = open_page("/ota-bms","OTA-BMS")
                    assert strip.evaluate("(e)=>e.previousElementSibling?.getAttribute('aria-label')")=="Programming connection"
                    expect(page.get_by_text("Gateway ready",exact=True)).to_be_visible()
                    page.get_by_role("radio",name=re.compile("Calibration")).check()
                    page.get_by_label("BMS firmware file").set_input_files(calibration)
                    review = page.locator(".ob-review")
                    for value in ("Image validated","6.4.2","F8EDD468","F8 ED D4 68 00 00 00 01","HW 6 · Customer 50 · Internal 19"):
                        expect(review.get_by_text(value,exact=True)).to_be_visible()
                    slider = page.get_by_role("slider",name="Slide to program calibration on instance 1")
                    expect(slider).to_be_enabled()
                    slider.scroll_into_view_if_needed()
                    box = slider.bounding_box()
                    travel = page.locator(".ob-slide-travel").bounding_box()["width"]
                    x = box["x"]+box["width"]/2
                    y = box["y"]+box["height"]/2
                    initial = len(starts)
                    if profile == "mobile":
                        cdp = ctx.new_cdp_session(page)
                        def drag(fraction):
                            def touch(kind, pts):
                                cdp.send("Input.dispatchTouchEvent",{"type":kind,"touchPoints":pts})
                            touch("touchStart",[{"x":x,"y":y}])
                            for i in range(1,7):
                                touch("touchMove",[{"x":x+travel*fraction*i/6,"y":y}])
                            touch("touchEnd",[])
                    else:
                        def drag(fraction):
                            page.mouse.move(x,y); page.mouse.down()
                            page.mouse.move(x+travel*fraction,y,steps=8); page.mouse.up()
                    drag(.55)
                    expect(slider).to_have_attribute("aria-valuenow","0")
                    assert len(starts)==initial
                    drag(1)
                    expect(page.get_by_text("Browser check intercepted programming request",exact=True)).to_be_visible()
                    assert len(starts)==initial+1
                    assert starts[-1] == {"token":previews[-1]["token"],"confirmation":previews[-1]["confirmation"]}
                    results[profile] = {"routes": ["/can","/ota","/ota-bms"], "layout":"fits viewport",
                                        "tmu_image":version, "calibration":"6.4.2",
                                        "crc":"F8EDD468","partial_drag":0,"completed_drag":1}
                    ctx.close()
                browser.close()
        finally:
            server.shutdown()
            server.server_close()
            serve_thread.join()
        assert not page_errors, page_errors
        assert client.get("/api/v1/bms/jobs").json()["jobs"] == []
        print(json.dumps(results,indent=2),flush=True)
    runtime.db.engine.dispose()

if __name__=="__main__":
    with tempfile.TemporaryDirectory(prefix="navsphere-ui-check-") as temp:
        run(Path(temp))
