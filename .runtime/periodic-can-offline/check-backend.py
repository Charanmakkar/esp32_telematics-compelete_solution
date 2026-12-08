from pathlib import Path
from datetime import datetime
import json, secrets, sys, time
from urllib.request import Request, build_opener, HTTPCookieProcessor
from http.cookiejar import CookieJar
from sqlalchemy import delete, select, func
root=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(root/'backend'))
from app.core.config import Settings
from app.core.security import hash_password
from app.database.connection import Database
from app.database.models import BmsJob,Command,User,LoginSession
mode=sys.argv[1]
assert mode in {'prepare','pre-restart','post-deploy'}
db=Database(Settings(_env_file=root/'backend/.env'))
http=build_opener(HTTPCookieProcessor(CookieJar()))
url='http://127.0.0.1:8000/api/v1/'
def api(path,body=None):
    req=Request(url+path,data=json.dumps(body).encode() if body is not None else None,headers={'Content-Type':'application/json'})
    with http.open(req,timeout=5) as resp:
        assert resp.status==200
        return json.load(resp)
username='link_verify_'+secrets.token_hex(8)
secret=secrets.token_urlsafe(32)
with db.session() as s:
    u=User(username=username, password_hash=hash_password(secret),role='viewer',active=True,must_change_password=False)
    s.add(u)
    s.commit()
    uid=u.id
result={}
try:
    assert api('auth/login',{'username':username,'password':secret})['user']['role']=='viewer'
    result['viewer_role']=api('auth/me')['user']['role']
    result['ready']=api('health/ready')
    until=time.monotonic()+(55 if mode=='post-deploy' else 0)
    while True:
        ota=api('ota')
        can=api('can/tx')
        chip=ota.get('chip') or {}
        link=can.get('link') or {}
        same=(can.get('boot_id') and can['boot_id']==chip.get('boot_id')) is True
        if (same and isinstance(link.get('wifi_rssi_dbm'),int) and 0<=link.get('age_seconds',100)<8) or time.monotonic()>=until:
            break
        time.sleep(1)
    bms=api('bms/ota')
    result.update({'time':datetime.now().astimezone().isoformat(timespec='seconds'),'bms_ready':bms['ready'],'bms_reason':bms.get('reason'),'esp_ota_busy':ota['busy'],'esp_ota_has_prepared':bool(ota.get('prepared')),'esp_ota_job_state':(ota.get('job') or {}).get('status'),'can_http_status':200,'can_mode':can.get('mode'),'periodic_enabled':(can.get('state') or {}).get('enabled'),'link_field_present':'link' in can,'can_boot':can.get('boot_id'),'chip_boot':chip.get('boot_id'),'same_boot':same,'chip_rssi_dbm':chip.get('wifi_rssi_dbm'),'link':link})
    with db.session() as s:
        result['bms_queued_or_running']=s.scalar(select(func.count()).select_from(BmsJob).where(BmsJob.status.in_(['queued','running'])))
        original=s.get(BmsJob,'fbacf23a-fc61-40b0-9a7f-0fbba43f0593')
        result['operator_application_job_state']=original.status if original else None
        result['subsequent_operator_jobs']=s.scalar(select(func.count()).select_from(BmsJob).where(BmsJob.created_at>original.created_at)) if original else 0
        result['pending_or_accepted_controls']=s.scalar(select(func.count()).select_from(Command).where(Command.status.in_(['pending','accepted'])))
finally:
    with db.session() as s:
        u=s.get(User,uid)
        assert u.username==username and u.role=='viewer'
        s.execute(delete(LoginSession).where(LoginSession.user_id==uid))
        s.delete(u)
        s.commit()
    result['viewer_removed']=True
    db.engine.dispose()
print(json.dumps(result, indent=2))
(root/'.runtime/periodic-can-offline'/('backend-'+mode+'.json')).write_text(json.dumps(result,indent=2),encoding='utf8')
if mode=='post-deploy':
    assert result['ready']['ready'] and result['same_boot'] and result['link_field_present']
    assert isinstance(result['link'].get('wifi_rssi_dbm'),int) and result['link']['age_seconds']<8
else:
    assert result['ready']['ready'] and not result['esp_ota_busy'] and not result['esp_ota_has_prepared']
    assert result['bms_queued_or_running']==0 and result['pending_or_accepted_controls']==0


if mode=='pre-restart':
    assert result['operator_application_job_state'] not in ('queued','running') and result['subsequent_operator_jobs']==0
