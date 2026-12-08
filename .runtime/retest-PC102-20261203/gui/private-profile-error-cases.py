from pathlib import Path
import json,secrets,sys,re
from datetime import datetime,timezone
from urllib.parse import urlsplit
from sqlalchemy import select,delete,func
from playwright.sync_api import expect,sync_playwright
repo=Path.cwd();sys.path.insert(0,str(repo/"backend"))
from app.core.config import Settings
from app.core.security import hash_password
from app.database.connection import Database
from app.database.models import User,LoginSession
db=Database(Settings(_env_file=repo/"backend/.env"))
name="failure_case_"+secrets.token_hex(8);pw=secrets.token_urlsafe(30)
out={"utc":datetime.now(timezone.utc).isoformat(),"scope":"Private browser only; injected synthetic GET 503s, no service failure or hardware operation", "cases":{}, "cleanup":False,"unexpected_mutations":[]}
with db.session() as s:
    u=User(username=name,password_hash=hash_password(pw),role="viewer",active=True,must_change_password=False);s.add(u);s.commit();uid=u.id
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=r"C:/Program Files/Google/Chrome/Application/chrome.exe",headless=True)
        ctx=browser.new_context();pg=ctx.new_page()
        def guard(r):
            q=r.request
            if q.method not in ("GET","HEAD","OPTIONS") and (q.method!="POST" or urlsplit(q.url).path not in ("/api/v1/auth/login","/api/v1/auth/logout","/api/v1/activity/interactions")):
                out["unexpected_mutations"].append([q.method,urlsplit(q.url).path]);return r.abort()
            r.continue_()
        pg.route("**/*",guard)
        base="http://localhost:5173";pg.goto(base+"/login",wait_until="domcontentloaded")
        pg.locator("#username").fill(name);pg.locator("#password").fill(pw);pg.get_by_role("button",name=re.compile("sign in",re.I)).click()
        expect(pg.get_by_role("heading",name="Telemetry overview")).to_be_visible(timeout=12000)
        pg.goto(base+"/ota",wait_until="domcontentloaded")
        expect(pg.get_by_text("Live report from chip",exact=True)).to_be_visible(timeout=12000)
        ota="**/api/v1/ota?*";pg.route(ota,lambda r:r.fulfill(status=503,json={"detail":"Private profile test"}))
        expect(pg.get_by_text("Last seen — device not confirmed online",exact=True)).to_be_visible(timeout=10000)
        expect(pg.get_by_role("button",name="Install firmware over Wi-Fi")).to_be_disabled()
        pg.unroute(ota);expect(pg.get_by_text("Live report from chip",exact=True)).to_be_visible(timeout=10000)
        out["cases"]["ESP32 OTA status loss and recovery"]={"pass":True,"indication":"Last seen — device not confirmed online","recovery":"Live report from chip","install_disabled":True}
        bms="**/api/v1/bms/ota?*";pg.route(bms,lambda r:r.fulfill(status=503,json={"detail":"Private profile test"}))
        pg.goto(base+"/ota-bms",wait_until="domcontentloaded");expect(pg.get_by_text("Status unavailable",exact=True)).to_be_visible(timeout=10000)
        expect(pg.get_by_role("button",name="Check BMS connection")).to_be_disabled()
        pg.unroute(bms);expect(pg.get_by_text("Status unavailable",exact=True)).not_to_be_visible(timeout=12000)
        out["cases"]["BMS OTA status loss and recovery"]={"pass":True,"indication":"Status unavailable","probe_disabled":True,"status_recovered":True}
        pg.get_by_role("button",name="Sign out").click();ctx.close();browser.close()
except Exception as e:out["error"]=str(e).replace(name,"[viewer]").replace(pw,"[redacted]")[:260]
finally:
    with db.session() as s:
        u=s.scalar(select(User).where(User.id==uid,User.username==name));assert u and u.role=="viewer";s.execute(delete(LoginSession).where(LoginSession.user_id==uid));s.delete(u);s.commit()
        out["cleanup"]=not s.scalar(select(func.count()).select_from(User).where(User.username==name)) and not s.scalar(select(func.count()).select_from(LoginSession).where(LoginSession.user_id==uid))
    db.engine.dispose();Path(__file__).with_name("private-profile-error-cases.json").write_text(json.dumps(out,indent=2),encoding="utf-8");print(out)
