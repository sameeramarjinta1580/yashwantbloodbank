"""Run against a disposable local database only. Creates a template version."""
import os, requests, secrets
s=requests.Session()
s.trust_env=False
base='http://127.0.0.1:8080/api/'
def call(method,path,expected=200,**kw):
 r=s.request(method,base+path,timeout=30,allow_redirects=False,**kw)
 assert r.status_code==expected,(path,expected,r.status_code,r.text[:120])
 print(method,path,r.status_code)
 if r.content and r.ok:return r.json()
def csrf():
 c=call('GET','csrf')
 s.headers[c['header']]=c['token']
call('GET','admin/donors',401)
call('POST','register',403,json={})
csrf()
call('POST','login',401,data=dict(username='admin',password='invalid'))
call('POST','login',204,data=dict(username='admin',password=os.environ['INITIAL_ADMIN_PASSWORD']))
csrf()
phone='9'+str(secrets.randbelow(10**9)).zfill(9)
d=dict(name='अनया पाटील',phone=phone,age=29,group='A−',district='जळगाव',city='रावेर',state='महाराष्ट्र',before=False,urgent=True,consent=True)
tpl=call('GET','admin/templates/latest')
admin=s
s=requests.Session()
s.trust_env=False
csrf()
call('POST','register',400,json=dict(d,consent=False))
call('POST','register',400,json=dict(d,date='2020-01-01'))
assert call('POST','register',201,json=d)==tpl
call('POST','register',409,json=dict(d,phone='+91 '+phone))
call('GET','admin/dashboard',401)
s=admin
r=call('GET','admin/donors',params=dict(search=phone,district=d['district'],group='A-'))
assert r['matches']==1 and r['items'][0]['full_name']==d['name']
path='admin/donors/'+str(r['items'][0]['id'])
call('PUT',path,204,json=dict(d,age=30))
assert call('GET',path)['age_at_registration']==30
assert call('GET','admin/dashboard')['groups']
call('POST','admin/templates',400,json={'size':500})
v=call('POST','admin/templates',201,json={'title':'रक्तदान संकल्प'})
assert call('GET','admin/templates/latest')['id']==v['id']
assert call('GET',path)['template_id']==tpl['id']
assert call('GET','admin/templates/'+str(tpl['id']))==tpl
call('DELETE',path,204)
call('GET',path,404)
call('POST','logout',204)
call('GET','admin/donors',401)
