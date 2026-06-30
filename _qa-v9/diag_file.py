"""file:// 직접 진단 — 모든 페이지 console error·본문·nav·차트 측정"""
import os, json, sys
os.environ['PYTHONIOENCODING']='utf-8'
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE_DIR = Path(__file__).resolve().parent.parent  # mockup_lv_MicroX

def f_url(rel):
    return 'file:///' + str((BASE_DIR / rel).resolve()).replace('\\', '/')

PAGES = []
PAGES.append(('login', None, 'login.html'))
PAGES.append(('hub', None, 'index.html'))
for role in ['c','a','itcen']:
    PAGES.append(('dashboard', role, f'index-{role}.html'))
ROLE_FILE = {'c':'user','a':'admin','itcen':'itcen'}
for lv in range(1,8):
    for role, fname in ROLE_FILE.items():
        PAGES.append((f'lv{lv}', role, f'lv{lv}/{fname}.html'))
    PAGES.append((f'lv{lv}-hub', None, f'lv{lv}/index.html'))

report = []
with sync_playwright() as p:
    b = p.chromium.launch(headless=True, args=['--disable-web-security','--allow-file-access-from-files'])
    ctx = b.new_context(viewport={'width':1440,'height':900}, locale='ko-KR')
    pg = ctx.new_page()
    for category, role, rel in PAGES:
        errs = []
        pe = lambda exc, l=errs: l.append('PE:'+str(exc)[:140])
        cm = lambda m, l=errs: l.append('C.'+m.type+':'+m.text[:140]) if m.type in ('error',) else None
        pg.on('pageerror', pe)
        pg.on('console', cm)
        url = f_url(rel)
        if role:
            try:
                # localStorage set 위해 same-origin 이전 페이지 필요. file:// origin null.
                # 그냥 url 에 hash 로 전달하지 말고, 직접 페이지 열고 evaluate
                pg.goto(url, wait_until='domcontentloaded', timeout=10000)
                pg.evaluate(f"try{{localStorage.setItem('mrx_role','{role}');localStorage.setItem('mrx_employee_id','0521')}}catch(e){{}}")
                pg.goto(url, wait_until='domcontentloaded', timeout=10000)
            except Exception as e:
                errs.append('GOTO:'+str(e)[:80])
        else:
            try:
                pg.goto(url, wait_until='domcontentloaded', timeout=10000)
            except Exception as e:
                errs.append('GOTO:'+str(e)[:80])
        pg.wait_for_timeout(1200)
        try:
            body_len = pg.evaluate("(document.body && document.body.innerText || '').length")
            has_nav = pg.evaluate("!!document.getElementById('mrx-left-nav')")
            aside_cnt = pg.evaluate("document.querySelectorAll('aside').length")
            visible_aside = pg.evaluate("Array.from(document.querySelectorAll('aside')).filter(a => getComputedStyle(a).display!=='none').length")
            charts = pg.evaluate("document.querySelectorAll('[id$=\"Chart\"], [class*=\"chart\"], canvas').length")
            tables = pg.evaluate("document.querySelectorAll('table').length")
            kpis = pg.evaluate("document.querySelectorAll('[class*=\"kpi\"]').length")
        except Exception as e:
            body_len = -1; has_nav = False; aside_cnt = 0; visible_aside = 0; charts = 0; tables = 0; kpis = 0
            errs.append('EVAL:'+str(e)[:80])
        rec = dict(rel=rel, role=role, cat=category, body=body_len, nav=has_nav, aside=aside_cnt, vis_aside=visible_aside, charts=charts, tables=tables, kpis=kpis, errs=errs)
        report.append(rec)
        flag = 'PASS'
        reasons = []
        if not has_nav and rel != 'login.html': reasons.append('no-nav')
        if body_len < 400 and rel != 'login.html': reasons.append('low-body')
        if visible_aside > 1: reasons.append(f'dup-aside({visible_aside})')
        if errs: reasons.append(f'err({len(errs)})')
        if reasons: flag = 'FAIL: ' + ','.join(reasons)
        print(f"{flag:35s} {rel:30s} body={body_len:5d} nav={int(has_nav)} aside={visible_aside} ch={charts} tb={tables}")
        for e in errs[:2]: print(f"   {e}")
        try:
            pg.remove_listener('pageerror', pe)
            pg.remove_listener('console', cm)
        except: pass
    ctx.close()
    b.close()

Path(__file__).parent.joinpath('diag_file.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'\n=== 총 {len(report)} | PASS {sum(1 for r in report if r["nav"] and r["body"]>=400 and r["vis_aside"]<=1 and not r["errs"])} ===')
