"""모달 클릭 시뮬 캡쳐 — 그리드 작동 확인"""
import os
os.environ['PYTHONIOENCODING']='utf-8'
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE_DIR = Path(__file__).resolve().parent.parent
OUT = Path(__file__).resolve().parent / "captures_modal"
OUT.mkdir(exist_ok=True)

def f_url(rel):
    return 'file:///' + str((BASE_DIR / rel).resolve()).replace('\\', '/')

scenarios = [
    # (name, page, role, selector to click)
    ('itcen-dash-license-row', 'index-itcen.html', 'itcen', 'table tbody tr'),
    ('lv2-itcen-customer-card', 'lv2/itcen.html', 'itcen', '.customer-card'),
    ('lv1-admin-table-row',      'lv1/admin.html', 'a', 'table tbody tr'),
    ('lv4-itcen-row',            'lv4/itcen.html', 'itcen', 'table tbody tr'),
    ('lv5-admin-row',            'lv5/admin.html', 'a', 'table tbody tr'),
]

with sync_playwright() as p:
    b = p.chromium.launch(headless=True, args=['--font-render-hinting=none'])
    ctx = b.new_context(viewport={'width':1440,'height':900}, locale='ko-KR')
    pg = ctx.new_page()
    for name, page, role, sel in scenarios:
        url = f_url(page)
        try:
            pg.goto(url, wait_until='domcontentloaded', timeout=10000)
            pg.evaluate(f"try{{localStorage.setItem('mrx_role','{role}');localStorage.setItem('mrx_employee_id','0521')}}catch(e){{}}")
            pg.goto(url, wait_until='domcontentloaded', timeout=10000)
            pg.wait_for_timeout(2000)
            # 페이지 자체 캡쳐
            pg.screenshot(path=str(OUT/f'{name}-before.png'), full_page=False)
            # 첫 요소 클릭
            el = pg.query_selector(sel)
            if el:
                el.click(timeout=3000)
                pg.wait_for_timeout(1500)
                pg.screenshot(path=str(OUT/f'{name}-modal.png'), full_page=False)
                print(f'[OK] {name}')
            else:
                print(f'[NO-EL] {name}: {sel}')
        except Exception as e:
            print(f'[FAIL] {name}: {str(e)[:80]}')
    ctx.close(); b.close()
print(f'\nCaptures: {OUT}')
