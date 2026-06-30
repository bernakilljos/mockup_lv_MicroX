"""index-c.html 처리 대기 행 클릭 + 모달 캡쳐"""
import os
os.environ['PYTHONIOENCODING']='utf-8'
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE_DIR = Path(__file__).resolve().parent.parent
OUT = Path(__file__).resolve().parent / "captures_modal"
OUT.mkdir(exist_ok=True)

with sync_playwright() as p:
    b = p.chromium.launch(headless=True, args=['--font-render-hinting=none'])
    ctx = b.new_context(viewport={'width':1440,'height':900}, locale='ko-KR')
    pg = ctx.new_page()
    errs = []
    pg.on('console', lambda m: errs.append(f'{m.type}:{m.text[:150]}') if m.type in ('error','warning') else None)
    pg.on('pageerror', lambda e: errs.append(f'PE:{str(e)[:150]}'))
    url = 'file:///' + str((BASE_DIR/'index-c.html').resolve()).replace('\\', '/')
    pg.goto(url, wait_until='domcontentloaded', timeout=10000)
    pg.evaluate("localStorage.setItem('mrx_role','c'); localStorage.setItem('mrx_employee_id','0521')")
    pg.goto(url, wait_until='domcontentloaded', timeout=10000)
    pg.wait_for_timeout(2500)
    # 행 클릭
    rows = pg.query_selector_all('table tbody tr')
    print(f'rows found: {len(rows)}')
    if rows:
        # td (button 외) 클릭
        td = rows[0].query_selector('td:first-child')
        if td:
            td.click(timeout=3000)
            pg.wait_for_timeout(1500)
            pg.screenshot(path=str(OUT/'dashc-row-modal.png'), full_page=False)
            print('[OK] row td clicked')
        # button 도 직접 클릭 시뮬
        # row 의 마지막 td button 은 stopPropagation
    has_modal = pg.evaluate("!!document.getElementById('mrxx-modal-bd') && document.getElementById('mrxx-modal-bd').style.display !== 'none'")
    has_data_wire = pg.evaluate("document.documentElement.getAttribute('data-mrxx-row-wire')")
    mrxx_def = pg.evaluate("typeof window.MRXX")
    print(f'mrxx-modal visible: {has_modal}')
    print(f'data-mrxx-row-wire: {has_data_wire}')
    print(f'window.MRXX: {mrxx_def}')
    print(f'errors: {errs[:5]}')
    ctx.close(); b.close()
