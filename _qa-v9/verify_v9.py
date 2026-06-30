"""mockup_lv_MicroX v9 시각·기능 검증
3 역할(c/a/itcen) × (login + 대시보드 + 7 LV) = 25 페이지 캡쳐 + JS 에러 수집"""

import sys, json, os
from pathlib import Path

os.environ['PYTHONIOENCODING'] = 'utf-8'
os.environ['PYTHONUTF8'] = '1'

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print("ERROR: playwright 미설치 — pip install playwright && playwright install chromium")
    sys.exit(1)

BASE = "http://localhost:8765"
OUT = Path(__file__).parent / "captures"
OUT.mkdir(exist_ok=True)

INJECT_CSS = """
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700;900&display=swap');
*,*::before,*::after { font-family:'Noto Sans KR','Pretendard','Malgun Gothic',sans-serif !important; }
code,pre,.mono,[class*='monospace'] { font-family:'JetBrains Mono',Consolas,monospace !important; }
"""

ROLES = [
    ('c', '사용자', 'user'),
    ('a', '관리자', 'admin'),
    ('itcen', '아이티센코어', 'itcen'),
]
LVS = ['lv1','lv2','lv3','lv4','lv5','lv6','lv7']

report = {'pages':[], 'errors_total':0, 'broken':[]}

def capture(page, url, name):
    errs = []
    pe_handler = lambda exc: errs.append('pageerror: ' + str(exc))
    cm_handler = lambda msg: errs.append('console.' + msg.type + ': ' + msg.text) if msg.type=='error' else None
    page.on('pageerror', pe_handler)
    page.on('console', cm_handler)
    try:
        page.goto(url, wait_until='networkidle', timeout=20000)
    except Exception as e:
        errs.append('goto fail: ' + str(e))
    try:
        page.add_style_tag(content=INJECT_CSS)
    except: pass
    page.wait_for_timeout(1800)
    try:
        page.screenshot(path=str(OUT/(name+'.png')), full_page=True)
    except Exception as e:
        errs.append('screenshot fail: ' + str(e))
    # left-nav 존재 확인
    has_nav = page.evaluate("!!document.getElementById('mrx-left-nav')")
    title = page.evaluate("document.title || ''")
    bodylen = page.evaluate("(document.body && document.body.innerText || '').length")
    try:
        page.remove_listener('pageerror', pe_handler)
        page.remove_listener('console', cm_handler)
    except Exception:
        pass
    rec = {'name':name, 'url':url, 'has_nav':has_nav, 'title':title, 'text_len':bodylen, 'errors':errs}
    report['pages'].append(rec)
    report['errors_total'] += len(errs)
    if not has_nav or bodylen < 200 or errs:
        report['broken'].append(name)
    print('[{}] {} nav={} txt={} err={}'.format('OK' if not errs and has_nav else 'WARN', name, has_nav, bodylen, len(errs)))

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--font-render-hinting=none'])
        ctx = browser.new_context(viewport={'width':1440,'height':900}, locale='ko-KR', timezone_id='Asia/Seoul')
        page = ctx.new_page()

        # 0) login 페이지 (역할 없음)
        page.goto(f'{BASE}/login.html', wait_until='networkidle', timeout=20000)
        page.evaluate("try{localStorage.clear()}catch(e){}")
        capture(page, f'{BASE}/login.html', '00-login')

        # 3 역할 시나리오
        for role_id, role_name, role_file in ROLES:
            # localStorage 에 직접 role 세팅 (로그인 우회)
            page.goto(f'{BASE}/login.html', wait_until='domcontentloaded')
            page.evaluate(f"""
                try {{
                  localStorage.clear();
                  localStorage.setItem('mrx_role', '{role_id}');
                  localStorage.setItem('mrx_employee_id', '0521');
                  localStorage.setItem('mrx_login_time', new Date().toISOString());
                }} catch(e){{}}
            """)
            # 대시보드
            capture(page, f'{BASE}/index-{role_id}.html', f'01-{role_id}-dashboard')
            # 7 LV
            for lv in LVS:
                capture(page, f'{BASE}/{lv}/{role_file}.html', f'02-{role_id}-{lv}-{role_file}')

        ctx.close()
        browser.close()

    # 리포트 저장
    (Path(__file__).parent/'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')

    print('\n=== 요약 ===')
    print(f'페이지 수: {len(report["pages"])}')
    print(f'JS 에러 총: {report["errors_total"]}')
    print(f'문제 페이지: {len(report["broken"])}')
    for b in report['broken']:
        print(f'  - {b}')
    return 0 if report['errors_total']==0 and not report['broken'] else 1

if __name__=='__main__':
    sys.exit(main())
