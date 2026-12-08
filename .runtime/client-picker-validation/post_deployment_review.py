import hashlib,json,re,secrets,sys
from pathlib import Path
from datetime import datetime,timezone
from urllib.parse import urlsplit,parse_qs
from playwright.sync_api import expect,sync_playwright
from sqlalchemy import select,func,delete
project=Path.cwd();sys.path.insert(0,str(project/"backend"))
from app.core.config import Settings
from app.core.security import hash_password
from app.database.models import User,LoginSession
from app.database.connection import Database
src=Path("D:/be_repo/45_Release/abs_hv_bms_release/application/abs_app.hex")
firmware=src.read_bytes()
def sha(b):return hashlib.sha256(b).hexdigest()
def read_version(hextxt):
    beginning=bytearray()
    for line in hextxt.splitlines():
        rec=bytes.fromhex(line.decode().strip()[1:])
        if rec[3]==0:beginning.extend(rec[4:4+rec[0]])
        if len(beginning)>=32:break
    if beginning[4:10]!=bytes.fromhex("000000014ea2"):raise AssertionError("Expected BMS application version descriptor missing")
    return ".".join(str(i) for i in beginning[10:13])
raw_sha=sha(firmware);expected_version=read_version(firmware)
out=Path(__file__).with_name("post-deployment-review.json")
report={"started_utc":datetime.now(timezone.utc).isoformat(),"payload_bytes":len(firmware),"sha256":raw_sha,"firmware_version_from_file":expected_version,"base":"http://192.168.10.102:5173","profiles":{},"blocked_mutations":[]}
name="picker_admin_"+secrets.token_hex(9);pw=secrets.token_urlsafe(32)
db=Database(Settings(_env_file=project/"backend/.env"))
with db.session() as s:
    u=User(username=name,role="admin",active=True,must_change_password=False,password_hash=hash_password(pw));s.add(u);s.commit();uid=u.id
try:
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=r"C:/Program Files/Google/Chrome/Application/chrome.exe",headless=True)
        base=report["base"]
        cases=[("laptop",{"viewport":{"width":1440,"height":900},"is_mobile":False,"has_touch":False}),("mobile",{k:v for k,v in p.devices["Pixel 7"].items() if k!="default_browser_type"})]
        for label,opts in cases:
            ctx=b.new_context(**opts);pg=ctx.new_page();qname="local "+label+" "+secrets.token_hex(14)+".hex"
            detail=report["profiles"][label]={"remote_name":qname,"viewport":pg.viewport_size,"emulated_touch":opts["has_touch"],"chooser":False,"pass":False}
            def guard(rt):
                r=rt.request;path=urlsplit(r.url).path
                if r.method not in ("GET","HEAD","OPTIONS") and (r.method!="POST" or path not in ("/api/v1/auth/login","/api/v1/auth/logout","/api/v1/activity/interactions","/api/v1/bms/ota/preview")):
                    report["blocked_mutations"].append([label,r.method,path]);return rt.abort()
                rt.continue_()
            pg.route("**/*",guard)
            try:
                assert not (src.parent/qname).exists() and not (project/"bms_images"/qname).exists()
                pg.goto(base+"/login",wait_until="domcontentloaded");pg.locator("#username").fill(name);pg.locator("#password").fill(pw);pg.get_by_role("button",name=re.compile("sign in",re.I)).click()
                expect(pg.get_by_role("heading",name="Telemetry overview")).to_be_visible(timeout=12000)
                pg.goto(base+"/ota-bms",wait_until="domcontentloaded")
                expect(pg.get_by_role("heading",name="OTA-BMS",exact=True)).to_be_visible()
                expect(pg.get_by_text("Choose a HEX file from this device",exact=True)).to_be_visible()
                picker=pg.get_by_label("BMS firmware file");expect(picker).to_be_enabled()
                detail["native_accept"]=picker.get_attribute("accept")
                assert not picker.get_attribute("accept"),"Platform file manager must allow browsing client files"
                before=ctx.request.get(base+"/api/v1/bms/ota?device_id=ESP32_001").json()
                jobids=lambda state: sorted(str(x["id"]) for x in state.get("jobs",[]))
                with pg.expect_file_chooser(timeout=8000) as event:
                    if opts["has_touch"]:picker.tap()
                    else:picker.click()
                detail["chooser"]=True
                with pg.expect_response(lambda r:urlsplit(r.url).path=="/api/v1/bms/ota/preview" and r.request.method=="POST",timeout=35000) as awaited:
                    event.value.set_files({"name":qname,"mimeType":"application/octet-stream","buffer":firmware})
                res=awaited.value;req=res.request;query=parse_qs(urlsplit(req.url).query)
                assert query.get("filename")==[qname] and query.get("allow_file_review")==["true"]
                assert req.method=="POST" and req.headers["content-type"]=="application/octet-stream"
                # Request bodies are not dumped: CDP may omit large bodies from instrumentation.
                posted=req.post_data_buffer
                detail.update({"posted_size":len(posted) if posted is not None else None,"posted_sha256":sha(posted) if posted is not None else None,"status":res.status})
                if posted is not None:assert len(posted)==len(firmware) and sha(posted)==raw_sha
                obj=res.json()
                if res.status!=200:raise AssertionError("Preview failed: "+str(obj.get("detail","unknown"))[:200])
                im=obj["image"]
                detail.update({"response_sha256":im.get("sha256"),"response_version":im.get("version"),"response_filename":im.get("name"),"data_bytes":im.get("bytes"),"review_has_token":bool(obj.get("token")),"workflow_error":obj.get("workflow_error")})
                assert im["sha256"]==raw_sha and im["version"]==expected_version and im["name"]==qname and im["bytes"]>0
                panel=pg.locator(".ob-review");expect(panel).to_be_visible();expect(panel.get_by_text(qname,exact=True)).to_be_visible();expect(panel.get_by_text(expected_version,exact=True)).to_be_visible();expect(panel.get_by_text(raw_sha,exact=True)).to_be_visible()
                detail["review_heading"]=panel.get_by_role("heading").first.inner_text()
                assert obj.get("token") and detail["review_heading"]=="Image validated","Only file metadata review available"
                confirm=pg.locator("#ob-confirm");expect(confirm).to_have_value("")
                assert pg.locator(".ob-program").is_disabled()
                after=ctx.request.get(base+"/api/v1/bms/ota?device_id=ESP32_001").json()
                detail["same_job_history"]=jobids(before)==jobids(after)
                assert detail["same_job_history"]
                assert not (src.parent/qname).exists() and not (project/"bms_images"/qname).exists()
                detail["no_named_server_file"]=True;detail["program_disabled"]=True;detail["pass"]=True
            except Exception as exc:
                detail["error"]=str(exc).replace(name,"[account]").replace(pw,"[private]")[:520]
            finally:ctx.close()
        b.close()
finally:
    with db.session() as s:
        u=s.scalar(select(User).where(User.id==uid,User.username==name));assert u and u.role=="admin"
        s.execute(delete(LoginSession).where(LoginSession.user_id==uid));s.delete(u);s.commit()
        report["temporary_account_and_sessions_removed"]=not s.scalar(select(func.count()).select_from(User).where(User.username==name)) and not s.scalar(select(func.count()).select_from(LoginSession).where(LoginSession.user_id==uid))
    db.engine.dispose()
    report["finished_utc"]=datetime.now(timezone.utc).isoformat()
    out.write_text(json.dumps(report,indent=2),encoding="utf-8")
    print(json.dumps(report,indent=2))
