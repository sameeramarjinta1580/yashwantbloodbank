"""Exercises a disposable, empty local test database only."""
import os,secrets,shutil
from playwright.sync_api import sync_playwright
from pathlib import Path
from tempfile import TemporaryDirectory
import fitz,openpyxl
url='http://127.0.0.1:8080'
phone='9'+str(secrets.randbelow(10**9)).zfill(9)
with TemporaryDirectory() as tmp,sync_playwright() as w:
 b=w.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 a=b.new_page()
 d=b.new_page(viewport=dict(width=375,height=812))
 for p in [a,d]:
  p.set_default_timeout(60000)
  p.on('pageerror',lambda e:print('JS error',str(e)[:100]))
  p.on('response',lambda r:print(r.status,r.url.split('?')[0]) if '/api/' in r.url else None)
  p.on('dialog',lambda x:(print(x.message),x.dismiss()))
 a.goto(url+'/admindonor')
 a.wait_for_selector('.login')
 a.screenshot(path=tmp+'/login.png',full_page=True)
 a.fill('[name=username]','admin')
 a.fill('[name=password]',os.environ['INITIAL_ADMIN_PASSWORD'])
 a.click('.login button')
 a.wait_for_selector('.stats')
 def tab(i):a.locator('.rail button').nth(i).click()
 tab(2)
 a.wait_for_selector('.preview img[src]')
 def publish():
  a.click('.editor .panel>button:first-of-type')
  a.get_by_text('Template saved').wait_for()
 a.click('.editor .back');publish()
 def register():
  d.goto(url)
  for k,v in dict(name='अनया पाटील',phone=phone,age='31',city='Raver',district='Jalgaon',state='Maharashtra',email='test@example.org').items():d.fill('[name='+k+']',v)
  for k in ['before','urgent','gender','group']:d.select_option('[name='+k+']','1')
  d.fill('[name=date]','2020-01-02')
  d.check('[name=consent]');d.click('form button')
 def save(p,selector,filename):
  with p.expect_download() as result:p.locator(selector).first.click()
  path=tmp+'/'+filename;result.value.save_as(path);return path
 register()
 d.wait_for_selector('main .summary');assert d.evaluate('document.body.scrollWidth')==375
 first=fitz.open(save(d,'main button','copy.pdf'))
 assert len(first)==2
 register();d.get_by_text('Blood donor already exists.').wait_for()
 a.fill('.editor input[type=text]','New template')
 publish();tab(0)
 a.wait_for_selector('tbody tr')
 tab(1)
 a.fill('[type=search]',phone)
 a.wait_for_selector('.tools')
 a.locator('.filters select').first.select_option('A+')
 a.wait_for_timeout(500)
 assert 'अनया पाटील' in a.inner_text('tbody')
 excel=openpyxl.load_workbook(save(a,'.records .panel .heading button','filtered.xlsx')).active
 assert excel.max_row==2 and excel['B2'].value==phone
 second=fitz.open(save(a,'.tools button:nth-child(3)','reprint.pdf'))
 assert first[0].get_pixmap().samples==second[0].get_pixmap().samples
 a.click('.tools button:nth-child(2)')
 a.fill('dialog [name=name]','Test edit')
 a.click('dialog form > button')
 a.get_by_text('Test edit',exact=True).first.wait_for()
 a.reload();a.wait_for_selector('.stats');tab(1);a.fill('[type=search]',phone)
 a.wait_for_selector('.tools');assert 'Test edit' in a.inner_text('tbody')
 a.click('.tools button:last-child');a.click('dialog form > button')
 a.wait_for_selector('tbody tr',state='detached')
 tab(2);a.wait_for_selector('.preview img[src]');a.click('.editor .back');publish()
 tab(3);a.wait_for_url(url+'/')
 assert a.request.get(url+'/api/admin/donors').status==401
 print('End-to-end checks passed')
