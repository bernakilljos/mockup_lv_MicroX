/* MicroRisk-X · 좌측 사이드바
 * 로그인 시 선택한 역할(c·a·itcen) 하나만 표시.
 * LV1~7 단일 리스트 — 각 LV 링크 = 그 역할의 페이지 (user/admin/itcen.html).
 * 역할 변경은 로그아웃 후 재로그인.
 */
(function () {
  'use strict';

  var LV_LIST = [
    { id: 'lv1', n: 1, name: '기업 리스크',         sub: '내부회계·자금·결재·법인카드', color: '#8bc7ff', icon: '🏦' },
    { id: 'lv2', n: 2, name: 'AI Agent·RPA',       sub: 'Agent·MCP·RPA Bot 관제',     color: '#c79bff', icon: '🤖' },
    { id: 'lv3', n: 3, name: '물리 AI',             sub: '현장·로봇·VLA·블랙박스',     color: '#7df0c8', icon: '🎥' },
    { id: 'lv4', n: 4, name: '디지털 트윈',         sub: 'Risk Twin·What-if 시뮬',     color: '#ffb877', icon: '🪞' },
    { id: 'lv5', n: 5, name: '양자영감 리스크 최적화',     sub: 'MicroQuantum · QUBO 우선순위 엔진', color: '#ff8aa3', icon: '⚛' },
    { id: 'lv6', n: 6, name: '자기개선',             sub: '패턴 발견·AI 판단 해석',     color: '#7ce5ff', icon: '🧠' },
    { id: 'lv7', n: 7, name: 'AI 내부감사',         sub: '감사 계획·증빙·Audit Twin',  color: '#dbeaff', icon: '📋' }
  ];

  // 역할 → 페이지 파일명 매핑
  var ROLE_FILE = { c: 'user.html', a: 'admin.html', itcen: 'itcen.html' };
  var ROLE_LABEL = { c: '👤 현대중공업 사용자', a: '🛡 현대중공업 관리자', itcen: '🏢 아이티센코어' };
  var ROLE_COLOR = { c: '#7ce5ff', a: '#ff8a95', itcen: '#ffb877' };
  var ROLE_DESC = { c: '현대중공업 사용자', a: '현대중공업 관리자', itcen: 'SaaS 운영자' };

  function getStoredRole() {
    try {
      var r = localStorage.getItem('mrx_role');
      if (r === 'c' || r === 'a' || r === 'itcen') return r;
    } catch (e) {}
    return null;
  }

  function detectContext() {
    var path = location.pathname.replace(/\\/g, '/');

    // login 페이지는 사이드바 없음
    if (/login\.html/.test(path)) return { page: 'login', lv: null, role: null };

    // 1) localStorage 우선
    var role = getStoredRole();

    // 2) 페이지 파일명에서 역할 추출 (보조)
    if (!role) {
      if (/\/user\.html/.test(path)) role = 'c';
      else if (/\/admin\.html/.test(path)) role = 'a';
      else if (/\/itcen\.html/.test(path)) role = 'itcen';
      else if (/index-c\.html/.test(path)) role = 'c';
      else if (/index-a\.html/.test(path)) role = 'a';
      else if (/index-itcen\.html/.test(path)) role = 'itcen';
    }

    // 3) URL query param 보조
    if (!role) {
      var params = new URLSearchParams(location.search);
      var qr = params.get('role');
      if (qr === 'c' || qr === 'a' || qr === 'itcen') role = qr;
    }

    // 4) 로그인 안 됨 → login 으로 (단, index hub 는 통과 허용)
    if (!role) {
      if (/\/index\.html$/.test(path) || path.endsWith('/')) {
        return { page: 'index-hub', lv: null, role: null };
      }
      // role 없이 LV 페이지 접근 → login 으로
      location.replace((path.indexOf('/lv') >= 0 ? '../' : '') + 'login.html');
      return { page: 'login', lv: null, role: null };
    }

    // 현재 LV 식별
    var m = path.match(/\/(lv[1-7])\//);
    var lv = m ? m[1] : null;

    return {
      page: lv ? 'lv' : (/index/.test(path) ? 'index' : 'other'),
      lv: lv,
      role: role
    };
  }

  // 페이지 role 과 저장된 role 불일치 시 자기 role 페이지로 redirect (오타 URL 방어)
  function guardRoleAccess(ctx) {
    if (!ctx.role || !ctx.lv) return;
    var path = location.pathname.replace(/\\/g, '/');
    var expected = ROLE_FILE[ctx.role]; // 'user.html' / 'admin.html' / 'itcen.html'
    var actual = path.split('/').pop();
    if (actual === 'index.html') return; // LV hub 는 통과
    if (actual && expected && actual !== expected) {
      var redirect = path.replace(/[^/]+$/, expected);
      console.warn('[MRX] 권한 불일치: 저장 역할=' + ctx.role + ', 페이지=' + actual + ' → ' + expected);
      location.replace(redirect);
    }
  }

  function lvLink(lv, ctx, isLv) {
    var roleFile = ROLE_FILE[ctx.role] || 'user.html';
    var prefix = isLv ? '../' : '';
    return prefix + lv.id + '/' + roleFile;
  }

  function indexLink(ctx, isLv) {
    var prefix = isLv ? '../' : '';
    return prefix + 'index-' + ctx.role + '.html';
  }

  function buildSidebar(ctx) {
    var isLv = !!ctx.lv;

    // LV 7 단일 리스트
    var lvHtml = LV_LIST.map(function (lv) {
      var active = (lv.id === ctx.lv);
      var href = lvLink(lv, ctx, isLv);
      var bgActive = 'linear-gradient(90deg,' + lv.color + '22,transparent)';
      return '<a href="' + href + '" class="mrx-lv-tab' + (active ? ' active' : '') +
        '" data-lv="' + lv.id + '" title="' + lv.name + ' — ' + lv.sub + '" style="' +
        'display:flex;align-items:center;gap:9px;padding:9px 11px;border-radius:6px;' +
        'font-size:13px;color:' + (active ? '#fff' : '#dbeaff') + ';text-decoration:none;' +
        (active ? 'background:' + bgActive + ';border-left:3px solid ' + lv.color + ';padding-left:8px;font-weight:700;' : '') +
        'transition:.15s;margin-bottom:2px"' +
        ' onmouseover="this.style.background=\'rgba(124,229,255,.10)\'"' +
        ' onmouseout="this.style.background=\'' + (active ? bgActive : 'transparent') + '\'">' +
        '<span style="width:9px;height:9px;border-radius:50%;background:' + lv.color + ';flex-shrink:0;box-shadow:0 0 6px ' + lv.color + '88"></span>' +
        '<span style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b style="font-family:Sora,Calibri;font-size:11px;color:' + lv.color + ';margin-right:5px">LV' + lv.n + '</b>' + lv.name + '</span>' +
        '</a>';
    }).join('');

    // 현재 역할 배지 (변경 불가 — 로그아웃해야)
    var roleBadge = '';
    if (ctx.role) {
      var color = ROLE_COLOR[ctx.role];
      roleBadge =
        '<div style="font-size:10px;font-weight:700;color:#9fb8db;letter-spacing:.7px;padding:14px 12px 6px;text-transform:uppercase">현재 역할</div>' +
        '<div style="display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:6px;font-size:13px;color:' + color + ';background:rgba(124,229,255,.06);border:1px solid ' + color + '40;font-weight:700;margin-bottom:2px">' +
        '<span>' + ROLE_LABEL[ctx.role] + '</span>' +
        '<span style="font-size:10.5px;color:#9fb8db;font-weight:500;margin-left:auto">' + ROLE_DESC[ctx.role] + '</span>' +
        '</div>' +
        '<div style="font-size:10px;color:#7a8db0;padding:4px 12px 0;line-height:1.5">역할 변경은 로그아웃 후 재로그인</div>';
    }

    var dashHref = ctx.role ? indexLink(ctx, isLv) : (isLv ? '../index.html' : 'index.html');
    var loginHref = isLv ? '../login.html' : 'login.html';

    return '<aside id="mrx-left-nav" style="' +
      'position:fixed;left:0;top:0;width:248px;height:100vh;' +
      'background:linear-gradient(180deg,rgba(6,16,28,.96),rgba(14,29,49,.92));' +
      'border-right:1px solid rgba(139,183,231,.18);' +
      'padding:18px 12px;overflow-y:auto;z-index:200;' +
      'font-family:\'Noto Sans KR\',Pretendard,Malgun Gothic,Sans-serif;color:#dbeaff;' +
      'box-shadow:4px 0 24px rgba(0,0,0,.3)">' +
      // 로고
      '<a href="' + dashHref + '" style="display:flex;align-items:center;gap:10px;padding:6px 12px 16px;border-bottom:1px solid rgba(139,183,231,.15);margin-bottom:14px;text-decoration:none;color:#fff">' +
        '<div style="width:34px;height:34px;border-radius:8px;background:linear-gradient(135deg,#2e629a,#5b21b6);display:grid;place-items:center;font-size:16px">🛡</div>' +
        '<div><div style="font-size:14.5px;font-weight:800;letter-spacing:.3px">MicroRisk-X</div>' +
        '<div style="font-size:10px;color:#9fb8db;margin-top:1px">통합 위험관리 콘솔</div></div>' +
      '</a>' +
      // 통합 대시보드
      '<a href="' + dashHref + '" style="display:flex;align-items:center;gap:9px;padding:9px 11px;border-radius:6px;font-size:13px;color:#dbeaff;text-decoration:none;margin-bottom:8px;background:rgba(124,229,255,.04)">🏠 <span>통합 대시보드</span></a>' +
      // LV 7
      '<div style="font-size:10px;font-weight:700;color:#9fb8db;letter-spacing:.7px;padding:6px 12px 8px;text-transform:uppercase">7 계층</div>' +
      lvHtml +
      // 현재 역할 배지
      roleBadge +
      // 바로가기
      '<div style="font-size:10px;font-weight:700;color:#9fb8db;letter-spacing:.7px;padding:14px 12px 6px;text-transform:uppercase">바로가기</div>' +
      '<a href="' + (isLv ? '../' : '') + 'esg.html" style="display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:6px;font-size:12.5px;color:#7df0c8;text-decoration:none;margin-bottom:2px;background:rgba(126,240,200,0.06);border-left:2px solid #7df0c8">🌍 <span>ESG · 컴플라이언스</span></a>' +
      '<a href="#" style="display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:6px;font-size:12.5px;color:#dbeaff;text-decoration:none;margin-bottom:2px">🔔 알람 센터</a>' +
      '<a href="#" style="display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:6px;font-size:12.5px;color:#dbeaff;text-decoration:none;margin-bottom:2px">📋 보고서</a>' +
      '<a href="#" style="display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:6px;font-size:12.5px;color:#dbeaff;text-decoration:none;margin-bottom:2px">🔍 검색 (/)</a>' +
      // 설정 + 로그아웃
      '<div style="font-size:10px;font-weight:700;color:#9fb8db;letter-spacing:.7px;padding:14px 12px 6px;text-transform:uppercase">설정</div>' +
      '<a href="#" style="display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:6px;font-size:12.5px;color:#dbeaff;text-decoration:none;margin-bottom:2px">⚙ 환경설정</a>' +
      '<a href="' + loginHref + '" id="mrx-logout-btn" style="display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:6px;font-size:12.5px;color:#ff8a95;text-decoration:none">→ 로그아웃</a>' +
      '</aside>';
  }

  function inject() {
    var ctx = detectContext();
    if (ctx.page === 'login') return;

    guardRoleAccess(ctx);

    if (document.getElementById('mrx-left-nav')) return;

    // 기존 사이드바·toggle 제거 (단일 진실)
    var hideSelectors = [
      'nav.risk-tabs', 'nav.lv-tabs', '.risk-tabs', '.lv-tabs',
      '.rms-sidebar', '.app-sidebar', '.left-sidebar', '.main-sidebar', '.dashboard-sidebar',
      '.nav-sidebar', '.lv-sidebar', '.role-sidebar',
      'aside.side', 'aside.lv1-side-nav', 'aside.lv2-side-nav', 'aside.lv3-side-nav', 'aside.lv4-side-nav',
      'aside.lv5-side-nav', 'aside.lv6-side-nav', 'aside.lv7-side-nav',
      '.lv1-side-nav', '.lv2-side-nav', '.lv3-side-nav', '.lv4-side-nav', '.lv5-side-nav',
      '.lv6-side-nav', '.lv7-side-nav', '.side-nav', '.sidebar',
      '.role-toggle', '.view-toggle', '.role-selector', '.left-nav', 'nav.left',
      'aside[class*="side"]', 'aside[class*="nav"]', 'aside[class*="menu"]',
      'aside.left', 'aside.left-pane', 'aside.lnb', '.lnb',
      'nav.side', 'nav.left', 'nav[class*="side"]', 'nav[class*="lv"]'
    ];
    document.querySelectorAll(hideSelectors.join(',')).forEach(function (el) {
      if (el.id === 'mrx-left-nav') return;
      el.style.display = 'none';
    });
    // 사이드바 248px + 콘텐츠 사이 24px 간격 → 본문/모달 좌측 카드 짤림 방지
    document.body.style.paddingLeft = '250px';
    document.body.style.marginLeft = '0';
    document.querySelectorAll('main.content, .lv-container, .risk-section, main').forEach(function (el) {
      el.style.marginLeft = '0';
      el.style.paddingLeft = '0';
    });

    document.body.insertAdjacentHTML('afterbegin', buildSidebar(ctx));

    var style = document.createElement('style');
    style.textContent =
      '#mrx-left-nav { display: block !important; visibility: visible !important; opacity: 1 !important; ' +
        'position: fixed !important; left: 0 !important; top: 0 !important; ' +
        'width: 248px !important; height: 100vh !important; z-index: 999999 !important; ' +
        'pointer-events: auto !important; }' +
      '#mrx-left-nav a, #mrx-left-nav .mrx-lv-tab { display: flex !important; visibility: visible !important; opacity: 1 !important; pointer-events: auto !important; }' +
      'html, body { margin: 0 !important; }' +
      'body { padding: 2px 2px 2px 250px !important; box-sizing: border-box; min-height: 100vh; }' +
      'main, main.content, .lv-container, .risk-section, .container, .page, .content, .main-content, .dashboard, .dashboard-view { ' +
        'margin: 0 !important; max-width: none !important; width: auto !important; ' +
      '}' +
      'a.risk-tab, a[class*="risk-tab"], a.lv-tab, a[class*="lv-tab"] { display: none !important; }' +
      '@media (max-width: 768px) { #mrx-left-nav { transform: translateX(-100%); transition: transform .25s; } body { padding: 1px !important; } }' +
      '#mrx-left-nav::-webkit-scrollbar { width: 6px; }' +
      '#mrx-left-nav::-webkit-scrollbar-thumb { background: rgba(139,183,231,.25); border-radius: 3px; }';
    document.head.appendChild(style);

    // 로그아웃 → localStorage clear
    var logoutBtn = document.getElementById('mrx-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        try {
          localStorage.removeItem('mrx_role');
          localStorage.removeItem('mrx_employee_id');
          localStorage.removeItem('mrx_login_time');
        } catch (e) {}
      });
    }

    // echarts resize
    [100, 400, 900, 1800].forEach(function (t) {
      setTimeout(function () { window.dispatchEvent(new Event('resize')); }, t);
    });
    setTimeout(function () {
      if (window.echarts && window.echarts.getInstanceByDom) {
        document.querySelectorAll('[id$="Chart"], [class*="chart"], .chart-container > div').forEach(function (el) {
          var inst = window.echarts.getInstanceByDom(el);
          if (inst) inst.resize();
        });
      }
    }, 600);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inject);
  } else {
    inject();
  }

  window.MRX_LEFT_NAV = { rebuild: inject };
})();
