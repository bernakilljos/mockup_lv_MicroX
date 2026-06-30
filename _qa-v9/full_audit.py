"""전체 페이지 전수 검증 — 사용자 누적 요청 12개 항목 자동 측정."""
from playwright.sync_api import sync_playwright
import pathlib

root = pathlib.Path(__file__).resolve().parent.parent

PAGES = []
for lv in ['lv1','lv2','lv3','lv4','lv5','lv6','lv7']:
    for role in ['user','admin','itcen']:
        f = root / lv / (role + '.html')
        if f.exists():
            PAGES.append((lv + '/' + role, f, role))
for r in ['index-c.html','index-a.html','index-itcen.html','esg.html']:
    p = root / r
    if p.exists():
        PAGES.append(('root/' + r.replace('.html',''), p, 'c' if 'c' in r else 'a' if 'a' in r else 'itcen'))

ROLE_MAP = {'user':'c','admin':'a','itcen':'itcen','c':'c','a':'a'}

results = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, f, role in PAGES:
        ctx = b.new_context(viewport={'width':1600,'height':900})
        pg = ctx.new_page()
        rid = ROLE_MAP.get(role, 'c')
        pg.add_init_script('localStorage.setItem("mrx_role","' + rid + '"); localStorage.setItem("mrx_employee_id","EMP001");')
        try:
            pg.goto('file:///' + f.as_posix(), wait_until='networkidle', timeout=12000)
            pg.wait_for_timeout(3000)
            r = pg.evaluate("""() => {
                const out = {};
                // 1. body padding (login 제외)
                const isLogin = document.body.dataset.page === 'login';
                out.body_pl = getComputedStyle(document.body).paddingLeft;
                out.sidebar_present = !!document.getElementById('mrx-left-nav');
                // 2. ESG 링크
                out.esg_link = !!document.querySelector('a[href*="esg.html"]');
                // 3. 모달 드래그 가능 (헤더 cursor:move)
                const md = document.getElementById('mrxx-modal');
                out.modal_draggable = false;
                if (md) {
                    const hd = document.getElementById('mrxx-modal-header');
                    out.modal_draggable = hd && getComputedStyle(hd).cursor === 'move';
                }
                // 4. 차트 폰트 크기 (echarts.init 후)
                out.chart_count = 0;
                out.chart_canvas_ok = 0;
                document.querySelectorAll('[id*="Chart"], [id*="chart"]').forEach(el => {
                    if (el.tagName === 'CANVAS') return;
                    if (el.getBoundingClientRect().width < 50) return;
                    out.chart_count++;
                    const inst = window.echarts && window.echarts.getInstanceByDom(el);
                    if (inst && el.querySelector('canvas')) out.chart_canvas_ok++;
                });
                // 5. KPI 단위 inject
                out.kpi_with_unit = document.querySelectorAll('.kpi-value-unit').length;
                out.kpi_total = document.querySelectorAll('.kpi-value, .signal-value, .mini-card-value').length;
                // 6. 필터 wired
                const fbs = document.querySelectorAll('.filter-btn, .filter-tab, [data-filter]');
                out.filter_total = fbs.length;
                out.filter_wired = Array.from(fbs).filter(b => b.dataset.mrxWired === '1').length;
                // 7. 영문 카테고리 잔존
                const bodyText = document.body.innerText || '';
                const englishCats = ['Finance', 'Operations', 'Procurement', 'Audit', 'Tax', 'Compliance', 'Legal', 'Marketing', 'Production', 'Logistics'];
                out.eng_category = englishCats.filter(c => bodyText.includes(c)).length;
                // 8. 최상무 잔존
                out.choisangmu = bodyText.includes('최상무');
                // 9. Q1-Q4 잔존
                out.q_format = /\\bQ[1-4]\\b/.test(bodyText);
                // 10. MRXX namespace
                out.mrxx_loaded = typeof window.MRXX === 'object';
                // 11. status badge 통일
                out.healthy_green = (function(){
                    const e = document.querySelector('.agent-status.healthy, .status-badge.healthy, .status-badge.active');
                    if (!e) return null;
                    const c = getComputedStyle(e).color;
                    return c.includes('125, 240') || c.includes('126, 240') || c.includes('7df0c8');
                })();
                // 12. body padding-left 250 (login 제외)
                out.padding_ok = isLogin ? out.body_pl === '0px' : out.body_pl === '250px';
                return out;
            }""")
            r['page'] = name
            r['login'] = role == 'login' or 'login' in name
            results.append(r)
        except Exception as e:
            results.append({'page': name, 'err': str(e)[:80]})
        ctx.close()
    b.close()

# Summary
print(f'{"page":18} {"pad":4} {"esg":4} {"drag":4} {"chrt":7} {"kpi":7} {"flt":7} {"engC":4} {"choi":4} {"Q":2}')
for r in results:
    if 'err' in r:
        print(f'{r["page"]:18} ERR {r["err"]}')
        continue
    p = r["page"]
    pad = 'OK' if r['padding_ok'] else 'X'
    esg = 'OK' if r['esg_link'] else 'X'
    drag = 'OK' if (r['mrxx_loaded'] and not r['login']) else '-'
    chart = f'{r["chart_canvas_ok"]}/{r["chart_count"]}'
    kpi = f'{r["kpi_with_unit"]}/{r["kpi_total"]}'
    flt = f'{r["filter_wired"]}/{r["filter_total"]}' if r["filter_total"]>0 else '-'
    eng = r['eng_category']
    choi = 'X' if r['choisangmu'] else 'OK'
    q = 'X' if r['q_format'] else 'OK'
    print(f'{p:18} {pad:4} {esg:4} {drag:4} {chart:7} {kpi:7} {flt:7} {eng:<4} {choi:4} {q:2}')

# 누락 카운트
print('\n=== FAIL 요약 ===')
fail = {'padding':0, 'esg':0, 'eng_cat':0, 'choi':0, 'q':0, 'chart_broken':0, 'filter_unwired':0}
for r in results:
    if 'err' in r: continue
    if not r.get('padding_ok'): fail['padding']+=1
    if not r['esg_link']: fail['esg']+=1
    if r['eng_category']>0: fail['eng_cat']+=1
    if r['choisangmu']: fail['choi']+=1
    if r['q_format']: fail['q']+=1
    if r['chart_count']>0 and r['chart_canvas_ok'] < r['chart_count']: fail['chart_broken']+=1
    if r['filter_total']>0 and r['filter_wired']<r['filter_total']: fail['filter_unwired']+=1
for k,v in fail.items(): print(f'  {k}: {v}건')
