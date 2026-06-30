"""file:// 직접 캡쳐 — 사용자가 실제 보는 그대로"""
import os, sys, io
os.environ['PYTHONIOENCODING']='utf-8'
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE_DIR = Path(__file__).resolve().parent.parent
OUT = Path(__file__).resolve().parent / "captures_file"
OUT.mkdir(exist_ok=True)

def f_url(rel):
    return 'file:///' + str((BASE_DIR / rel).resolve()).replace('\\', '/')

ROLE_FILE = {'c':'user','a':'admin','itcen':'itcen'}
PAGES = []
PAGES.append(('login', None, 'login.html'))
for role in ['c','a','itcen']:
    PAGES.append((f'dash-{role}', role, f'index-{role}.html'))
for lv in range(1,8):
    for role, fname in ROLE_FILE.items():
        PAGES.append((f'lv{lv}-{role}', role, f'lv{lv}/{fname}.html'))

with sync_playwright() as p:
    b = p.chromium.launch(headless=True, args=['--font-render-hinting=none','--disable-web-security','--allow-file-access-from-files'])
    ctx = b.new_context(viewport={'width':1440,'height':900}, locale='ko-KR')
    pg = ctx.new_page()
    for name, role, rel in PAGES:
        url = f_url(rel)
        if role:
            try:
                pg.goto(url, wait_until='domcontentloaded', timeout=10000)
                pg.evaluate(f"try{{localStorage.setItem('mrx_role','{role}');localStorage.setItem('mrx_employee_id','0521')}}catch(e){{}}")
                pg.goto(url, wait_until='domcontentloaded', timeout=10000)
            except: pass
        else:
            try: pg.goto(url, wait_until='domcontentloaded', timeout=10000)
            except: pass
        pg.wait_for_timeout(1500)
        try:
            pg.screenshot(path=str(OUT/f'{name}.png'), full_page=True)
            print(f'[OK] {name}')
        except Exception as e:
            print(f'[FAIL] {name}: {e}')
    ctx.close(); b.close()
print(f'\nCaptures: {OUT}')
