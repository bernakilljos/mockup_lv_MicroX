"""모든 HTML 내부의 v9-wiring local buildGrid 함수를 MRXX.buildGrid 위임으로 일괄 교체.
LV 레벨별 통일성 보장 — 종전 2열×다수행 표 → 다수열×2행 카드 그리드.
"""
import pathlib
import re

root = pathlib.Path(__file__).resolve().parent.parent

# 기존 local buildGrid 함수 패턴 (v9-wiring 내부)
OLD_BUILD = '''  function buildGrid(pairs){
    var rows = pairs.map(function(p, i){
      var bg = (i % 2 === 0) ? 'rgba(20,40,75,0.35)' : 'rgba(14,29,49,0.55)';
      return '<tr style="background:'+bg+'">' +
        '<td style="padding:10px 14px;border-bottom:1px solid rgba(139,183,231,0.15);font-size:12px;color:#9fb8db;font-weight:700;letter-spacing:0.4px;width:180px;white-space:nowrap;vertical-align:top">'+p[0]+'</td>' +
        '<td style="padding:10px 14px;border-bottom:1px solid rgba(139,183,231,0.15);font-size:13.5px;color:#eaf3ff;font-weight:600;min-width:520px;white-space:nowrap">'+p[1]+'</td>' +
      '</tr>';
    }).join('');
    return '<div style="overflow-x:auto;overflow-y:hidden;width:100%;border-radius:8px;border:1px solid rgba(139,183,231,0.22);background:rgba(6,16,28,0.5)">' +
      '<table style="border-collapse:collapse;min-width:700px;width:100%"><tbody>' + rows + '</tbody></table>' +
    '</div>';
  }'''

# 신규 — MRXX.buildGrid 가 있으면 사용, 없으면 동일 카드 그리드 fallback
NEW_BUILD = '''  function buildGrid(pairs){
    // LV 레벨 통일 — 다수 열 × 2행 카드 그리드 (MRXX.buildGrid 우선, fallback 내장)
    if (window.MRXX && MRXX.buildGrid) { return MRXX.buildGrid(pairs); }
    var cells = (pairs || []).map(function(p){
      var label = String(p[0] == null ? '' : p[0]);
      var value = String(p[1] == null ? '' : p[1]);
      return '<div style="background:rgba(20,40,75,0.42);border:1px solid rgba(139,183,231,0.18);border-radius:8px;padding:11px 14px;display:flex;flex-direction:column;gap:6px;min-width:0">' +
        '<div style="font-size:10.5px;color:#9fb8db;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + label + '</div>' +
        '<div style="font-size:13px;color:#eaf3ff;font-weight:600;line-height:1.45;word-break:break-word;overflow-wrap:break-word">' + value + '</div>' +
      '</div>';
    }).join('');
    return '<div class="mrxx-grid" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:10px;width:100%">' + cells + '</div>';
  }'''

patched, skipped, missing = 0, 0, []
for p in root.rglob('*.html'):
    rel = p.relative_to(root)
    if any(x in rel.parts for x in ('_qa-v9', '_qa-final', '_design', 'docs')):
        continue
    s = p.read_text(encoding='utf-8')
    if OLD_BUILD in s:
        s2 = s.replace(OLD_BUILD, NEW_BUILD)
        p.write_text(s2, encoding='utf-8')
        patched += 1
        print(f'PATCH  {p}')
    elif 'function buildGrid' in s:
        # 다른 형태의 buildGrid — 수동 확인 필요
        missing.append(str(p))
    else:
        skipped += 1

print(f'\n--- patched={patched} skipped={skipped} needs_review={len(missing)} ---')
for m in missing:
    print(f'  REVIEW: {m}')
