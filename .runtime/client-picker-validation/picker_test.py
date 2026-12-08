import hashlib,json,re,secrets,sys
from pathlib import Path
from datetime import datetime,timezone
from urllib.parse import urlsplit,parse_qs
from playwright.sync_api import expect,sync_playwright
from sqlalchemy import select,func,delete
repo=Path.cwd()
sys.path.insert(0,str(repo/"backend"))
from app.core.config import Settings
from app.core.security import hash_password
from app.database.models import User,LoginSession,AuditEvent,BmsJob
from app.database.connection import Database
label=sys.argv[1] if len(sys.argv)>1 else "baseline"
if not re.fullmatch(r"[a-zA-Z0-9_-]+",label):raise ValueError("invalid report name")
report={"timestamp_utc":datetime.now(timezone.utc).isoformat(),"origin":"http://192.168.10.102:5173","profiles":{},"blocked_requests":[]}
name="picker_test_"+secrets.token_hex(8);pw=secrets.token_urlsafe(32)
def record(data):
    body=bytes([len(data),0,0,0])+data
    return (":"+ (body+bytes([(-sum(body))&255])).hex().upper()+"\r\n:00000001FF\r\n").encode()
def digest(b):return hashlib.sha256(b).hexdigest()
def cut(e):return str(e).replace(name,"[test-account]").replace(pw,"[private]")[:450]
db=Database(Settings(_env_file=repo/"backend/.env"))
with db.session() as s:
    user=User(username=name,role="admin",active=True,must_change_password=False,password_hash=hash_password(pw));s.add(user);s.commit();uid=user.id
try:
    with sync_playwright() as play:
        browser=play.chromium.launch(executable_path=r"C:/Program Files/Google/Chrome/Application/chrome.exe",headless=True)
        lan=report["origin"]
        cases=[("laptop", {"viewport":{"width":1440,"height":900},"is_mobile":False,"has_touch":False}),("mobile", {k:v for k,v in play.devices["Pixel 7"].items() if k!="default_browser_type"})]
        for device,options in cases:
            context=browser.new_context(**options)
            page=context.new_page()
            profile=report["profiles"][device]={"file_chooser_opened":False,"picker_input_type":"file","ui_error":None}
            def allow(route):
                request=route.request;path=urlsplit(request.url).path
                if request.method not in ("GET","HEAD","OPTIONS") and (request.method!="POST" or path not in ("/api/v1/auth/login","/api/v1/auth/logout","/api/v1/activity/interactions","/api/v1/bms/ota/preview")):
                    report["blocked_requests"].append([device,request.method,path]);return route.abort()
                route.continue_()
            page.route("**/*",allow)
            try:
                page.goto(lan+"/login",wait_until="domcontentloaded")
                page.locator("#username").fill(name);page.locator("#password").fill(pw)
                page.get_by_role("button",name=re.compile(r"sign in",re.I)).click()
                expect(page.get_by_role("heading",name="Telemetry overview")).to_be_visible(timeout=12000)
                page.goto(lan+"/ota-bms",wait_until="domcontentloaded")
                expect(page.get_by_role("heading",name="OTA-BMS",exact=True)).to_be_visible()
                picker=page.locator('input[type=file]').first
                expect(picker).to_be_enabled(timeout=10000)
                marker=("NavSphere-picker-"+device).encode()
                blob=record(marker)
                file_name="Client "+device+" + checks.hex"
                profile.update({"binary_sha256_expected":digest(blob),"expected_file_size":len(blob),"expected_filename":file_name,"viewport":page.viewport_size,"native_accept":picker.get_attribute("accept"),"touch":options.get("has_touch",False)})
                with page.expect_file_chooser(timeout=7000) as dialog:
                    if options.get("has_touch"):picker.tap(timeout=9000)
                    else:picker.click(timeout=9000)
                chooser=dialog.value;profile["file_chooser_opened"]=True
                with page.expect_response(lambda r:urlsplit(r.url).path=="/api/v1/bms/ota/preview" and r.request.method=="POST",timeout=10000) as pending:
                    chooser.set_files({"name":file_name,"mimeType":"application/octet-stream","buffer":blob})
                response=pending.value;req=response.request;query=parse_qs(urlsplit(req.url).query);received=req.post_data_buffer
                profile.update({"method":req.method,"request_path":urlsplit(req.url).path,"query":{k:v[0] for k,v in query.items()},"request_content_type":req.headers.get("content-type"),"browser_body_size":len(received) if received is not None else None,"browser_body_sha256":digest(received) if received is not None else None,"status_code":response.status,"response_detail":response.json().get("detail")})
                assert req.method=="POST" and req.headers.get("content-type")=="application/octet-stream" and query["filename"]==[file_name] and query["device_id"]==["ESP32_001"]
                assert received==blob,"Browser upload body differs"
                assert response.status==400 and "workflow is unavailable" in response.json()["detail"]
                alert=page.get_by_role("alert").filter(has_text=response.json()["detail"])
                expect(alert).to_be_visible(timeout=6500);profile["ui_error"]=alert.inner_text()
                profile["browser_pass"]=True
            except Exception as e:
                profile["browser_pass"]=False;profile["error"]=cut(e)
            finally:context.close()
        browser.close()
finally:
    with db.session() as s:
        user=s.scalar(select(User).where(User.id==uid,User.username==name))
        assert user and user.role=="admin"
        rows=s.scalars(select(AuditEvent).where(AuditEvent.actor==name,AuditEvent.action=="bms_ota_preview").order_by(AuditEvent.id)).all()
        report["server_audit"]=[{"size":row.details.get("upload_bytes"),"status":row.details.get("http_status")} for row in rows]
        report["jobs_submitted"]=s.scalar(select(func.count()).select_from(BmsJob).where(BmsJob.actor==name))
        s.execute(delete(LoginSession).where(LoginSession.user_id==uid));s.delete(user);s.commit()
        report["test_account_removed"]=s.scalar(select(func.count()).select_from(User).where(User.username==name))==0
        report["test_sessions_removed"]=s.scalar(select(func.count()).select_from(LoginSession).where(LoginSession.user_id==uid))==0
    db.engine.dispose()
    Path(__file__).with_name(label+".json").write_text(json.dumps(report,indent=2),encoding="utf-8")
    print(json.dumps(report,indent=2))
