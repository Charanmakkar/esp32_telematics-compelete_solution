from pathlib import Path
from collections import Counter
from datetime import datetime, timezone
import csv, json, re, secrets, sys, traceback
from urllib.parse import urlsplit
from sqlalchemy import select,delete,func
from playwright.sync_api import sync_playwright,expect
repo=Path.cwd()
sys.path.insert(0,str(repo/"backend"))
from app.core.config import Settings
from app.core.security import hash_password
from app.database.connection import Database
from app.database.models import User,LoginSession
out=Path(__file__).with_name("browser-regression.json")
name="regress_"+secrets.token_hex(8);pw=secrets.token_urlsafe(32)
db=Database(Settings(_env_file=repo/"backend/.env"))
report={"started_utc":datetime.now(timezone.utc).isoformat(),"browser":None,"hosts":{},"cleanup":False}
allowed={"/api/v1/auth/login","/api/v1/auth/logout","/api/v1/activity/interactions"}
def short(value):return str(value).replace(pw,"[redacted]").replace(name,"[viewer]")[:250]
routes=[("/","Telemetry overview"),("/controls","Device controls")]+[(f"/analytics/analog-{i}",f".*{i}.*analytics") for i in range(1,7)]+[("/can","CAN data"),("/bms","BMS diagnostics"),("/ota","OTA over Wi-Fi"),("/ota-bms","OTA-BMS"),("/activity","Activity log"),("/guide","Project guide"),("/account","Account & security"),("/system-architecture","")]
with db.session() as s:
    u=User(username=name,password_hash=hash_password(pw),role="viewer",active=True,must_change_password=False)
    s.add(u);s.commit();uid=u.id
try:
    with sync_playwright() as pl:
        br=pl.chromium.launch(executable_path=r"C:/Program Files/Google/Chrome/Application/chrome.exe",headless=True,timeout=30000)
        report["browser"]="Chrome "+br.version
        for base in ["http://localhost:5173","http://192.168.10.102:5173"]:
            data=report["hosts"][base]={"routes":{},"console":[],"http_errors":[],"page_errors":[],"request_failures":[],"blocked_mutations":[],"auth":{},"http_counts":{},"post_counts":{}}
            counts=Counter();posts=Counter()
            current={"route":"/login"};safe_hostname=urlsplit(base).hostname
            ctx=br.new_context(viewport={"width":1440,"height":1000},locale="en-US",timezone_id="Asia/Kolkata",accept_downloads=True)
            pg=ctx.new_page();pg.set_default_timeout(7500)
            def guard(route):
                q=route.request; path=urlsplit(q.url).path
                if q.method not in ("GET","HEAD","OPTIONS"):
                    posts[path]+=1
                    if q.method!="POST" or path not in allowed:
                        data["blocked_mutations"].append([current["route"],q.method,path]);return route.abort()
                route.continue_()
            def resp(r):
                path=urlsplit(r.url).path
                if urlsplit(r.url).hostname!=safe_hostname:return
                counts[r.status]+=1
                if r.status>=400:data["http_errors"].append([current["route"],r.status,path])
            def console(m):
                if m.type in ("error","warning"):data["console"].append([current["route"],m.type,short(m.text),urlsplit(m.location.get("url","")).path])
            pg.route("**/*",guard);pg.on("response",resp);pg.on("console",console)
            pg.on("pageerror",lambda err:data["page_errors"].append([current["route"],short(err)]))
            pg.on("requestfailed",lambda req: data["request_failures"].append([current["route"],urlsplit(req.url).path,short(req.failure)]) if req.failure!="net::ERR_ABORTED" else None)
            try:
                pg.goto(base+"/controls",wait_until="domcontentloaded")
                expect(pg.get_by_role("heading",name="Welcome to NavSphere")).to_be_visible()
                assert urlsplit(pg.url).path=="/login";data["auth"]["protected_redirect"]=True
                pg.locator("#username").fill(name);pg.locator("#password").fill(pw)
                pg.get_by_role("button",name=re.compile("Sign in",re.I)).click()
                expect(pg.get_by_role("heading",name="Device controls")).to_be_visible();assert urlsplit(pg.url).path=="/controls"
                data["auth"]["viewer_login"]=True;data["routes"]["/login"]={"ok":True,"assertions":["anonymous redirect to sign-in","viewer sign-in"]}
                health=ctx.request.get(base+"/api/v1/health/ready");assert health.status==200 and all(health.json().values());data["ready"]=health.json()
                version=ctx.request.get(base+"/sw-version.json"); assert version.status==200; data["version"]=version.json()
                for route,heading in routes:
                    current["route"]=route
                    checks=[]; obs={};rec=data["routes"][route]={"ok":False,"assertions":checks,"observations":obs}
                    try:
                        pg.goto(base+route,wait_until="domcontentloaded",timeout=20000)
                        if heading:
                            expect(pg.get_by_role("heading",name=re.compile("^"+heading+"$",re.I)).first).to_be_visible();checks.append("page heading")
                        if route=="/":
                            expect(pg.get_by_role("heading",name="System health",exact=True)).to_be_visible()
                            expect(pg.get_by_text("Live stream connected",exact=True).first).to_be_visible()
                            checks.extend(["system health","live WebSocket"])
                        elif route.startswith("/analytics/"):
                            pg.get_by_role("button",name="Historical",exact=True).click()
                            expect(pg.get_by_role("button",name="Historical",exact=True)).to_have_class(re.compile("active"))
                            csvbtn=pg.get_by_role("button",name="Export plotted CSV")
                            expect(csvbtn).to_be_enabled(timeout=12000)
                            with pg.expect_download(timeout=8500) as pending:csvbtn.click()
                            download=pending.value
                            with Path(download.path()).open(encoding="utf-8-sig",newline="") as f:
                                rows=list(csv.reader(f))
                            assert rows[0]==["timestamp_utc","timestamp_local","channel","value_mv"] and len(rows)>1
                            channel=route.split("/")[-1].replace("-","_");assert all(row[2]==channel for row in rows[1:]) and any(row[3] for row in rows[1:])
                            obs["csv_samples"]=len(rows)-1;checks.extend(["historical view","CSV header/channel and nonempty values"])
                            pg.get_by_role("button",name="Live",exact=True).click();expect(pg.get_by_role("button",name="Live",exact=True)).to_have_class(re.compile("active"));checks.append("live view")
                        elif route=="/controls":
                            b=pg.locator(".control-buttons button");expect(b).to_have_count(4);assert all(q.is_disabled() for q in b.all())
                            expect(pg.get_by_text("Read-only access",exact=True)).to_be_visible();expect(pg.get_by_role("heading",name="Command activity",exact=True)).to_be_visible();checks.extend(["all four GPIO actions disabled","viewer role shown","command history"])
                        elif route=="/can":
                            sel=pg.get_by_label("CAN frame view");expect(sel).to_have_value("current");sel.select_option("all");expect(sel).to_have_value("all");sel.select_option("current")
                            pg.locator("#can-live-search").fill("0x123");pg.get_by_role("button",name="Clear search").click();expect(pg.locator("#can-live-search")).to_have_value("")
                            pg.locator("summary").filter(has_text="CAN statistics").click();expect(pg.get_by_role("heading",name="Bus and protocol reference")).to_be_visible()
                            lib=pg.locator("summary").filter(has_text="DBC library");expect(lib).to_contain_text(re.compile(r"[1-9]\d* files"));obs["dbc_summary"]=lib.inner_text()
                            expect(pg.get_by_role("heading",name="Periodic CAN transmission")).to_be_visible()
                            assert not pg.locator(".can-transmit button:enabled").count();checks.extend(["current and all run filters","search and clear","statistics and protocol panel","nonempty DBC library","viewer has no TX action"])
                        elif route=="/bms":
                            catalog=ctx.request.get(base+"/api/v1/bms/catalog");assert catalog.status==200;raw=catalog.json()
                            obs["catalog_services"]=len(raw["services"]);obs["catalog_workflows"]=len(raw["presets"]);obs["catalog_error"]=raw.get("error")
                            if raw.get("error"):expect(pg.get_by_role("alert").filter(has_text=raw["error"])).to_be_visible();checks.append("backend catalog error visible")
                            quick=pg.locator(".bms-quick-actions button");expect(quick).to_have_count(5);assert all(b.is_disabled() for b in quick.all())
                            pg.get_by_role("button",name="CDD services",exact=True).click();pg.get_by_label("Search commands").fill("serial");pg.get_by_role("button",name="Script workflows",exact=True).click();checks.extend(["five quick-read buttons disabled","catalog tabs and search"])
                        elif route=="/ota":
                            f=pg.get_by_label("Firmware file",exact=True);expect(f).to_be_disabled();expect(pg.get_by_role("button",name="Install firmware over Wi-Fi")).to_be_disabled()
                            expect(pg.get_by_role("heading",name=re.compile("Running on"))).to_be_visible()
                            live=ctx.request.get(base+"/api/v1/ota").json();chip=live.get("chip") or {}
                            obs["chip"]={k:chip.get(k) for k in ("source","version","build","partition","confirmed","image_sha256")}
                            if chip.get("image_sha256"):expect(pg.locator(".ota-hash").first).to_have_text(chip["image_sha256"]);checks.append("rendered chip SHA-256 agrees with API")
                            checks.extend(["viewer upload disabled","installation disabled"])
                        elif route=="/ota-bms":
                            expect(pg.get_by_label("BMS firmware file")).to_be_disabled()
                            expect(pg.get_by_role("button",name="Check BMS connection")).to_be_disabled()
                            expect(pg.locator("#ob-instance")).to_be_disabled();expect(pg.get_by_text("Uploading and programming require an administrator with an updated password.",exact=True)).to_be_visible()
                            expect(pg.get_by_role("heading",name="Flash history",exact=True)).to_be_visible();checks.extend(["file upload, target selection and probe disabled","administrator requirement shown","flash history visible"])
                        elif route=="/guide":
                            box=pg.locator("#guide-search");box.fill("firmware")
                            l=pg.get_by_role("link",name="ESP32 firmware updates",exact=True);l.click()
                            expect(pg.locator("article#guide-article")).to_have_attribute("aria-label","ESP32 firmware updates");assert len(pg.locator("#guide-article").inner_text())>800;checks.extend(["chapter searching","guide chapter renders"])
                        elif route=="/system-architecture":
                            frame=pg.frame_locator('iframe[title="System-Architecture"]');expect(frame.locator("h1").first).to_be_visible()
                            assert len(frame.locator("body").inner_text())>1000;obs["iframe_heading"]=frame.locator("h1").first.inner_text();checks.extend(["architecture iframe rendered","nonempty diagram document"])
                        elif route=="/activity":
                            expect(pg.get_by_role("heading",name="Event history")).to_be_visible();checks.append("event history")
                        elif route=="/account":
                            assert pg.locator("input[type=password]").count()>0;checks.append("account password change form present")
                        pg.wait_for_timeout(160);rec["ok"]=True
                    except Exception as exc:
                        rec["error"]=short(exc);rec["headings"]=pg.locator("h1,h2").all_text_contents()[:4]
                current["route"]="/logout"
                pg.get_by_role("button",name="Sign out").click();expect(pg.get_by_role("heading",name="Welcome to NavSphere")).to_be_visible()
                assert ctx.request.get(base+"/api/v1/auth/me").status==401;data["auth"]["logout_revoked"]=True
            except Exception as exc:data["setup_or_logout_error"]=short(exc)
            finally:
                ctx.close();data["http_counts"]=dict(counts);data["post_counts"]=dict(posts)
        br.close()
finally:
    with db.session() as s:
        candidate=s.scalar(select(User).where(User.id==uid,User.username==name))
        assert candidate and candidate.role=="viewer";s.execute(delete(LoginSession).where(LoginSession.user_id==uid));s.delete(candidate);s.commit()
        report["cleanup"]=s.scalar(select(func.count()).select_from(User).where(User.username==name))==0 and s.scalar(select(func.count()).select_from(LoginSession).where(LoginSession.user_id==uid))==0
    db.engine.dispose()
    report["ended_utc"]=datetime.now(timezone.utc).isoformat()
    out.write_text(json.dumps(report,indent=2),encoding="utf-8")
    for host,data in report["hosts"].items():
        print(host, "routes",sum(p["ok"] for p in data["routes"].values()),"/",len(data["routes"]),"failures",{key:value.get("error") for key,value in data["routes"].items() if not value["ok"]},"auth",data["auth"],"setup",data.get("setup_or_logout_error"),"page errors",data["page_errors"],"http",data["http_errors"],"request failures",data["request_failures"],"blocked",data["blocked_mutations"])
    print("temporary viewer and sessions removed",report["cleanup"])
