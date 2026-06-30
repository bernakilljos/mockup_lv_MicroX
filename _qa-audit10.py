"""전수조사 10 Round 검증 — zoom 90% 통일 + 핵심 큐 모두 점검"""
import os, re, glob

files = sorted(set(glob.glob('*.html') + glob.glob('lv*/*.html')))
total = len(files)

def check_zoom_inline(text):
    return bool(re.search(r'<html[^>]*style="[^"]*zoom:\s*0\.9', text[:500]))

def check_theme_link(text):
    return 'theme.css' in text

def check_self_zoom_override(text):
    blocks = re.findall(r'<style[^>]*>([\s\S]*?)</style>', text)
    for blk in blocks:
        for m in re.finditer(r'(html|body)\s*\{[^}]*zoom\s*:\s*([0-9.]+)', blk):
            if m.group(2) != '0.9':
                return False, m.group(0)[:80]
    return True, None

def check_left_nav(text):
    return 'left-nav.js' in text or 'mrx-left-nav' in text

def check_charts_or_kpi(text):
    return 'echarts' in text or 'kpi' in text.lower() or 'signal-card' in text

results = []
for f in files:
    with open(f, 'r', encoding='utf-8') as fh:
        text = fh.read()
    ok_override, override_detail = check_self_zoom_override(text)
    results.append({
        'file': f.replace(os.sep, '/'),
        'zoom_inline': check_zoom_inline(text),
        'theme_link': check_theme_link(text),
        'no_override': ok_override,
        'override_detail': override_detail,
        'left_nav': check_left_nav(text),
        'charts': check_charts_or_kpi(text),
    })

with open('assets/theme.css', 'r', encoding='utf-8') as fh:
    css = fh.read()
theme_zoom = bool(re.search(r'html\s*\{[^}]*zoom\s*:\s*0\.9', css))
theme_v9_16 = 'v9-fix16' in css and 'nowrap' in css
theme_v9_17 = 'v9-fix17' in css and 'audit-status' in css
theme_v9_18 = 'v9-fix18' in css

def grep_count(path, pattern):
    if not os.path.exists(path): return 0
    with open(path, 'r', encoding='utf-8') as fh:
        return len(re.findall(pattern, fh.read()))

lv7_ev = grep_count('lv7/user.html', r'class="evidence-card"')
lv6_pat = grep_count('lv6/user.html', r'class="pattern-card"')
lv2_user_chart = grep_count('lv2/user.html', r'lv2UserChart')
lv5_user_chart = grep_count('lv5/user.html', r"userChart[1-4]")
lv5_admin_chart = grep_count('lv5/admin.html', r"adminChart[1-6]")
lv5_itcen_chart = grep_count('lv5/itcen.html', r"itcenChart[1-6]")
lv2_itcen_chart = grep_count('lv2/itcen.html', r'lv2ItcenChart[1-8]')
lv2_admin_chart = grep_count('lv2/admin.html', r"(toolCallChart|errorChart|statusChart|weeklyChart|deptChart)")

print('='*78)
print(f'ROUND 10x 검증 — 전체 HTML {total}개')
print('='*78)

# ROUND 1
print('\n=== ROUND 1: zoom 0.9 인라인 ===')
p = sum(1 for r in results if r['zoom_inline'])
print(f'  {p}/{total}  {"PASS" if p == total else "FAIL"}')
miss = [r['file'] for r in results if not r['zoom_inline']]
if miss: print(f'  miss: {miss[:5]}')

# ROUND 2
print('\n=== ROUND 2: theme.css link ===')
p = sum(1 for r in results if r['theme_link'])
print(f'  {p}/{total}  {"PASS" if p == total else "FAIL"}')
miss = [r['file'] for r in results if not r['theme_link']]
if miss: print(f'  miss: {miss[:5]}')

# ROUND 3
print('\n=== ROUND 3: zoom override 충돌 검사 ===')
p = sum(1 for r in results if r['no_override'])
print(f'  {p}/{total}  {"PASS" if p == total else "FAIL"}')
miss = [(r['file'], r['override_detail']) for r in results if not r['no_override']]
if miss: print(f'  miss: {miss[:3]}')

# ROUND 4
print('\n=== ROUND 4: theme.css 핵심 4룰 ===')
print(f'  v9-fix16 헤더 nowrap         : {"PASS" if theme_v9_16 else "FAIL"}')
print(f'  v9-fix17 audit-status 색깔   : {"PASS" if theme_v9_17 else "FAIL"}')
print(f'  v9-fix18 zoom 통일 룰         : {"PASS" if theme_v9_18 else "FAIL"}')
print(f'  html { "{" } zoom: 0.9 {"}"} 룰       : {"PASS" if theme_zoom else "FAIL"}')

# ROUND 5
print('\n=== ROUND 5: left-nav 사이드바 ===')
p = sum(1 for r in results if r['left_nav'])
print(f'  {p}/{total}  {"PASS" if p == total else "FAIL"}')
miss = [r['file'] for r in results if not r['left_nav']]
if miss: print(f'  miss: {miss[:5]}')

# ROUND 6
print('\n=== ROUND 6: echarts/KPI 콘텐츠 존재 ===')
p = sum(1 for r in results if r['charts'])
print(f'  {p}/{total}  {"PASS" if p == total else "FAIL"}')

# ROUND 7
print('\n=== ROUND 7: lv7 evidence + lv6 pattern 카드 수 ===')
print(f'  lv7 evidence-card  : {lv7_ev}장   {"PASS (20)" if lv7_ev == 20 else "FAIL"}')
print(f'  lv6 pattern-card   : {lv6_pat}장   {"PASS (6)"  if lv6_pat == 6  else "FAIL"}')

# ROUND 8
print('\n=== ROUND 8: 차트 추가 일관성 ===')
print(f'  lv2/user  lv2UserChart  : {lv2_user_chart}회   {"PASS (>=3)"  if lv2_user_chart >= 3 else "FAIL"}')
print(f'  lv2/admin chart functions: {lv2_admin_chart}회   {"PASS (>=5)"  if lv2_admin_chart >= 5 else "FAIL"}')
print(f'  lv2/itcen lv2ItcenChart : {lv2_itcen_chart}회   {"PASS (>=8)"  if lv2_itcen_chart >= 8 else "FAIL"}')
print(f'  lv5/user  userChart     : {lv5_user_chart}회   {"PASS (>=4)"  if lv5_user_chart >= 4 else "FAIL"}')
print(f'  lv5/admin adminChart    : {lv5_admin_chart}회   {"PASS (>=6)"  if lv5_admin_chart >= 6 else "FAIL"}')
print(f'  lv5/itcen itcenChart    : {lv5_itcen_chart}회   {"PASS (>=6)"  if lv5_itcen_chart >= 6 else "FAIL"}')

# ROUND 9
print('\n=== ROUND 9: LV 페이지 헤더 보유 ===')
lv_hdr = 0; lv_files = []
for r in results:
    if not re.match(r'lv\d/', r['file']): continue
    lv_files.append(r['file'])
    with open(r['file'], 'r', encoding='utf-8') as fh:
        t = fh.read()
    if any(x in t for x in ['app-header', 'lv2-header', 'lv3-header', 'lv4-header', 'lv5-header', 'lv6-header', 'lv7-header']):
        lv_hdr += 1
print(f'  {lv_hdr}/{len(lv_files)}  {"PASS" if lv_hdr == len(lv_files) else "FAIL"}')

# ROUND 10
print('\n=== ROUND 10: 종합 판정 ===')
all_zoom    = sum(1 for r in results if r['zoom_inline']) == total
all_theme   = sum(1 for r in results if r['theme_link']) == total
all_overrde = sum(1 for r in results if r['no_override']) == total
theme_all   = theme_zoom and theme_v9_16 and theme_v9_17 and theme_v9_18
content_ok  = lv7_ev == 20 and lv6_pat == 6
chart_ok    = (lv5_user_chart >= 4 and lv5_admin_chart >= 6 and lv5_itcen_chart >= 6
               and lv2_itcen_chart >= 8 and lv2_admin_chart >= 5 and lv2_user_chart >= 3)
final = all_zoom and all_theme and all_overrde and theme_all and content_ok and chart_ok

print(f'  zoom 0.9 인라인 전수   : {"PASS" if all_zoom else "FAIL"}')
print(f'  theme.css link 전수    : {"PASS" if all_theme else "FAIL"}')
print(f'  zoom override 충돌 X   : {"PASS" if all_overrde else "FAIL"}')
print(f'  theme.css 4 핵심룰     : {"PASS" if theme_all else "FAIL"}')
print(f'  lv7/lv6 카드 카운트    : {"PASS" if content_ok else "FAIL"}')
print(f'  6 페이지 차트 카운트   : {"PASS" if chart_ok else "FAIL"}')
print()
print(f'  >>> 최종 : {"ALL PASS" if final else "FAIL 있음"} <<<')
print()
print('='*78)
