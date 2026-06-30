/* file:// CORS fallback — fetch('../assets/data/xx.json') 가 file:// 에서 막힐 때
 * 1) 페이지 내부 <script type="application/json" data-src="..."> inline 우선 사용
 * 2) inline 없으면 XHR 로 직접 (file:// 일부 브라우저 허용)
 * 3) 그래도 안 되면 빈 객체 반환 (페이지 깨짐 방지) */
(function(){
  var orig = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function(url, opts){
    try {
      var key = typeof url === 'string' ? url : (url && url.url) || '';
      var isFile = location.protocol === 'file:';
      if (typeof key === 'string' && /\.json(\?|$)/.test(key)) {
        var sel = 'script[type="application/json"][data-src="' + key + '"]';
        var inline = document.querySelector(sel);
        if (!inline) {
          var base = key.split('?')[0].split('/').pop();
          inline = document.querySelector('script[type="application/json"][data-src$="/' + base + '"], script[type="application/json"][data-src="' + base + '"]');
        }
        if (inline) {
          var body = inline.textContent || '{}';
          return Promise.resolve(new Response(body, { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } }));
        }
        if (isFile) {
          return new Promise(function(resolve){
            try {
              var xhr = new XMLHttpRequest();
              xhr.open('GET', key, true);
              xhr.onload = function(){ resolve(new Response(xhr.responseText || '{}', { status: xhr.status >= 400 ? 200 : (xhr.status || 200) })); };
              xhr.onerror = function(){ resolve(new Response('{}', { status: 200 })); };
              xhr.send();
            } catch(e){ resolve(new Response('{}', { status: 200 })); }
          });
        }
      }
    } catch(e) {}
    return orig ? orig(url, opts) : Promise.reject(new Error('fetch not available'));
  };
})();

/* MicroRisk-X · 공통 보강 모듈 */
(function () {
  'use strict';

  var ns = window.MRXX || (window.MRXX = {});

  /* ========== 0. ECharts 글로벌 가독성 강화 ==========
   * 사용자 신고: "감사 상태 분포 차트 글씨 잘 안 보임, 표시도 잘 안 됨"
   * 해결: echarts.init wrap → setOption 시 default theme 자동 merge (모든 LV·모든 차트) */
  var CHART_DEFAULTS = {
    textStyle: { color: '#eaf3ff', fontSize: 16, fontFamily: 'Pretendard, "Malgun Gothic", sans-serif', fontWeight: 700 },
    backgroundColor: 'transparent',
    title:   { textStyle: { color: '#fff', fontSize: 17, fontWeight: 800 }, subtextStyle: { color: '#9fb8db', fontSize: 14 } },
    legend:  { textStyle: { color: '#eaf3ff', fontSize: 15, fontFamily: 'Pretendard, sans-serif', fontWeight: 700 }, itemWidth: 16, itemHeight: 12, itemGap: 16, top: 'bottom' },
    tooltip: {
      backgroundColor: 'rgba(6,16,28,0.95)',
      borderColor: 'rgba(124,229,255,0.42)',
      borderWidth: 1,
      textStyle: { color: '#eaf3ff', fontSize: 15, fontFamily: 'Pretendard, sans-serif', fontWeight: 600 },
      padding: [12, 16],
      extraCssText: 'box-shadow: 0 6px 24px rgba(0,0,0,0.45); border-radius: 8px;'
    },
    grid:    { left: 70, right: 32, top: 48, bottom: 56, containLabel: true },
    xAxis:   { axisLabel: { color: '#eaf3ff', fontSize: 15, fontFamily: 'Pretendard, sans-serif', fontWeight: 700 }, axisLine: { lineStyle: { color: 'rgba(139,183,231,0.45)' } }, splitLine: { lineStyle: { color: 'rgba(139,183,231,0.08)' } }, nameTextStyle: { color: '#c8d8ef', fontSize: 13, fontWeight: 600 } },
    yAxis:   { axisLabel: { color: '#eaf3ff', fontSize: 15, fontFamily: 'Pretendard, sans-serif', fontWeight: 700 }, axisLine: { lineStyle: { color: 'rgba(139,183,231,0.45)' } }, splitLine: { lineStyle: { color: 'rgba(139,183,231,0.08)' } }, nameTextStyle: { color: '#c8d8ef', fontSize: 13, fontWeight: 600 } }
  };

  function deepMerge(base, over) {
    if (!over) return base;
    Object.keys(over).forEach(function (k) {
      var b = base[k], o = over[k];
      if (o != null && typeof o === 'object' && !Array.isArray(o) && typeof b === 'object' && b != null && !Array.isArray(b)) {
        deepMerge(b, o);
      } else {
        base[k] = o;
      }
    });
    return base;
  }

  function wrapEcharts() {
    if (!window.echarts || window.echarts.__mrxxThemed) return;
    var origInit = window.echarts.init;
    window.echarts.init = function (dom, theme, opts) {
      var inst = origInit.call(window.echarts, dom, theme, opts);
      var origSet = inst.setOption.bind(inst);
      inst.setOption = function (opt, notMerge, lazy) {
        var merged = deepMerge(JSON.parse(JSON.stringify(CHART_DEFAULTS)), opt || {});
        // series 라벨 보강 — 더 큰 폰트 + show 강제 (사용자 요청 "글씨 크게크게")
        if (Array.isArray(merged.series)) {
          merged.series.forEach(function (s) {
            s.label = s.label || {};
            if (!s.label.color)    s.label.color = '#ffffff';
            if (!s.label.fontSize) s.label.fontSize = 14;
            if (!s.label.fontFamily) s.label.fontFamily = 'Pretendard, sans-serif';
            if (s.label.fontWeight == null) s.label.fontWeight = 800;
            if (s.type === 'bar') {
              if (s.label.show == null) s.label.show = true;
              if (s.label.position == null) s.label.position = 'top';
            } else if (s.type === 'line') {
              if (s.label.show == null) s.label.show = true;
              if (s.label.position == null) s.label.position = 'top';
            } else if (s.type === 'pie') {
              s.label = Object.assign({ show: true, color: '#ffffff', fontSize: 15, fontWeight: 800, lineHeight: 20, formatter: '{b}\n{c} ({d}%)' }, s.label);
              s.labelLine = Object.assign({ show: true, length: 14, length2: 10, lineStyle: { color: 'rgba(139,183,231,0.5)', width: 1.5 } }, s.labelLine || {});
            } else if (s.type === 'gauge') {
              if (s.detail) {
                s.detail.color = s.detail.color || '#fff';
                s.detail.fontSize = s.detail.fontSize || 26;
                s.detail.fontWeight = s.detail.fontWeight || 900;
              }
              if (s.title) {
                s.title.color = s.title.color || '#c8d8ef';
                s.title.fontSize = s.title.fontSize || 14;
                s.title.fontWeight = s.title.fontWeight || 600;
              }
              if (s.axisLabel) {
                s.axisLabel.color = s.axisLabel.color || '#dbeaff';
                s.axisLabel.fontSize = s.axisLabel.fontSize || 13;
                s.axisLabel.fontWeight = s.axisLabel.fontWeight || 600;
              }
            }
          });
        }
        return origSet(merged, notMerge, lazy);
      };
      return inst;
    };
    window.echarts.__mrxxThemed = true;
  }
  ns.applyChartTheme = wrapEcharts;

  if (window.echarts) wrapEcharts();
  else {
    var t = 0;
    var iv = setInterval(function () { t += 80; if (window.echarts) { clearInterval(iv); wrapEcharts(); } else if (t > 4000) clearInterval(iv); }, 80);
  }
  document.addEventListener('DOMContentLoaded', wrapEcharts);

  /* ========== KPI 값에 단위 자동 inline (사용자 신고: "0 뭐야 건이야 %야") ==========
   * kpi-sub 또는 kpi-trend 텍스트 첫 토큰에서 단위 자동 추출 → kpi-value 뒤에 small 표시 */
  ns.injectKpiUnits = function () {
    var UNITS = ['건', '개', '%', '명', '억원', '만원', '원', '점', '시간', '회', '분', '초', '일', 'ms', '항목'];
    document.querySelectorAll('.kpi-card, .signal-card, .mini-card, .stat-item').forEach(function (card) {
      var val = card.querySelector('.kpi-value, .signal-value, .mini-card-value, .stat-value, .value');
      if (!val || val.dataset.unitInjected === '1') return;
      // 이미 단위 포함되어 있으면 skip
      var vText = val.textContent.trim();
      if (/[건개%명점원회분초일항]|ms$/.test(vText)) return;
      // 숫자/소수가 아니면 skip
      if (!/^[\d.,\-+]+$/.test(vText)) return;
      // 단위 추출 — sub/trend/unit/label 텍스트 첫 단어
      var subEls = card.querySelectorAll('.kpi-sub, .kpi-unit, .kpi-trend, .signal-sub, .signal-label, .sub, .mini-card-label');
      var found = null;
      for (var i = 0; i < subEls.length && !found; i++) {
        var t = (subEls[i].textContent || '').trim();
        // "건 · 어제 대비..." 패턴 첫 단위
        for (var j = 0; j < UNITS.length; j++) {
          var u = UNITS[j];
          var re = new RegExp('^' + u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b|\\b' + u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b');
          if (re.test(t)) { found = u; break; }
        }
      }
      if (!found) return;
      val.insertAdjacentHTML('beforeend', '<span class="kpi-value-unit" style="font-size:0.50em;font-weight:600;color:#9fb8db;margin-left:5px;letter-spacing:0.02em">' + found + '</span>');
      val.dataset.unitInjected = '1';
    });
  };

  /* 모달 안 데이터 인라인 편집 + 초기화 토글 (간단) */
  ns.attachEditButton = function (key) {
    var btn = document.createElement('button');
    btn.textContent = '✏️ 데이터 편집';
    btn.style.cssText = 'position:absolute;top:18px;right:64px;padding:6px 14px;background:rgba(124,229,255,0.10);border:1px solid rgba(124,229,255,0.32);color:#7ce5ff;border-radius:8px;font-size:11.5px;font-weight:700;cursor:pointer;letter-spacing:0.3px';
    btn.onclick = function () {
      var body = document.getElementById('mrxx-modal-body');
      if (!body) return;
      var tds = body.querySelectorAll('table tbody td');
      if (btn.dataset.editing === '1') {
        // 저장
        tds.forEach(function (td) {
          var inp = td.querySelector('input');
          if (inp) td.innerHTML = inp.value;
        });
        btn.textContent = '✏️ 데이터 편집';
        btn.dataset.editing = '0';
        ns.toast('데이터 저장 완료', 'success');
      } else {
        // 편집 모드 진입
        tds.forEach(function (td) {
          var v = td.textContent.trim();
          td.innerHTML = '<input type="text" value="' + v.replace(/"/g, '&quot;') + '" style="width:100%;padding:6px 10px;background:rgba(6,16,28,0.6);border:1px solid rgba(124,229,255,0.32);color:#eaf3ff;font-size:13px;border-radius:6px;font-family:Pretendard,sans-serif">';
        });
        btn.textContent = '💾 저장';
        btn.dataset.editing = '1';
      }
    };
    return btn;
  };

  /* 차트 미렌더 safety net — load 후 chart 함수가 정의되어 있으면 호출,
   * 이미 instance 있어도 dispose 후 재생성 안전 (echarts.init 자체가 처리) */
  function chartSafetyNet() {
    if (!window.echarts) return;
    var fnNames = ['renderUserCharts', 'renderAdminCharts', 'renderItcenCharts', 'renderCharts', 'initCharts', 'renderUserPage', 'renderUserTrendChart', 'renderUserZoneChart'];
    fnNames.forEach(function (n) {
      try {
        var fn = window[n];
        if (typeof fn === 'function') {
          // 빈 차트 dom 있으면 호출
          var hasEmptyChart = Array.prototype.some.call(
            document.querySelectorAll('[id$="Chart"], [id*="Chart"][id], [id^="chart"], [class*="chart-container"] > div, .chart-div'),
            function (el) {
              return el.id && el.offsetWidth > 50 && !window.echarts.getInstanceByDom(el);
            }
          );
          if (hasEmptyChart) fn();
        }
      } catch (e) {}
    });
    // resize trigger
    window.dispatchEvent(new Event('resize'));
  }
  window.addEventListener('load', function () {
    setTimeout(chartSafetyNet, 800);
    setTimeout(chartSafetyNet, 2000);
    setTimeout(function () { try { ns.injectKpiUnits(); } catch (e) {} }, 1200);
    setTimeout(function () { try { ns.injectKpiUnits(); } catch (e) {} }, 3000);
    setTimeout(function () { try { ns.wireFilters(); } catch (e) {} }, 1200);
  });

  /* 필터/정렬 버튼 universal handler — 전체/고위험/중위험/저위험/대기중/처리중 등 */
  ns.wireFilters = function () {
    var groups = document.querySelectorAll('.filter-group, .filter-bar, .filter-tabs, .filter-buttons, [class*="filter-list"]');
    if (!groups.length) {
      // group 컨테이너 없으면 같은 부모 안 'filter-btn'들을 group으로 묶음
      var btns = document.querySelectorAll('.filter-btn, .filter-tab, .sort-btn, [data-filter]');
      var parents = new Set();
      btns.forEach(function (b) { parents.add(b.parentElement); });
      groups = Array.from(parents);
    }
    groups.forEach(function (g) {
      var btns = g.querySelectorAll('.filter-btn, .filter-tab, .sort-btn, [data-filter], button');
      var tbl = (function () {
        var sib = g.nextElementSibling;
        while (sib && !sib.querySelector('table tbody')) sib = sib.nextElementSibling;
        return sib ? sib.querySelector('table tbody') : null;
      })() || g.closest('section, .dashboard-section, .table-wrapper, .data-section');
      if (!tbl) return;
      var tbody = tbl.tagName === 'TBODY' ? tbl : tbl.querySelector('table tbody');
      if (!tbody) return;
      // 한↔영 / 동의어 매핑 — severity·status 영문 데이터에도 매치
      var SYN = {
        '전체': ['전체','all','*'],
        '고위험': ['고위험','high','심각','critical','HIGH','High'],
        '중위험': ['중위험','medium','MEDIUM','Medium','mid'],
        '저위험': ['저위험','low','LOW','Low','minor'],
        '대기중': ['대기중','대기 중','pending','PENDING','Pending','대기','waiting'],
        '처리중': ['처리중','처리 중','processing','PROCESSING','진행중','진행 중','running','RUNNING'],
        '완료':   ['완료','completed','COMPLETED','Completed','done','resolved'],
        '반려':   ['반려','rejected','REJECTED','Rejected','denied'],
        '정상':   ['정상','healthy','HEALTHY','normal','NORMAL','ok','OK'],
        '경고':   ['경고','warning','WARNING','Warning','warn'],
        '에러':   ['에러','오류','error','ERROR','Error','critical']
      };
      btns.forEach(function (btn) {
        if (btn.dataset.mrxWired) return;
        btn.dataset.mrxWired = '1';
        btn.addEventListener('click', function () {
          var raw = (btn.dataset.filter || btn.textContent || '').replace(/\(.*\)/, '').trim();
          var terms = SYN[raw] || [raw];
          btns.forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          var visibleCount = 0;
          Array.prototype.forEach.call(tbody.rows, function (r) {
            var all = (raw === '전체' || raw === '' || raw === 'all');
            var match = all || terms.some(function (t) { return r.textContent.indexOf(t) >= 0 || (r.className && r.className.indexOf(t) >= 0) || r.querySelector('[class*="' + t + '"]'); });
            r.style.display = match ? '' : 'none';
            if (match) visibleCount++;
          });
          if (window.MRXX && MRXX.toast) MRXX.toast('필터: ' + raw + ' · ' + visibleCount + '건', 'info');
        });
      });
    });
  };
  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () { try { ns.injectKpiUnits(); } catch (e) {} }, 500);
  });

  /* ========== 1. 통합 모달 ========== */
  function ensureModal() {
    var bd = document.getElementById('mrxx-modal-bd');
    if (bd) return bd;
    bd = document.createElement('div');
    bd.id = 'mrxx-modal-bd';
    // left-nav.js 가 left=0~248px 사이드바 고정 → 모달은 그 우측 영역에서만 center align.
    // 모바일 media query 에서 사이드바 hide 시 padding-left 0 으로 (CSS 우선순위 처리).
    bd.style.cssText =
      'position:fixed;inset:0;background:rgba(6,16,28,.78);z-index:9999;' +
      'display:none;align-items:center;justify-content:center;backdrop-filter:blur(6px);' +
      'padding-left:250px;box-sizing:border-box;' +
      'animation:mrxxFadeIn .22s ease;';
    bd.innerHTML =
      '<div id="mrxx-modal" style="' +
        'width:fit-content;min-width:560px;max-width:min(1800px,96vw);max-height:88vh;overflow:auto;' +
        'background:linear-gradient(180deg,rgba(14,29,49,.96),rgba(8,18,32,.96));' +
        'border:1px solid rgba(139,183,231,.32);border-radius:14px;padding:22px 26px;' +
        'color:#eaf3ff;animation:mrxxSlideUp .26s ease;font-family:Pretendard,Malgun Gothic,Sans-serif;' +
        'position:relative;will-change:transform;' +
        '">' +
        '<div id="mrxx-modal-header" style="display:flex;align-items:start;justify-content:space-between;gap:14px;margin-bottom:14px;cursor:move;user-select:none">' +
          '<div style="flex:1;min-width:0">' +
            '<div id="mrxx-modal-tag" style="font-size:10.5px;font-weight:700;letter-spacing:.8px;color:#7ce5ff;text-transform:uppercase;margin-bottom:4px;display:flex;align-items:center;gap:6px"></div>' +
            '<div id="mrxx-modal-title" style="font-size:18px;font-weight:800;color:#fff"></div>' +
            '<div id="mrxx-modal-sub" style="font-size:12.5px;color:#9fb8db;margin-top:4px"></div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:6px;cursor:default" onmousedown="event.stopPropagation()">' +
            '<button id="mrxx-modal-reset" title="원래 위치로" style="background:rgba(139,183,231,.08);border:1px solid rgba(139,183,231,.3);color:#dbeaff;width:30px;height:30px;border-radius:8px;cursor:pointer;font-size:14px">⟳</button>' +
            '<button id="mrxx-modal-close" aria-label="닫기" style="background:rgba(139,183,231,.08);border:1px solid rgba(139,183,231,.3);color:#dbeaff;width:30px;height:30px;border-radius:8px;cursor:pointer;font-size:14px">✕</button>' +
          '</div>' +
        '</div>' +
        '<div id="mrxx-modal-body" style="font-size:13px;line-height:1.6;color:#dbeaff"></div>' +
      '</div>';
    document.body.appendChild(bd);
    function close() { ns.closeModal(); }

    // 드래그 이동 (사용자 요청: "모든 페이지 팝업 마우스로 움직이게")
    (function () {
      var md = document.getElementById('mrxx-modal');
      var hd = document.getElementById('mrxx-modal-header');
      var reset = document.getElementById('mrxx-modal-reset');
      if (!md || !hd) return;
      var dragging = false, sx = 0, sy = 0, bx = 0, by = 0;
      hd.addEventListener('mousedown', function (e) {
        if (e.target.closest('button, input, textarea, a, [contenteditable]')) return;
        dragging = true;
        sx = e.clientX; sy = e.clientY;
        var t = md.style.transform || '';
        var m = t.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/);
        bx = m ? parseFloat(m[1]) : 0;
        by = m ? parseFloat(m[2]) : 0;
        document.body.style.userSelect = 'none';
        md.style.transition = 'none';
        md.style.boxShadow = '0 24px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(124,229,255,0.35)';
        e.preventDefault();
      });
      document.addEventListener('mousemove', function (e) {
        if (!dragging) return;
        md.style.transform = 'translate(' + (bx + e.clientX - sx) + 'px, ' + (by + e.clientY - sy) + 'px)';
      });
      document.addEventListener('mouseup', function () {
        if (!dragging) return;
        dragging = false;
        document.body.style.userSelect = '';
        md.style.transition = '';
        md.style.boxShadow = '';
      });
      if (reset) reset.addEventListener('click', function () {
        md.style.transition = 'transform .3s cubic-bezier(.16,1,.3,1)';
        md.style.transform = 'translate(0, 0)';
        setTimeout(function () { md.style.transition = ''; }, 320);
        if (ns.toast) ns.toast('원래 위치로 복원', 'info');
      });
    })();
    bd.addEventListener('click', function (e) { if (e.target === bd) close(); });
    document.getElementById('mrxx-modal-close').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    return bd;
  }

  ns.openModal = function (opt) {
    var bd = ensureModal();
    document.getElementById('mrxx-modal-tag').textContent = opt.tag || '상세';
    document.getElementById('mrxx-modal-title').textContent = opt.title || '';
    document.getElementById('mrxx-modal-sub').textContent = opt.sub || '';
    document.getElementById('mrxx-modal-body').innerHTML = opt.html || '';
    // 새 모달은 항상 중앙에서 시작 (이전 drag 위치 reset)
    var md = document.getElementById('mrxx-modal');
    if (md) md.style.transform = 'translate(0, 0)';
    bd.style.display = 'flex';
  };

  ns.closeModal = function () {
    var bd = document.getElementById('mrxx-modal-bd');
    if (!bd || bd.style.display === 'none') return;
    bd.classList.add('mrxx-closing');
    setTimeout(function () {
      bd.style.display = 'none';
      bd.classList.remove('mrxx-closing');
    }, 220);
  };

  /* MRXX.toast — 우측 하단 알림 (alert 대체) */
  ns.toast = function (msg, kind) {
    var c = document.getElementById('mrxx-toast-container');
    if (!c) {
      c = document.createElement('div');
      c.id = 'mrxx-toast-container';
      c.style.cssText = 'position:fixed;right:24px;bottom:24px;z-index:9999999;display:flex;flex-direction:column;gap:10px;pointer-events:none;font-family:Pretendard,sans-serif';
      document.body.appendChild(c);
    }
    var t = document.createElement('div');
    var color = kind === 'success' ? '#7df0c8' : kind === 'danger' ? '#ff8aa3' : kind === 'warn' ? '#ffb877' : '#7ce5ff';
    var bg    = kind === 'success' ? 'rgba(126,240,200,0.14)' : kind === 'danger' ? 'rgba(255,138,163,0.14)' : kind === 'warn' ? 'rgba(255,184,119,0.14)' : 'rgba(124,229,255,0.14)';
    var icon  = kind === 'success' ? '✅' : kind === 'danger' ? '✗' : kind === 'warn' ? '⚠️' : 'ℹ️';
    t.style.cssText = 'pointer-events:auto;display:flex;align-items:center;gap:10px;padding:12px 18px;border-radius:10px;background:linear-gradient(180deg,rgba(14,29,49,0.96),rgba(8,18,32,0.96));border:1px solid ' + color + ';color:' + color + ';font-size:13.5px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,0.45);min-width:220px;max-width:420px;animation:mrxxToastIn .35s cubic-bezier(.16,1,.3,1) both';
    t.innerHTML = '<span style="font-size:16px">' + icon + '</span><span style="flex:1">' + msg + '</span><span style="opacity:0.6;font-size:11px;cursor:pointer" onclick="this.parentElement.style.animation=\'mrxxToastOut .25s ease both\';setTimeout(()=>this.parentElement.remove(),250)">✕</span>';
    c.appendChild(t);
    setTimeout(function () {
      t.style.animation = 'mrxxToastOut .3s ease both';
      setTimeout(function () { t.remove(); }, 300);
    }, 3200);
  };

  /* 모달 안 데이터 인라인 편집 + 초기화 — pairs 를 globalStorage 에 저장하고 edit/reset 토글 */
  ns.makeEditable = function (modalKey, initialPairs) {
    if (!ns._editStore) ns._editStore = {};
    if (!ns._editStore[modalKey]) ns._editStore[modalKey] = JSON.parse(JSON.stringify(initialPairs));
    return ns._editStore[modalKey];
  };
  ns.resetEditable = function (modalKey, initialPairs) {
    if (ns._editStore) delete ns._editStore[modalKey];
    ns.toast('초기화 완료 — 원래 데이터로 복원', 'success');
    return initialPairs;
  };

  /* 룰 코드 → 한글 설명 사전 (모달에서 자동 풀이 표시)
   * 사용자 신고: "R-LV1-001, R-LV1-045 무슨 규칙인지 눈에 안 보임" */
  ns.RULE_DICT = {
    'R-LV1-001': '미등록 거래처 결제',
    'R-LV1-012': '결재 순서 역전',
    'R-LV1-024': '한도 초과 결재',
    'R-LV1-045': '야간 대량 결제',
    'R-LV1-067': '동일 거래처 반복 결제',
    'R-LV1-078': '소액 분할 결제 패턴',
    'R-LV1-089': '주말·공휴일 결제',
    'R-LV1-091': '계좌 변경 직후 결제',
    'R-LV1-103': '평년 대비 거래량 폭증',
    'R-LV1-115': '사업자번호 부분 매치',
    'R-LV1-124': '증빙 누락',
    'R-AMT-003': '1억원 초과 발주',
    'R-AMT-007': '야간 대량 결제',
    'R-VEN-003': '미등록 거래처',
    'R-APP-005': '중복 승인 차단',
    'R-CTR-012': '계약 만료 사전 알림',
    'R-CLS-009': '결산 일치성 검증',
    'R-DQ-014':  '입력 데이터 품질',
    'R-ALT-002': '한도 초과 실시간 알림',
    'R-PUR-001': '발주 단가 이상',
    'R-PUR-002': '동일 거래처 발주 집중',
    'R-PUR-003': '리베이트 의심 패턴',
    'R-GEO-014': '지역 외 결제',
    'R-AGT-005': 'Agent 권한 위반',
    'R-MCP-008': '도구 호출 이상',
    'R-PHY-003': 'PPE 미착용',
    'R-VLA-007': '이상 동작 감지',
    'R-SIM-002': '시뮬레이션 임계 초과',
    'R-TWN-005': 'Twin 편차',
    'R-QBO-001': '최적화 신뢰도 저하',
    'R-OPT-009': '제약 위반',
    'R-PAT-004': '신규 패턴 발견',
    'R-INT-006': '해석 가능성 검증',
    'R-AUD-002': '감사 항목 누락',
    'R-EVD-007': '증빙 무결성',
    'R-GEN-001': '일반 패턴'
  };
  ns.annotateRules = function (text) {
    if (text == null) return text;
    var s = String(text);
    return s.replace(/\b(R-[A-Z]+-\d{3,4})\b/g, function (m, code) {
      var desc = ns.RULE_DICT[code];
      if (!desc) return m;
      // 이미 ( 가 뒤에 있으면 그대로 (이미 풀이됨)
      var idx = s.indexOf(m);
      if (s.substr(idx + m.length, 1) === '(' || s.substr(idx + m.length, 2) === ' (') return m;
      return '<code style="color:#7ce5ff;font-weight:700">' + code + '</code> <span style="color:#9fb8db;font-size:0.92em">(' + desc + ')</span>';
    });
  };

  /* 공통 grid 빌더 — 정확히 2행 (헤더 + 데이터) 가로 테이블.
   * 사용자 요청: "팝업 2행으로 — 떨어지면 안 됨, 안 들어가면 가로 스크롤".
   * row 1 = labels, row 2 = values. no-wrap. 모달 본문이 가로 스크롤 가능. */
  ns.buildGrid = function (pairs) {
    var list = pairs || [];
    var heads = list.map(function (p) {
      return '<th style="padding:11px 16px;text-align:left;font-size:11px;color:#7ce5ff;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;border-bottom:1px solid rgba(124,229,255,0.32);white-space:nowrap;background:rgba(20,40,75,0.45);min-width:140px">' + String(p[0] == null ? '' : p[0]) + '</th>';
    }).join('');
    var vals = list.map(function (p) {
      var v = String(p[1] == null ? '' : p[1]);
      v = ns.annotateRules ? ns.annotateRules(v) : v;
      return '<td style="padding:13px 16px;font-size:13.5px;color:#eaf3ff;font-weight:600;line-height:1.45;border-bottom:1px solid rgba(139,183,231,0.10);white-space:nowrap;background:rgba(14,29,49,0.55)">' + v + '</td>';
    }).join('');
    // overflow-x: auto → 콘텐츠가 width 넘을 때만 가로 스크롤 자동 (안 넘으면 스크롤바 X)
    return '<div class="mrxx-grid-wrap" style="width:100%;overflow-x:auto;overflow-y:hidden;border-radius:10px;border:1px solid rgba(139,183,231,0.22);background:rgba(6,16,28,0.5)">' +
      '<table style="border-collapse:collapse;width:max-content;max-width:100%"><thead><tr>' + heads + '</tr></thead><tbody><tr>' + vals + '</tr></tbody></table>' +
    '</div>';
  };

  /* 액션 버튼 푸터 — 모달 하단 액션 (승인·반려·다운로드 등)
   * `.full-row` class → theme.css 에서 grid-column: 1/-1 적용 (전체 폭) */
  ns.buildActions = function (actions) {
    if (!actions || !actions.length) return '';
    var btns = actions.map(function (a) {
      var color = a.kind === 'danger' ? '#ff8aa3' : (a.kind === 'primary' ? '#7ce5ff' : '#9fb8db');
      var bg = a.kind === 'danger' ? 'rgba(255,138,163,0.12)' : (a.kind === 'primary' ? 'rgba(124,229,255,0.14)' : 'rgba(139,183,231,0.10)');
      var br = a.kind === 'danger' ? 'rgba(255,138,163,0.4)' : (a.kind === 'primary' ? 'rgba(124,229,255,0.45)' : 'rgba(139,183,231,0.32)');
      return '<button onclick="' + (a.onclick || 'MRXX.closeModal()') + '" style="padding:9px 18px;border-radius:8px;border:1px solid ' + br + ';background:' + bg + ';color:' + color + ';font-size:13px;font-weight:700;cursor:pointer;letter-spacing:0.3px">' + (a.label || '확인') + '</button>';
    }).join('');
    return '<div class="full-row" style="display:flex;gap:10px;margin-top:18px;padding-top:16px;border-top:1px solid rgba(139,183,231,0.18);justify-content:flex-end;grid-column:1/-1">' + btns + '</div>';
  };

  /* ========== 2. 팝업 4 종류 콘텐츠 빌더 ========== */
  function buildGlossaryBody(term) {
    var dict = {
      'QUBO': '<b>Quadratic Unconstrained Binary Optimization</b> — 자원·룰 배치를 0/1 변수로 표현하고 양자영감 솔버가 최적 조합을 빠르게 찾는 알고리즘. 우리 LV5 에서 부정거래 차단 룰 최적 조합을 매주 자동 발견.',
      'VLA': '<b>Vision-Language-Action</b> — 카메라 영상을 보고 언어로 이해한 뒤 로봇·장비에 행동 지시까지 내리는 AI 모델. 우리 LV3 에서 작업자·로봇 행동 분석에 사용.',
      'Mechanistic': '<b>Mechanistic Interpretability</b> — AI 가 의사결정한 경로를 신경망 회로처럼 시각화. 우리 LV6 의 차별화 — "왜 이 거래를 의심?" 클릭하면 활성 경로가 빛남.',
      'RPA': '<b>Robotic Process Automation</b> — 사람이 반복하는 클릭·입력·결재를 봇이 자동 수행. UiPath·Power Automate. 우리 LV2 는 그 RPA Bot 의 권한·행동을 관제.',
      'Digital Twin': '<b>디지털 트윈</b> — 실제 운영 시스템을 가상으로 복제하여 시나리오를 미리 돌려본다. 우리 LV4 는 "What-if" 시뮬로 사고 전에 손실을 미리 추정.',
      'Risk Twin': '디지털 트윈의 위험관리 특화 변형. Source(실제) vs Twin(시뮬) 을 분할 화면으로 비교.',
      'Evidence Ledger': '증거 패키지를 해시 체인으로 묶어 변조 불가능하게 보관. 감사 추적 가능.',
      'MCP': '<b>Model Context Protocol</b> — LLM 이 외부 도구·데이터를 안전하게 호출하는 표준 프로토콜.',
      'TTC': '<b>Time-To-Collision</b> — 충돌까지 남은 시간 (초). 현장 안전 핵심 지표.',
      'PPE': '<b>Personal Protective Equipment</b> — 헬멧·안전화·고글 등 개인보호장비.'
    };
    return (dict[term] || ('<i>' + term + '</i> 에 대한 풀이는 준비 중입니다.')) +
      '<div style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(139,183,231,.2);font-size:11.5px;color:#9fb8db">CFO 관점 한 줄: 이 기술이 우리에게 "돈이 되는 이유" 또는 "손실을 줄이는 이유" 를 명확히 합니다.</div>';
  }

  function buildSourceBody(src) {
    return '' +
      '<div style="background:rgba(20,40,75,.5);border:1px solid rgba(139,183,231,.22);border-radius:8px;padding:12px;margin-bottom:12px">' +
        '<div style="font-size:11px;color:#7ce5ff;font-weight:700;margin-bottom:6px">📡 원천 시스템</div>' +
        '<div>' + (src.system || 'SAP ERP · 카드사 EDI · CCTV NVR') + '</div>' +
      '</div>' +
      '<table style="width:100%;border-collapse:collapse;font-size:12.5px">' +
        '<tr style="background:rgba(20,40,75,.5)"><th style="text-align:left;padding:8px;color:#7ce5ff">필드</th><th style="text-align:left;padding:8px;color:#7ce5ff">설명</th><th style="text-align:left;padding:8px;color:#7ce5ff">갱신</th></tr>' +
        (src.fields || [
          ['transaction_id', '거래 고유 ID', '실시간'],
          ['amount', '금액(원)', '실시간'],
          ['merchant', '가맹점', '실시간'],
          ['card_prefix', '카드 마스킹', '실시간'],
          ['rule_hit', '적중 룰 ID', '실시간'],
          ['confidence', '판정 신뢰도 (0~1)', '실시간']
        ]).map(function (r) {
          return '<tr style="border-bottom:1px solid rgba(139,183,231,.12)"><td style="padding:8px;color:#c79bff">' + r[0] + '</td><td style="padding:8px;color:#dbeaff">' + r[1] + '</td><td style="padding:8px;color:#9fb8db">' + r[2] + '</td></tr>';
        }).join('') +
      '</table>';
  }

  function buildReasonBody(ctx) {
    var paths = ctx.paths || [
      { name: '① 룰 적중', score: 95, color: '#8bc7ff', desc: 'R-AMT-007 (야간 대량 결제) · R-GEO-014 (해외 IP)' },
      { name: '② 시계열 패턴', score: 82, color: '#c79bff', desc: '동일 카드 24h 거래량 평년 대비 +312%' },
      { name: '③ 외부 신호', score: 67, color: '#7df0c8', desc: '카드사 RDS 블랙리스트 부분 매치' },
      { name: '④ 과거 사례', score: 88, color: '#ffb877', desc: '유사 패턴 3건 (2025-12 ~ 2026-03) 모두 부정 확정' },
      { name: '⑤ 외부 위협 인텔', score: 73, color: '#ff8aa3', desc: '동일 BIN 다크웹 노출 (2주 전)' }
    ];
    var total = ctx.total != null ? ctx.total : 77;
    var html = '<div style="margin-bottom:14px"><div style="font-size:11px;color:#9fb8db;margin-bottom:4px">종합 위험 점수</div>' +
      '<div style="font-size:32px;font-weight:900;color:' + (total >= 70 ? '#ff8a95' : total >= 50 ? '#ffb877' : '#7ef0be') + '">' + total + ' / 100</div></div>';
    html += paths.map(function (p) {
      return '<div style="display:flex;align-items:center;gap:10px;padding:10px;border-left:3px solid ' + p.color + ';background:rgba(20,40,75,.4);border-radius:6px;margin-bottom:8px">' +
        '<div style="flex:0 0 36px;font-size:18px;font-weight:800;color:' + p.color + '">' + p.score + '</div>' +
        '<div style="flex:1"><div style="font-size:13px;font-weight:700;color:' + p.color + '">' + p.name + '</div>' +
        '<div style="font-size:11.5px;color:#dbeaff;margin-top:2px">' + p.desc + '</div></div></div>';
    }).join('');
    return html;
  }

  function buildEvidenceBody(ev) {
    return '' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px">' +
        '<div style="background:rgba(20,40,75,.5);border:1px solid rgba(125,240,200,.32);border-radius:8px;padding:12px">' +
          '<div style="font-size:10.5px;color:#7df0c8;font-weight:700;margin-bottom:4px">증거 ID</div>' +
          '<div style="font-family:Consolas,monospace;color:#dbeaff;font-size:13px">' + (ev.id || 'EVD-20260609-00184') + '</div>' +
        '</div>' +
        '<div style="background:rgba(20,40,75,.5);border:1px solid rgba(124,229,255,.32);border-radius:8px;padding:12px">' +
          '<div style="font-size:10.5px;color:#7ce5ff;font-weight:700;margin-bottom:4px">해시 (SHA-256)</div>' +
          '<div style="font-family:Consolas,monospace;color:#dbeaff;font-size:13px">' + (ev.hash || 'b7e2a4 …') + '</div>' +
        '</div>' +
      '</div>' +
      '<div style="background:rgba(20,40,75,.4);border-radius:8px;padding:14px;margin-bottom:14px">' +
        '<div style="font-size:11px;color:#7ce5ff;font-weight:700;margin-bottom:8px">📋 첨부 자료</div>' +
        '<ul style="list-style:none;padding:0;margin:0;font-size:12.5px">' +
          '<li style="padding:5px 0">📄 거래 내역 PDF (12 KB) · ✓ 무결성 검증</li>' +
          '<li style="padding:5px 0">📷 CCTV 캡쳐 3장 (2.4 MB) · ✓ 타임스탬프 일치</li>' +
          '<li style="padding:5px 0">📊 룰 적중 로그 JSON (4 KB) · ✓ 서명 OK</li>' +
          '<li style="padding:5px 0">🔐 감사관 서명 — ' + (ev.signer || '김감사 매니저') + ' / 2026-06-09 11:42</li>' +
        '</ul>' +
      '</div>' +
      '<div style="display:flex;gap:8px"><button style="padding:8px 16px;background:#7ce5ff;color:#06101c;border:none;border-radius:6px;font-weight:700;cursor:pointer">⬇ 패키지 다운로드</button>' +
      '<button style="padding:8px 16px;background:rgba(255,184,119,.2);color:#ffb877;border:1px solid #ffb877;border-radius:6px;font-weight:700;cursor:pointer">📝 조치 등록</button></div>';
  }

  /* ========== 3. data-modal 자동 wire ========== */
  ns.bindModals = function () {
    document.querySelectorAll('[data-modal]').forEach(function (el) {
      if (el.dataset.mrxxBound) return;
      el.dataset.mrxxBound = '1';
      el.style.cursor = 'pointer';
      el.addEventListener('click', function (e) {
        if (e.target.closest('a,button,input,select')) return;
        // 부모 chain 에 다른 [data-modal] 있으면 자식이 우선 — bubbling 차단
        e.stopPropagation();
        var type = el.dataset.modal;
        if (type === 'glossary') {
          ns.openModal({
            tag: '용어 설명',
            title: el.dataset.term || '용어',
            sub: 'CFO 친화 풀이',
            html: buildGlossaryBody(el.dataset.term || '')
          });
        } else if (type === 'source') {
          ns.openModal({
            tag: '원천 데이터',
            title: el.dataset.field || '데이터 출처',
            sub: '시스템 · 테이블 · 갱신 주기',
            html: buildSourceBody({ system: el.dataset.system, fields: null })
          });
        } else if (type === 'reason') {
          var total = parseInt(el.dataset.score || '77', 10);
          ns.openModal({
            tag: '위험 판단근거',
            title: el.dataset.title || '의심 거래 분석',
            sub: '5 reasoning paths · Mechanistic Trace',
            html: buildReasonBody({ total: total })
          });
        } else if (type === 'evidence') {
          ns.openModal({
            tag: '증빙 · 조치',
            title: el.dataset.title || '증거 패키지',
            sub: el.dataset.id || 'EVD-…',
            html: buildEvidenceBody({ id: el.dataset.id, hash: el.dataset.hash, signer: el.dataset.signer })
          });
        } else {
          ns.openModal({
            tag: '상세',
            title: el.dataset.title || el.textContent.trim().slice(0, 40),
            sub: '클릭 상세 보기',
            html: '<div style="color:#dbeaff">상세 내용이 아직 준비되지 않았습니다.</div>'
          });
        }
      });
    });
  };

  /* ========== 4. 행·카드 자동 클릭 → 모달 (의미 있는 라벨만 표시) ========== */
  function pickRowTitle(el) {
    // tr 의 첫 셀 또는 카드의 .name/.title/.label
    var firstCell = el.querySelector('td');
    if (firstCell && firstCell.textContent.trim()) return firstCell.textContent.trim();
    var t = el.querySelector('.name, .title, h3, h4, h5, .agent-name, .scenario-name, .device-name, .twin-name, .kpi-label, .label');
    if (t && t.textContent.trim()) return t.textContent.trim();
    return '상세 정보';
  }

  function buildRowFields(el) {
    // case 1: <tr> + <thead><th>
    var cells = el.querySelectorAll('td');
    if (cells.length) {
      var table = el.closest('table');
      var ths = table ? table.querySelectorAll('thead th') : [];
      var out = [];
      Array.from(cells).forEach(function (c, i) {
        var label = ths[i] ? ths[i].textContent.replace(/[↑↓↕]/g, '').trim() : '';
        var val = c.textContent.trim();
        if (!val) return;                  // 빈 값 스킵
        if (!label) {
          // th 가 없으면 라벨 없이 값만 표시 (1줄)
          out.push(['', val]);
        } else {
          out.push([label, val]);
        }
      });
      return out;
    }

    // case 2: 카드 — 자식의 .label · .name · .value 페어 자동 추출
    var out2 = [];
    // 카드 안 label-value 페어 패턴
    el.querySelectorAll('.kpi-label, .label, .lab, .meta-label, .stat-label, dt').forEach(function (lab) {
      var nextVal = lab.nextElementSibling;
      if (!nextVal) {
        // 부모 안에서 sibling 위치 추정
        var sib = lab.parentElement && lab.parentElement.querySelector('.value, .val, .meta-value, .stat-value, dd');
        if (sib && sib !== lab) nextVal = sib;
      }
      if (nextVal) {
        var l = lab.textContent.trim();
        var v = nextVal.textContent.trim();
        if (l && v) out2.push([l, v]);
      }
    });
    if (out2.length) return out2;

    // case 3: 정말 매핑 안 되면 카드 안 텍스트 라인을 줄별로 (라벨 없이)
    var lines = (el.innerText || el.textContent || '').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
    return lines.slice(0, 10).map(function (s) { return ['', s]; });
  }

  ns.bindRowClicks = function () {
    document.querySelectorAll('table tbody tr, .card, .kpi, .signal, .quick, .agent-card, .scenario-card, .video-card, .device-card, .twin-card, .rule-card, .policy-card').forEach(function (el) {
      if (el.dataset.mrxxBound || el.dataset.modal) return;
      // 페이지 자체 onclick 이 있으면 wire skip (이중 팝업 방지)
      if (el.hasAttribute('onclick') || el.getAttribute('onclick')) return;
      // 부모 chain 에 이미 wire 된 element 있으면 skip (중첩 wire 방지)
      var parent = el.parentElement;
      while (parent && parent !== document.body) {
        if (parent.dataset && (parent.dataset.mrxxBound === '1' || parent.dataset.modal)) {
          return;
        }
        if (parent.hasAttribute && parent.hasAttribute('onclick')) return;
        parent = parent.parentElement;
      }
      if (el.closest('thead')) return;
      el.style.cursor = 'pointer';
      el.dataset.mrxxBound = '1';
      el.addEventListener('click', function (e) {
        if (e.target.closest('a,button,input,select,.no-modal')) return;
        // 자식이 더 가까운 element 가 wire 됐다면 자식이 stopPropagation 함 — 안전
        e.stopPropagation();
        var title = pickRowTitle(el);
        var fields = buildRowFields(el);
        var labeled = fields.filter(function (r) { return r[0]; });
        var html;
        if (labeled.length) {
          // 라벨-값 → 2-column grid (스크롤 줄이기)
          html = '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px 18px;font-size:13px">' +
            labeled.map(function (r) {
              return '<div style="background:rgba(20,40,75,.4);border:1px solid rgba(139,183,231,.12);border-radius:8px;padding:10px 12px">' +
                '<div style="font-size:11px;color:#9fb8db;margin-bottom:3px;font-weight:600">' + r[0] + '</div>' +
                '<div style="color:#dbeaff;font-weight:600;word-break:break-all">' + (r[1] || '-') + '</div>' +
              '</div>';
            }).join('') +
          '</div>';
        } else {
          // 라벨 전부 없으면 줄별
          html = '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px 14px;color:#dbeaff;font-size:13px">' +
            fields.map(function (r) {
              return '<div style="padding:8px 12px;background:rgba(20,40,75,.4);border-radius:6px">' + r[1] + '</div>';
            }).join('') +
          '</div>';
        }
        ns.openModal({ tag: '상세 보기', title: title.toString().slice(0, 60), sub: '', html: html });
      });
    });
  };

  /* ========== 5. 테이블 th 클릭 정렬 ========== */
  function compareCells(a, b, idx, asc) {
    var av = (a.cells[idx] || {}).textContent || '';
    var bv = (b.cells[idx] || {}).textContent || '';
    var an = parseFloat(av.replace(/[^0-9.-]/g, ''));
    var bn = parseFloat(bv.replace(/[^0-9.-]/g, ''));
    if (!isNaN(an) && !isNaN(bn)) return asc ? an - bn : bn - an;
    return asc ? av.localeCompare(bv, 'ko') : bv.localeCompare(av, 'ko');
  }

  ns.bindSortable = function () {
    document.querySelectorAll('table').forEach(function (table) {
      var ths = table.querySelectorAll('thead th');
      if (!ths.length) return;
      ths.forEach(function (th, idx) {
        if (th.dataset.mrxxBound) return;
        th.dataset.mrxxBound = '1';
        th.style.cursor = 'pointer';
        th.style.userSelect = 'none';
        if (!th.querySelector('.sort-mark')) {
          var mark = document.createElement('span');
          mark.className = 'sort-mark';
          mark.style.cssText = 'margin-left:6px;opacity:.5;font-size:10px';
          mark.textContent = '↕';
          th.appendChild(mark);
        }
        th.addEventListener('click', function () {
          var asc = th.dataset.sortDir !== 'asc';
          th.dataset.sortDir = asc ? 'asc' : 'desc';
          ths.forEach(function (other) {
            if (other !== th) { other.dataset.sortDir = ''; var m = other.querySelector('.sort-mark'); if (m) { m.textContent = '↕'; m.style.opacity = '.5'; } }
          });
          var m = th.querySelector('.sort-mark');
          if (m) { m.textContent = asc ? '↑' : '↓'; m.style.opacity = '1'; m.style.color = '#7ce5ff'; }
          var tbody = table.querySelector('tbody');
          if (!tbody) return;
          var rows = Array.from(tbody.rows);
          rows.sort(function (a, b) { return compareCells(a, b, idx, asc); });
          rows.forEach(function (r) { tbody.appendChild(r); });
        });
      });
    });
  };

  /* ========== 6. 부팅 + 애니메이션 (사용자 요청: "움직이게도 해줘") ========== */
  var style = document.createElement('style');
  style.textContent =
    '@keyframes mrxxFadeIn { from {opacity:0;backdrop-filter:blur(0)} to {opacity:1;backdrop-filter:blur(6px)} }' +
    '@keyframes mrxxFadeOut { from {opacity:1;backdrop-filter:blur(6px)} to {opacity:0;backdrop-filter:blur(0)} }' +
    '@keyframes mrxxModalOpen { from {opacity:0;transform:translateY(28px) scale(.94)} to {opacity:1;transform:translateY(0) scale(1)} }' +
    '@keyframes mrxxModalClose { from {opacity:1;transform:translateY(0) scale(1)} to {opacity:0;transform:translateY(-12px) scale(.96)} }' +
    '@keyframes mrxxStaggerFade { from {opacity:0;transform:translateY(8px)} to {opacity:1;transform:translateY(0)} }' +
    '@keyframes mrxxSlideRight { from {opacity:0;transform:translateX(-12px)} to {opacity:1;transform:translateX(0)} }' +
    '@keyframes mrxxGlow { 0%,100% {box-shadow:0 0 0 0 rgba(124,229,255,.5)} 50% {box-shadow:0 0 16px 4px rgba(124,229,255,.35)} }' +
    '@keyframes mrxxPulse { 0%,100% {transform:scale(1)} 50% {transform:scale(1.04)} }' +
    '@keyframes mrxxToastIn { from {opacity:0;transform:translateX(40px)} to {opacity:1;transform:translateX(0)} }' +
    '@keyframes mrxxToastOut { from {opacity:1;transform:translateX(0)} to {opacity:0;transform:translateX(40px)} }' +
    /* 모달 진입 */
    '#mrxx-modal-bd { animation: mrxxFadeIn .28s ease both }' +
    '#mrxx-modal-bd.mrxx-closing { animation: mrxxFadeOut .22s ease both }' +
    '#mrxx-modal { animation: mrxxModalOpen .42s cubic-bezier(.16,1,.3,1) both }' +
    '#mrxx-modal-bd.mrxx-closing #mrxx-modal { animation: mrxxModalClose .20s ease both }' +
    /* 2-row 테이블 칼럼 stagger (왼→오 슬라이드) */
    '#mrxx-modal-body .mrxx-grid-wrap th, #mrxx-modal-body .mrxx-grid-wrap td { animation: mrxxSlideRight .32s ease both }' +
    '#mrxx-modal-body .mrxx-grid-wrap th:nth-child(1), #mrxx-modal-body .mrxx-grid-wrap td:nth-child(1) { animation-delay: .08s }' +
    '#mrxx-modal-body .mrxx-grid-wrap th:nth-child(2), #mrxx-modal-body .mrxx-grid-wrap td:nth-child(2) { animation-delay: .12s }' +
    '#mrxx-modal-body .mrxx-grid-wrap th:nth-child(3), #mrxx-modal-body .mrxx-grid-wrap td:nth-child(3) { animation-delay: .16s }' +
    '#mrxx-modal-body .mrxx-grid-wrap th:nth-child(4), #mrxx-modal-body .mrxx-grid-wrap td:nth-child(4) { animation-delay: .20s }' +
    '#mrxx-modal-body .mrxx-grid-wrap th:nth-child(5), #mrxx-modal-body .mrxx-grid-wrap td:nth-child(5) { animation-delay: .24s }' +
    '#mrxx-modal-body .mrxx-grid-wrap th:nth-child(6), #mrxx-modal-body .mrxx-grid-wrap td:nth-child(6) { animation-delay: .28s }' +
    '#mrxx-modal-body .mrxx-grid-wrap th:nth-child(n+7), #mrxx-modal-body .mrxx-grid-wrap td:nth-child(n+7) { animation-delay: .32s }' +
    /* 액션 버튼 푸터 진입 */
    '#mrxx-modal-body .full-row { animation: mrxxStaggerFade .36s ease both; animation-delay: .38s }' +
    '#mrxx-modal-body .full-row button:hover { transform: translateY(-2px) scale(1.03) !important }' +
    /* 모달 본문 자식 stagger fade */
    '#mrxx-modal-body > * { animation: mrxxStaggerFade .35s ease both; animation-delay: .1s }' +
    '#mrxx-modal-body > *:nth-child(2) { animation-delay: .15s }' +
    '#mrxx-modal-body > *:nth-child(3) { animation-delay: .2s }' +
    '#mrxx-modal-body > *:nth-child(4) { animation-delay: .25s }' +
    '#mrxx-modal-body > *:nth-child(5) { animation-delay: .3s }' +
    /* 본문 grid 카드 stagger */
    '#mrxx-modal-body > div > div { animation: mrxxStaggerFade .3s ease both }' +
    '#mrxx-modal-body > div > div:nth-child(1) { animation-delay: .12s }' +
    '#mrxx-modal-body > div > div:nth-child(2) { animation-delay: .16s }' +
    '#mrxx-modal-body > div > div:nth-child(3) { animation-delay: .20s }' +
    '#mrxx-modal-body > div > div:nth-child(4) { animation-delay: .24s }' +
    '#mrxx-modal-body > div > div:nth-child(5) { animation-delay: .28s }' +
    '#mrxx-modal-body > div > div:nth-child(6) { animation-delay: .32s }' +
    '#mrxx-modal-body > div > div:nth-child(7) { animation-delay: .36s }' +
    '#mrxx-modal-body > div > div:nth-child(8) { animation-delay: .40s }' +
    /* 모달 닫기 버튼 hover */
    '#mrxx-modal-close:hover { background: rgba(255,138,163,.15); color:#ff8a95; transform: rotate(90deg); transition: .25s }' +
    /* 표·행 인터랙션 */
    'table thead th { transition: background .15s ease, color .15s ease }' +
    'table thead th:hover { background: rgba(124,229,255,.10); color:#7ce5ff }' +
    'table tbody tr { transition: background .18s, transform .18s }' +
    'table tbody tr:hover { background: rgba(124,229,255,.06); transform: translateX(2px) }' +
    /* 카드 클릭 가능 강조 */
    '.card[data-mrxx-bound], .agent-card[data-mrxx-bound], .scenario-card[data-mrxx-bound], .twin-card[data-mrxx-bound], .device-card[data-mrxx-bound], .video-card[data-mrxx-bound], .rule-card[data-mrxx-bound] {' +
    '  transition: transform .18s, box-shadow .18s, border-color .18s' +
    '}' +
    '.card[data-mrxx-bound]:hover, .agent-card[data-mrxx-bound]:hover, .scenario-card[data-mrxx-bound]:hover, .twin-card[data-mrxx-bound]:hover, .device-card[data-mrxx-bound]:hover, .video-card[data-mrxx-bound]:hover, .rule-card[data-mrxx-bound]:hover {' +
    '  transform: translateY(-3px); box-shadow: 0 8px 24px rgba(124,229,255,.18); border-color: rgba(124,229,255,.4)' +
    '}';
  document.head.appendChild(style);

  function init() {
    try { ns.bindSortable(); } catch (e) {}
    try { ns.bindModals(); } catch (e) {}
    try { ns.bindRowClicks(); } catch (e) {}
    try { initDemoFeatures(); } catch (e) {}
  }

  /* ========== 3. 데모 기능 (동적 날짜 + 배지) ========== */
  function initDemoFeatures() {
    // 오늘 날짜 삽입
    var todayEl = document.getElementById('todayDate');
    if (todayEl) {
      var today = new Date();
      var dateStr = today.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      todayEl.textContent = dateStr;
    }

    // "예시 데이터" 배지 추가 (하단 우측 고정)
    if (!document.getElementById('demo-watermark-badge')) {
      var badge = document.createElement('div');
      badge.id = 'demo-watermark-badge';
      badge.className = 'demo-watermark';
      badge.textContent = '📋 예시 데이터 · 데모용';
      document.body.appendChild(badge);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  ns.refresh = init;
})();
