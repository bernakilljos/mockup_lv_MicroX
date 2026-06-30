/* ============================================================
   RMS 행동위험분석 — 목업 공용 헬퍼
   헤더·탭 네비 렌더 + 포맷터 + 모달 + 시점토글 + 표 정렬
   ============================================================ */

(function (global) {
  'use strict';

  // ── 포맷터 (원본 useFmt 재현) ──────────────────
  function fmtNum(n) { return (Number(n) || 0).toLocaleString(); }
  function fmtMoney(n) {
    n = Number(n) || 0;
    if (!n) return '0원';
    if (n >= 1e8) return (n / 1e8).toFixed(1) + '억';
    if (n >= 1e4) return (n / 1e4).toFixed(0) + '만';
    return Math.round(n).toLocaleString() + '원';
  }
  function fmtPct(p, digit) { return ((Number(p) || 0) * 100).toFixed(digit == null ? 1 : digit) + '%'; }
  function fmtChart(ds, mode) {
    var s = String(ds);
    if (mode === 'month') return s.slice(0, 7);
    return s.slice(5, 10); // MM-DD
  }
  function riskStyle(p) {
    if (p >= 0.55) return 'color:#ff4757;font-weight:800';
    if (p >= 0.4) return 'color:#ff8a95;font-weight:700';
    if (p >= 0.25) return 'color:#ffd56f;font-weight:700';
    return 'color:#7ef0be;font-weight:700';
  }
  function colorByProb(p) {
    if (p >= 0.4) return '#ff4757';
    if (p >= 0.25) return '#ffd56f';
    return '#7ef0be';
  }
  function decisionKo(d) {
    return { HOLD: '즉시차단', 'STEP-UP': '추가확인', APPROVE: '정상승인' }[d] || d;
  }
  function scnName(k) {
    return { S1: '유해업종', S2: '유가증권', S3: '심야', S4: '휴일', S5: '관할이탈', S6: '반복' }[k] || '';
  }
  function gradeKey(g) {
    return { '매우심각': 'g4', '심각': 'g3', '주의': 'g2', '경고': 'g1', '정상': 'g0' }[g] || 'g0';
  }
  function maskName(nm) {
    if (!nm || nm.length < 2) return nm;
    if (nm.length === 2) return nm[0] + '*';
    return nm[0] + '*'.repeat(nm.length - 2) + nm[nm.length - 1];
  }

  // ── 헤더 + 탭 네비 렌더 ─────────────────────────
  function renderShell(currentFile) {
    var D = global.RMS_DATA;
    var header =
      '<div class="rms-header">' +
        '<div class="logo"><span class="mark">🛡️</span>' +
          '<div><div>RMS <span style="color:#7ce5ff">행동위험분석</span></div>' +
          '<div class="sub">Risk Management System · 행동 기반 통합 위험 분석</div></div>' +
        '</div>' +
        '<div class="spacer"></div>' +
        '<span class="demo-badge">DEMO · 샘플 데이터</span>' +
        '<div class="user"><span class="avatar">👤</span><span>감사담당 · 서성종</span></div>' +
      '</div>';

    var tabsHtml = D.TABS.map(function (t) {
      var active = t.path === currentFile ? ' active' : '';
      var num = t.num ? '<span class="num">' + t.num + '</span>' : '';
      return '<a class="risk-tab' + active + '" href="' + t.path + '">' + num + '<span>' + t.label + '</span></a>';
    }).join('');

    var shell =
      header +
      '<section class="risk-section">' +
        '<nav class="risk-tabs">' + tabsHtml + '</nav>' +
        '<div class="risk-content" id="risk-content"></div>' +
      '</section>' +
      '<div class="ai-chat-fab" title="AI 어시스턴트 (데모)" onclick="RMS.showModal(\'🤖 AI 어시스턴트\',\'데모 환경입니다. 실제 운영 시 자연어로 위험 분석을 질의할 수 있습니다.\',[[\'예시 질문\',\'이번 달 위험 인물 Top 5는?\'],[\'예시 질문\',\'심야 거래 시나리오 추이 보여줘\']])">🤖</div>';

    document.body.insertAdjacentHTML('afterbegin', shell);
    return document.getElementById('risk-content');
  }

  // ── 모달 ────────────────────────────────────────
  function ensureModal() {
    if (document.getElementById('rms-modal')) return;
    var el = document.createElement('div');
    el.id = 'rms-modal';
    el.className = 'modal-overlay';
    el.innerHTML = '<div class="modal-box"><h3 id="rms-modal-title"></h3>' +
      '<div class="m-sub" id="rms-modal-sub"></div>' +
      '<div id="rms-modal-rows"></div>' +
      '<button class="m-close" onclick="RMS.closeModal()">닫기</button></div>';
    el.addEventListener('click', function (e) { if (e.target === el) closeModal(); });
    document.body.appendChild(el);
  }
  function showModal(title, sub, rows) {
    ensureModal();
    document.getElementById('rms-modal-title').textContent = title;
    document.getElementById('rms-modal-sub').textContent = sub || '';
    var rowsHtml = (rows || []).map(function (r) {
      return '<div class="m-row"><span>' + r[0] + '</span><span>' + r[1] + '</span></div>';
    }).join('');
    document.getElementById('rms-modal-rows').innerHTML = rowsHtml;
    document.getElementById('rms-modal').classList.add('open');
  }
  function closeModal() {
    var m = document.getElementById('rms-modal');
    if (m) m.classList.remove('open');
  }

  // ── KPI 상세 모달 (공용 계산식 표시) ────────────
  function showKpiDetail(key) {
    var D = global.RMS_DATA, k = D.KPI, t = D.TREND;
    var M = {
      cnt: ['총 거래 건수', '전체 분석 대상 거래', [['총 거래', fmtNum(k.cnt) + ' 건'], ['총 금액', fmtMoney(k.total_amt)], ['이번달', fmtNum(t.this.cnt) + ' 건'], ['전월', fmtNum(t.prev.cnt) + ' 건'], ['증감', '▲ ' + t.cnt + '%']]],
      amt: ['총 거래 금액', '분석 대상 거래 총액', [['총 금액', fmtMoney(k.total_amt)], ['평균 거래', fmtMoney(k.total_amt / k.cnt)], ['건수', fmtNum(k.cnt) + ' 건']]],
      loss: ['잠재 손실 추정', '차단·추가확인 거래 기준 추정 손실', [['차단', fmtNum(k.hold_cnt) + ' 건'], ['추가확인', fmtNum(k.step_cnt) + ' 건'], ['추정 손실', fmtMoney(k.hold_cnt * (k.total_amt / k.cnt) * 0.85 + k.step_cnt * (k.total_amt / k.cnt) * 0.3)], ['전월 대비', '▼ ' + Math.abs(t.loss) + '%']]],
      saved: ['RMS 통제 효과', '차단·통제로 막은 추정 손실', [['차단 통제', fmtMoney(k.hold_cnt * (k.total_amt / k.cnt))], ['추가확인 통제', fmtMoney(k.step_cnt * (k.total_amt / k.cnt) * 0.7)], ['전월 대비', '▲ ' + t.saved + '%']]],
      hold: ['즉시차단', '위험확률 ≥ 40% 자동 차단', [['차단 건수', fmtNum(k.hold_cnt) + ' 건'], ['비율', ((k.hold_cnt / k.cnt) * 100).toFixed(2) + '%']]],
      step: ['추가확인 및 절차', '위험 25~40% 추가 검증', [['추가확인', fmtNum(k.step_cnt) + ' 건'], ['비율', ((k.step_cnt / k.cnt) * 100).toFixed(1) + '%']]],
      prob: ['평균 위험확률', '5계층 파이프라인 종합 위험확률', [['평균', fmtPct(k.avg_prob)], ['규칙', fmtPct(k.avg_rule)], ['LLM', fmtPct(k.avg_llm)], ['그래프', fmtPct(k.avg_graph)], ['확률가중', fmtPct(k.avg_quantum)]]],
      phys: ['현실 행동 일치율', '위치·시간·동행자·장비·인증 정합성', [['전체 평균', k.avg_phys + '%'], ['📍 위치', '88.5%'], ['⏰ 시간차', '91.2%'], ['👥 동행자', '76.4%'], ['💻 장비', '85.9%']]],
      combo: ['고위험 조합', '여러 위험 요인 동시 발생 거래', [['조합 건수', fmtNum(k.combo_cnt) + ' 건'], ['설명', '4개 계층 모두 ≥ 25%']]],
      person: ['사람 행동 신호', '출입·접속·승인·문서 이벤트', [['신호 건수', fmtNum(D.SIGNAL_BY_TYPE[0].total_val) + ' 건'], ['가중', (D.SIGNAL_BY_TYPE[0].avg_w * 100).toFixed(1) + '%']]],
      work: ['업무 행동 신호', '법인카드·전표·결재·구매', [['신호 건수', fmtNum(D.SIGNAL_BY_TYPE[1].total_val) + ' 건'], ['가중', (D.SIGNAL_BY_TYPE[1].avg_w * 100).toFixed(1) + '%']]],
      system: ['시스템 접속 신호', 'VPN·SSO·API·DB 접속 로그', [['신호 건수', fmtNum(D.SIGNAL_BY_TYPE[2].total_val) + ' 건'], ['가중', (D.SIGNAL_BY_TYPE[2].avg_w * 100).toFixed(1) + '%']]],
      sus: ['이상 행동', '차단 + 추가확인 위험 거래', [['이상 행동', fmtNum(k.hold_cnt + k.step_cnt) + ' 건'], ['비중', (((k.hold_cnt + k.step_cnt) / k.cnt) * 100).toFixed(1) + '%']]],
    };
    var m = M[key] || M.cnt;
    showModal('🔍 ' + m[0], m[1], m[2]);
  }

  // ── 시점 토글 바 (HTML) ─────────────────────────
  function periodBar(opts) {
    opts = opts || {};
    var withCustom = opts.custom !== false;
    var def = opts.def || 'all';
    var btns = [
      ['day', '일별 (최근)'], ['month', '월별 (최근)'], ['year', '연도별 (최근)'], ['all', '전체']
    ];
    if (withCustom) btns.push(['custom', '기간 직접']);
    var bhtml = btns.map(function (b) {
      return '<button data-period="' + b[0] + '"' + (b[0] === def ? ' class="active"' : '') + '>' + b[1] + '</button>';
    }).join('');
    var custom = withCustom ?
      '<span class="date-range" data-custom style="display:none">' +
        '<span class="dr-lab">From</span><input type="date" class="dr-input" value="2026-05-25"/>' +
        '<span class="dr-lab">To</span><input type="date" class="dr-input" value="2026-06-01"/></span>' : '';
    return '<div class="period-bar">' +
      '<span class="period-bar-lab">📅 분석 시점</span>' +
      '<span class="period-toggle">' + bhtml + '</span>' + custom +
      '<span class="period-bar-now">→ <b data-period-tag>' + (def === 'all' ? '전체기간' : def) + '</b> 기준</span>' +
    '</div>';
  }
  // 토글 클릭 동작 바인딩 (라벨만 갱신 — 데모용)
  function bindPeriodBar(root, onChange) {
    root.querySelectorAll('.period-bar').forEach(function (bar) {
      var tag = bar.querySelector('[data-period-tag]');
      var custom = bar.querySelector('[data-custom]');
      bar.querySelectorAll('.period-toggle button').forEach(function (btn) {
        btn.addEventListener('click', function () {
          bar.querySelectorAll('.period-toggle button').forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          var p = btn.getAttribute('data-period');
          if (custom) custom.style.display = (p === 'custom') ? 'inline-flex' : 'none';
          var lab = { day: '2026-06-01 일별', month: '2026-06 월별', year: '2026년', all: '전체기간', custom: '기간 직접' }[p];
          if (tag) tag.textContent = lab;
          if (onChange) onChange(p);
        });
      });
    });
  }

  // ── 표 정렬 (헤더 클릭) ─────────────────────────
  // tableEl: <table>, rows: 데이터 배열, render: function(sortedRows) → tbody html
  function makeSortable(tableEl, getRows, render, defKey, defDir) {
    var state = { key: defKey, dir: defDir || 'desc' };
    function apply() {
      var rows = getRows().slice();
      var k = state.key;
      rows.sort(function (a, b) {
        var av = a[k], bv = b[k];
        if (typeof av === 'string' && isNaN(+av)) {
          return state.dir === 'asc' ? String(av).localeCompare(bv) : String(bv).localeCompare(av);
        }
        av = +av || 0; bv = +bv || 0;
        return state.dir === 'asc' ? av - bv : bv - av;
      });
      tableEl.querySelector('tbody').innerHTML = render(rows);
      tableEl.querySelectorAll('th.sortable').forEach(function (th) {
        var key = th.getAttribute('data-key');
        th.classList.toggle('active', key === state.key);
        var ind = th.querySelector('.sort-ind');
        if (ind) ind.textContent = key === state.key ? (state.dir === 'asc' ? '▲' : '▼') : '↕';
      });
    }
    tableEl.querySelectorAll('th.sortable').forEach(function (th) {
      th.addEventListener('click', function () {
        var key = th.getAttribute('data-key');
        if (state.key === key) state.dir = state.dir === 'asc' ? 'desc' : 'asc';
        else { state.key = key; state.dir = 'desc'; }
        apply();
      });
    });
    apply();
    return { apply: apply };
  }

  // ── ECharts 공통 베이스 ─────────────────────────
  function chartBase() { return { backgroundColor: 'transparent' }; }
  function initChart(id, option) {
    var el = document.getElementById(id);
    if (!el || !global.echarts) return null;
    var ch = global.echarts.init(el);
    ch.setOption(option);
    return ch;
  }

  global.RMS = {
    fmtNum: fmtNum, fmtMoney: fmtMoney, fmtPct: fmtPct, fmtChart: fmtChart,
    riskStyle: riskStyle, colorByProb: colorByProb, decisionKo: decisionKo,
    scnName: scnName, gradeKey: gradeKey, maskName: maskName,
    renderShell: renderShell, showModal: showModal, closeModal: closeModal, showKpiDetail: showKpiDetail,
    periodBar: periodBar, bindPeriodBar: bindPeriodBar, makeSortable: makeSortable,
    chartBase: chartBase, initChart: initChart,
  };
})(window);
