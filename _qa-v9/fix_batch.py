"""일괄 fix: customer-card CSS + 라이선스 큐 회사명 + 행 클릭 핸들러"""
import os, sys, io
os.environ['PYTHONIOENCODING']='utf-8'
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
os.chdir(ROOT)

# 1. customer-card CSS (전역)
add_css = """

/* [v9-fix] customer-card 텍스트 가독성 강제 */
.customer-card { padding: 18px !important; min-height: 140px !important; }
.customer-card .customer-name { font-size: 15px !important; color: #fff !important; font-weight: 700 !important; line-height: 1.4 !important; }
.customer-card .customer-category { font-size: 12.5px !important; color: #c79bff !important; font-weight: 600 !important; }
.customer-card .customer-icon { font-size: 24px !important; }
.customer-card .stat-label { font-size: 11.5px !important; color: #9fb8db !important; font-weight: 600 !important; }
.customer-card .stat-value { font-size: 16px !important; color: #eaf3ff !important; font-weight: 700 !important; }
.customer-card .industry-badge { font-size: 11.5px !important; padding: 3px 9px !important; }
"""
theme = Path('assets/theme.css')
c = theme.read_text(encoding='utf-8')
if '[v9-fix] customer-card' not in c:
    theme.write_text(c + add_css, encoding='utf-8')
    print('[+] theme.css customer-card css')

# 2. index-itcen.html 라이선스 큐 + 행 클릭 핸들러
p = Path('index-itcen.html')
s = p.read_text(encoding='utf-8')

# 컬럼 추가: 라이선스 수 → 회사명 + 사용자 라이선스
s = s.replace('<th>라이선스 수</th>', '<th>회사명</th><th>사용자 라이선스</th>')

# 행 마이그레이션 — TNT 옆에 회사명 + 수 단위 명확
old_block = """<tr>
                  <td>📤 발급 예정</td>
                  <td>TNT-015 (신규)</td>
                  <td>50개</td>"""
new_block = """<tr>
                  <td>📤 발급 예정</td>
                  <td>TNT-015</td>
                  <td><strong>KB금융그룹</strong> <span style="color:#9fb8db;font-size:11px">(신규)</span></td>
                  <td>50명</td>"""
s = s.replace(old_block, new_block)

old_block = """<tr>
                  <td>⚠️ 만료 예정</td>
                  <td>TNT-008</td>
                  <td>100개</td>"""
new_block = """<tr>
                  <td>⚠️ 만료 예정</td>
                  <td>TNT-008</td>
                  <td><strong>현대중공업</strong></td>
                  <td>100명</td>"""
s = s.replace(old_block, new_block)

old_block = """<tr>
                  <td>📤 발급 예정</td>
                  <td>TNT-012</td>
                  <td>25개 (확장)</td>"""
new_block = """<tr>
                  <td>📤 발급 예정</td>
                  <td>TNT-012</td>
                  <td><strong>한진건설</strong> <span style="color:#9fb8db;font-size:11px">(확장)</span></td>
                  <td>25명 추가</td>"""
s = s.replace(old_block, new_block)

# 3. 행 클릭 핸들러 (테이블·카드 자동 wiring)
if 'data-mrxx-row-wire' not in s:
    SCRIPT = """
<script>
/* [v9-fix] 테이블 row / 카드 클릭 → 그리드 모달 자동 wiring */
(function(){
  function buildGrid(label_vals){
    return label_vals.map(function(lv){
      return '<div class="modal-row"><div class="modal-label">'+lv[0]+'</div><div class="modal-value">'+lv[1]+'</div></div>';
    }).join('');
  }
  document.addEventListener('DOMContentLoaded', function(){
    document.documentElement.setAttribute('data-mrxx-row-wire','1');
    setTimeout(function(){
      // 데이터 테이블 행
      document.querySelectorAll('table tbody tr').forEach(function(tr){
        if (tr.dataset.wired) return;
        tr.dataset.wired = '1';
        tr.style.cursor = 'pointer';
        tr.addEventListener('click', function(){
          var headers = [];
          var thead = tr.closest('table').querySelector('thead');
          if (thead) thead.querySelectorAll('th').forEach(function(th){ headers.push(th.textContent.trim()); });
          var cells = tr.querySelectorAll('td');
          var pairs = [];
          cells.forEach(function(c,i){
            var h = headers[i] || ('항목 '+(i+1));
            pairs.push([h, c.textContent.trim()]);
          });
          var title = pairs[0] ? pairs[0][1] : '상세';
          if (window.MRXX && MRXX.openModal) {
            MRXX.openModal({ tag:'상세 정보', title:title, html:buildGrid(pairs) });
          }
        });
      });
      // 고객사 카드
      document.querySelectorAll('.customer-card').forEach(function(card){
        if (card.dataset.wired) return;
        card.dataset.wired = '1';
        card.addEventListener('click', function(){
          var name = (card.querySelector('.customer-name')||{}).textContent || '고객사';
          var category = (card.querySelector('.customer-category')||{}).textContent || '';
          var pairs = [['회사명', name], ['업종', category]];
          card.querySelectorAll('.stat-item').forEach(function(si){
            var lbl = (si.querySelector('.stat-label')||{}).textContent || '';
            var val = (si.querySelector('.stat-value')||{}).textContent || '';
            pairs.push([lbl, val]);
          });
          card.querySelectorAll('.industry-badge').forEach(function(b){
            pairs.push(['배지', b.textContent]);
          });
          if (window.MRXX && MRXX.openModal) {
            MRXX.openModal({ tag:'고객사 상세', title:name.trim(), sub:category.trim(), html:buildGrid(pairs) });
          }
        });
      });
    }, 700);
  });
})();
</script>
"""
    s = s.replace('</body>', SCRIPT + '</body>')

p.write_text(s, encoding='utf-8')
print('[+] index-itcen.html: license queue + row wiring')

# 4. 동일 wiring script — 모든 itcen + user + admin 페이지 (Row click 가 보편적)
SCRIPT_WIRING = """
<script>
/* [v9-fix] 테이블·카드 row click → 그리드 모달 (전역 wiring) */
(function(){
  function buildGrid(pairs){
    return pairs.map(function(p){
      return '<div class="modal-row"><div class="modal-label">'+p[0]+'</div><div class="modal-value">'+p[1]+'</div></div>';
    }).join('');
  }
  document.addEventListener('DOMContentLoaded', function(){
    setTimeout(function(){
      document.querySelectorAll('table tbody tr').forEach(function(tr){
        if (tr.dataset.wired || tr.onclick) return;
        if (tr.querySelectorAll('td').length < 2) return;
        tr.dataset.wired = '1';
        tr.style.cursor = 'pointer';
        tr.addEventListener('click', function(){
          var headers = [];
          var thead = tr.closest('table').querySelector('thead');
          if (thead) thead.querySelectorAll('th').forEach(function(th){ headers.push(th.textContent.trim()); });
          var cells = tr.querySelectorAll('td');
          var pairs = [];
          cells.forEach(function(c,i){
            pairs.push([headers[i] || ('항목 '+(i+1)), c.textContent.trim()]);
          });
          var title = pairs[0] ? pairs[0][1] : '상세';
          if (window.MRXX && MRXX.openModal) MRXX.openModal({ tag:'상세 정보', title:title, html:buildGrid(pairs) });
        });
      });
      document.querySelectorAll('.customer-card, .agent-card, .scenario-card, .twin-card, .audit-card').forEach(function(card){
        if (card.dataset.wired || card.onclick) return;
        card.dataset.wired = '1';
        card.style.cursor = 'pointer';
        card.addEventListener('click', function(){
          var name = (card.querySelector('h3, h4, .customer-name, .card-title, .title')||{}).textContent || '항목';
          var pairs = [];
          card.querySelectorAll('.stat-item, .card-row').forEach(function(si){
            var lbl = (si.querySelector('.stat-label, .label')||{}).textContent || '';
            var val = (si.querySelector('.stat-value, .value')||{}).textContent || '';
            if (lbl || val) pairs.push([lbl||'정보', val]);
          });
          if (!pairs.length) {
            card.querySelectorAll('div').forEach(function(d){
              var t = d.textContent.trim();
              if (t && t.length < 80 && d.children.length === 0) pairs.push(['', t]);
            });
          }
          if (window.MRXX && MRXX.openModal) MRXX.openModal({ tag:'상세', title:name.trim(), html:buildGrid(pairs) });
        });
      });
    }, 700);
  });
})();
</script>
"""

for f in Path('.').rglob('*.html'):
    if '_qa-v9' in str(f) or 'login.html' in str(f) or str(f).endswith('index.html') and str(f).count('/') == 0: continue
    if f.name == 'login.html': continue
    txt = f.read_text(encoding='utf-8')
    if '/* [v9-fix] 테이블·카드 row click' in txt: continue
    if '</body>' in txt:
        txt = txt.replace('</body>', SCRIPT_WIRING + '</body>')
        f.write_text(txt, encoding='utf-8')
        print(f'[+] {f}')

print('\nDone.')
