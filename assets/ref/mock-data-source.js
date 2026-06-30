/* ============================================================
   RMS 행동위험분석 — 목업 공용 샘플 데이터
   DB(risk_proto_*) 스키마/API 응답 형태를 그대로 재현.
   모든 값은 결정적(고정) — 새로고침해도 동일.
   ============================================================ */

(function (global) {
  'use strict';

  // ── 회사 (risk_proto_corp) ──────────────────────
  var CORPS = [
    { corp_cd: 'C01', corp_nm: '아이티센그룹' },
    { corp_cd: 'C02', corp_nm: '콤텍시스템' },
    { corp_cd: 'C03', corp_nm: '시스원' },
    { corp_cd: 'C04', corp_nm: '굿모닝아이텍' },
    { corp_cd: 'C05', corp_nm: '쌍용정보건설' },
    { corp_cd: 'C06', corp_nm: '아이티센엔텍' },
    { corp_cd: 'C07', corp_nm: '텔레필드' },
    { corp_cd: 'C08', corp_nm: '한국정보공학' },
  ];

  // ── 부서 (risk_proto_dept) ──────────────────────
  var DEPTS = [
    { dept_cd: 'D01', dept_nm: '영업1팀', corp_nm: '아이티센그룹' },
    { dept_cd: 'D02', dept_nm: '구매팀', corp_nm: '콤텍시스템' },
    { dept_cd: 'D03', dept_nm: '재무회계팀', corp_nm: '시스원' },
    { dept_cd: 'D04', dept_nm: '인프라운영팀', corp_nm: '굿모닝아이텍' },
    { dept_cd: 'D05', dept_nm: '전략기획팀', corp_nm: '쌍용정보건설' },
    { dept_cd: 'D06', dept_nm: 'SI사업팀', corp_nm: '아이티센그룹' },
    { dept_cd: 'D07', dept_nm: '경영지원팀', corp_nm: '아이티센엔텍' },
    { dept_cd: 'D08', dept_nm: '솔루션개발팀', corp_nm: '콤텍시스템' },
    { dept_cd: 'D09', dept_nm: '영업2팀', corp_nm: '텔레필드' },
    { dept_cd: 'D10', dept_nm: '클라우드사업팀', corp_nm: '시스원' },
    { dept_cd: 'D11', dept_nm: '보안기술팀', corp_nm: '한국정보공학' },
    { dept_cd: 'D12', dept_nm: '품질관리팀', corp_nm: '굿모닝아이텍' },
    { dept_cd: 'D13', dept_nm: '해외사업팀', corp_nm: '쌍용정보건설' },
    { dept_cd: 'D14', dept_nm: '연구개발팀', corp_nm: '아이티센엔텍' },
    { dept_cd: 'D15', dept_nm: '구매관리팀', corp_nm: '한국정보공학' },
  ];

  var NAMES = ['김도현', '이서연', '박지훈', '최민서', '정우진', '강하은', '조성민', '윤채원',
    '임준혁', '한소율', '오태경', '서지안', '신예준', '권나윤', '황시우', '안다은',
    '송재현', '류하준', '전수아', '고은우', '문지호', '배서현', '백건우', '남도윤',
    '심유나', '노현우', '하지원', '곽민준', '성예린', '구本'];

  // 결정적 PRNG (seed → 0~1)
  function rnd(seed) {
    var x = Math.sin(seed * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  }

  // ── KPI (stats.kpi) ─────────────────────────────
  var KPI = {
    cnt: 48273,
    total_amt: 92847300000,
    hold_cnt: 412,
    step_cnt: 3187,
    approve_cnt: 44674,
    avg_prob: 0.118,
    avg_phys: 86.4,
    avg_rule: 0.214,
    avg_llm: 0.241,
    avg_graph: 0.198,
    avg_quantum: 0.176,
    combo_cnt: 268,
  };

  // ── 위험등급 분포 (stats.grade) ─────────────────
  var GRADE = [
    { grade: '매우심각', cnt: 142 },
    { grade: '심각', cnt: 631 },
    { grade: '주의', cnt: 2864 },
    { grade: '경고', cnt: 7218 },
    { grade: '정상', cnt: 37418 },
  ];

  // ── 결정 분포 (stats.decision) ──────────────────
  var DECISION = [
    { decision: 'HOLD', cnt: 412 },
    { decision: 'STEP-UP', cnt: 3187 },
    { decision: 'APPROVE', cnt: 44674 },
  ];

  // ── 시나리오 (stats.scenarios) ──────────────────
  var SCENARIOS = { S1: 1247, S2: 384, S3: 2156, S4: 893, S5: 671, S6: 1438 };

  // ── 일별 추이 (stats.daily) — 90일 ──────────────
  var DAILY = (function () {
    var arr = [];
    var base = new Date(2026, 2, 7); // 2026-03-07 부터
    for (var i = 0; i < 90; i++) {
      var d = new Date(base.getTime() + i * 86400000);
      var ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      var dow = d.getDay(); // 0=일
      var weekendDamp = (dow === 0 || dow === 6) ? 0.45 : 1;
      var cnt = Math.round((420 + rnd(i + 1) * 380) * weekendDamp);
      var avg_p = +(0.09 + rnd(i + 7) * 0.09 + Math.sin(i * 0.18) * 0.025).toFixed(4);
      if (avg_p < 0.04) avg_p = 0.04;
      arr.push({ d: ds, cnt: cnt, avg_p: avg_p });
    }
    return arr;
  })();

  // ── 회사별 위험 (stats.corpRisk) — avg_p DESC ───
  var CORP_RISK = (function () {
    var rows = CORPS.map(function (c, i) {
      var cnt = Math.round(3200 + rnd(i + 2) * 5400);
      var avg_p = +(0.085 + rnd(i + 11) * 0.34).toFixed(4);
      var hold_cnt = Math.round(cnt * avg_p * 0.012);
      var step_cnt = Math.round(cnt * avg_p * 0.09);
      return {
        corp_cd: c.corp_cd, corp_nm: c.corp_nm, cnt: cnt, avg_p: avg_p,
        hold_cnt: hold_cnt, step_cnt: step_cnt,
        total_amt: Math.round(cnt * (1.6e6 + rnd(i + 5) * 1.2e6)),
        avg_phys: +(78 + rnd(i + 3) * 16).toFixed(1),
      };
    });
    rows.sort(function (a, b) { return b.avg_p - a.avg_p; });
    return rows;
  })();

  // ── 부서별 위험 (stats.deptRisk) — avg_p DESC ───
  var DEPT_RISK = (function () {
    var rows = DEPTS.map(function (d, i) {
      var cnt = Math.round(680 + rnd(i + 4) * 2400);
      var avg_p = +(0.08 + rnd(i + 13) * 0.42).toFixed(4);
      var hold_cnt = Math.round(cnt * avg_p * 0.02);
      var step_cnt = Math.round(cnt * avg_p * 0.11);
      return {
        dept_cd: d.dept_cd, dept_nm: d.dept_nm, corp_nm: d.corp_nm,
        cnt: cnt, avg_p: avg_p, hold_cnt: hold_cnt, step_cnt: step_cnt,
      };
    });
    rows.sort(function (a, b) { return b.avg_p - a.avg_p; });
    return rows;
  })();

  // ── 위험 인물 Top (stats.topEmps) — avg_p DESC ──
  var TOP_EMPS = (function () {
    var rows = [];
    for (var i = 0; i < 30; i++) {
      var c = CORPS[i % CORPS.length];
      var d = DEPTS[i % DEPTS.length];
      var cnt = Math.round(3 + rnd(i + 6) * 47);
      var avg_p = +(0.12 + rnd(i + 17) * 0.46).toFixed(4);
      rows.push({
        emp_no: 'E' + String(10271 + i * 37).padStart(5, '0'),
        emp_nm: NAMES[i % NAMES.length],
        corp_nm: c.corp_nm, dept_nm: d.dept_nm,
        cnt: cnt, avg_p: avg_p,
        total_amt: Math.round(cnt * (1.2e6 + rnd(i + 9) * 2.4e6)),
        hold_cnt: Math.round(cnt * avg_p * 0.08),
        step_cnt: Math.round(cnt * avg_p * 0.3),
      });
    }
    rows.sort(function (a, b) { return b.avg_p - a.avg_p; });
    return rows;
  })();

  // ── 전월 대비 (stats.trend) ─────────────────────
  var TREND = {
    cnt: 6.4, loss: -12.8, saved: 18.2,
    thisYm: '2026-05', prevYm: '2026-04',
    this: { cnt: 16842, total_amt: 31204000000, hold_cnt: 148, step_cnt: 1124, approve_cnt: 15570, avg_prob: 0.114, loss_cnt: 1272 },
    prev: { cnt: 15826, total_amt: 29871000000, hold_cnt: 125, step_cnt: 1334, approve_cnt: 14367, avg_prob: 0.121, loss_cnt: 1459 },
  };

  // ── 행동 신호 byType (behavior-signals.byType) ──
  var SIGNAL_BY_TYPE = [
    { signal_type: 'person', cnt: 18472, total_val: 646728, avg_w: 0.342 },
    { signal_type: 'work', cnt: 9261, total_val: 86891, avg_w: 0.518 },
    { signal_type: 'system', cnt: 14038, total_val: 263617, avg_w: 0.287 },
    { signal_type: 'physical', cnt: 6814, total_val: 48273, avg_w: 0.461 },
  ];

  // ── 행동 신호 일별 (behavior-signals.byDate) 14일 ─
  var SIGNAL_BY_DATE = (function () {
    var arr = [];
    var types = ['person', 'work', 'system', 'physical'];
    var bases = { person: 1300, work: 620, system: 880, physical: 340 };
    var base = new Date(2026, 4, 18); // 최근 14일
    for (var i = 0; i < 14; i++) {
      var d = new Date(base.getTime() + i * 86400000);
      var ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      var dow = d.getDay();
      var damp = (dow === 0 || dow === 6) ? 0.4 : 1;
      types.forEach(function (t, ti) {
        var v = Math.round(bases[t] * damp * (0.8 + rnd(i * 4 + ti + 1) * 0.45));
        arr.push({ signal_date: ds, signal_type: t, sum_val: v });
      });
    }
    return arr;
  })();

  // ── 시간대 (behavior-signals.byHour) 24h ────────
  var SIGNAL_BY_HOUR = (function () {
    var arr = [];
    for (var h = 0; h < 24; h++) {
      var weight = 0.3;
      if (h >= 9 && h <= 18) weight = 4.0;
      else if (h >= 19 && h <= 22) weight = 1.6;
      else if (h <= 5) weight = 0.5;
      var cnt = Math.round((KPI.cnt / 24) * weight * (0.8 + rnd(h + 1) * 0.4) / 7);
      var avg_p = +(0.08 + (h >= 23 || h <= 4 ? 0.22 : 0.04) + rnd(h + 31) * 0.08).toFixed(4);
      arr.push({ h: h, cnt: cnt, avg_p: avg_p });
    }
    return arr;
  })();

  // ── 요일 (behavior-signals.byDow) MySQL 1=일~7=토 ─
  var SIGNAL_BY_DOW = (function () {
    // 평일 높음, 주말 낮음
    var map = { 1: 0.42, 2: 1.0, 3: 0.98, 4: 1.02, 5: 0.95, 6: 0.88, 7: 0.5 }; // 1=일..7=토
    var arr = [];
    for (var dw = 1; dw <= 7; dw++) {
      arr.push({ dow: dw, cnt: Math.round((KPI.cnt / 7) * map[dw] * (0.9 + rnd(dw) * 0.2)), avg_p: +(0.1 + rnd(dw + 40) * 0.06).toFixed(4) });
    }
    return arr;
  })();

  // ── 의심 인물 (behavior-signals.suspectEmps) ────
  var SUSPECT_EMPS = TOP_EMPS.filter(function (e) { return e.avg_p >= 0.12 && e.cnt >= 2; });

  // ── 현실 행동 검증 항목 (physical-items) ────────
  var PHYSICAL_ITEMS = [
    { item: '위치 일치', icon: '📍', avg_match: 88.5, cnt: 6814, conflict: 142 },
    { item: '시간차 정합', icon: '⏰', avg_match: 91.2, cnt: 6814, conflict: 98 },
    { item: '동행자 매치', icon: '👥', avg_match: 76.4, cnt: 5208, conflict: 318 },
    { item: '장비·인증', icon: '💻', avg_match: 85.9, cnt: 6531, conflict: 187 },
    { item: '다중 인증', icon: '🔐', avg_match: 92.8, cnt: 6814, conflict: 64 },
    { item: '출입 기록', icon: '🚪', avg_match: 87.3, cnt: 6402, conflict: 156 },
  ];

  // ── 5계층 파이프라인 단계 (pipeline) ────────────
  var PIPELINE_STAGES = [
    { stage: 1, key: 'rule', nm: '규칙 엔진', icon: '📐', color: '#8bc7ff', avg: 0.214, pass: 48273, hold: 891, desc: '룰 기반 1차 스크리닝 (한도·시간·업종)' },
    { stage: 2, key: 'llm', nm: 'LLM 분석', icon: '🧠', color: '#c79bff', avg: 0.241, pass: 47382, hold: 1042, desc: '거래 맥락 의미 분석 (자연어 추론)' },
    { stage: 3, key: 'graph', nm: '그래프 관계', icon: '🕸', color: '#7df0c8', avg: 0.198, pass: 46340, hold: 738, desc: '결탁·공모·우회 관계망 탐지' },
    { stage: 4, key: 'quantum', nm: '확률 가중', icon: '⚛', color: '#ffb877', avg: 0.176, pass: 45602, hold: 524, desc: '다중 위험 요인 확률 결합' },
    { stage: 5, key: 'physical', nm: '현실 행동 검증', icon: '📍', color: '#7ce5ff', avg: 0.864, pass: 45078, hold: 412, desc: '위치·시간·동행자 현실 정합성' },
  ];

  // ── 가맹점 (모니터링·감사용 거래 샘플) ──────────
  var MERCHANTS = ['(주)강남유흥', '한국전자랜드', '신라면세점', '롯데호텔서울', '교보문고',
    '하나투어', '쿠팡', '배달의민족', '삼성카드결제', '현대오일뱅크', '제주신화월드',
    '코엑스인터컨티넨탈', '뉴욕맨하탄카지노', '마카오베네시안', '강원랜드', '파라다이스시티'];

  // ── 거래 샘플 (transactions) ────────────────────
  var TRANSACTIONS = (function () {
    var arr = [];
    for (var i = 0; i < 60; i++) {
      var c = CORPS[i % CORPS.length];
      var d = DEPTS[i % DEPTS.length];
      var amount = Math.round((50000 + rnd(i + 1) * 8000000) / 1000) * 1000;
      var risk = +(0.05 + rnd(i + 50) * 0.85).toFixed(4);
      var decision = risk >= 0.4 ? 'HOLD' : risk >= 0.25 ? 'STEP-UP' : 'APPROVE';
      var grade = risk >= 0.55 ? '매우심각' : risk >= 0.4 ? '심각' : risk >= 0.25 ? '주의' : risk >= 0.15 ? '경고' : '정상';
      var scnPool = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];
      var scns = [];
      if (risk >= 0.3) { scns.push(scnPool[Math.floor(rnd(i + 70) * 6)]); if (rnd(i + 80) > 0.6) scns.push(scnPool[Math.floor(rnd(i + 90) * 6)]); }
      var hh = Math.floor(rnd(i + 60) * 24);
      arr.push({
        txn_id: 'T' + String(2026050000 + i * 13).padStart(10, '0'),
        txn_date: DAILY[DAILY.length - 1 - (i % 30)].d,
        txn_time: String(hh).padStart(2, '0') + ':' + String(Math.floor(rnd(i + 61) * 60)).padStart(2, '0') + ':00',
        emp_no: 'E' + String(10271 + (i % 30) * 37).padStart(5, '0'),
        emp_nm: NAMES[i % NAMES.length],
        corp_cd: c.corp_cd, corp_nm: c.corp_nm, dept_cd: d.dept_cd, dept_nm: d.dept_nm,
        merchant_nm: MERCHANTS[i % MERCHANTS.length],
        amount: amount, risk_prob: risk, decision: decision, grade: grade,
        scenarios: Array.from(new Set(scns)).join(','),
        rule_score: +(rnd(i + 100) * 0.6).toFixed(3),
        llm_score: +(rnd(i + 110) * 0.6).toFixed(3),
        graph_score: +(rnd(i + 120) * 0.6).toFixed(3),
        quantum_score: +(rnd(i + 130) * 0.6).toFixed(3),
        phys_match: +(0.55 + rnd(i + 140) * 0.43).toFixed(3),
      });
    }
    arr.sort(function (a, b) { return b.risk_prob - a.risk_prob; });
    return arr;
  })();

  // ── 예측 분석 (predict) ─────────────────────────
  var PREDICT = {
    model_acc: 87.4,
    next30_high: 14,
    watch_persons: TOP_EMPS.slice(0, 12).map(function (e, i) {
      return {
        emp_no: e.emp_no, emp_nm: e.emp_nm, corp_nm: e.corp_nm, dept_nm: e.dept_nm,
        cur_risk: e.avg_p,
        pred_risk: +Math.min(0.95, e.avg_p * (1.05 + rnd(i + 200) * 0.45)).toFixed(4),
        trend30: Array.from({ length: 30 }, function (_, di) {
          return +(e.avg_p * (0.85 + di * 0.012 + Math.sin(di * 0.3) * 0.04 + rnd(i * 30 + di) * 0.05)).toFixed(4);
        }),
        action: i % 3 === 0 ? '인사 면담 권장' : i % 3 === 1 ? '추가 교육 배정' : '상시 모니터링',
      };
    }),
  };

  // ── 감사 큐 (audit) ─────────────────────────────
  var AUDIT_QUEUES = {
    hold: TRANSACTIONS.filter(function (t) { return t.decision === 'HOLD'; }).slice(0, 12),
    justify: TRANSACTIONS.filter(function (t) { return t.decision === 'STEP-UP'; }).slice(0, 14),
    audit: TRANSACTIONS.filter(function (t) { return t.risk_prob >= 0.45; }).slice(0, 8),
    approve: TRANSACTIONS.filter(function (t) { return t.decision === 'APPROVE' && t.risk_prob >= 0.15; }).slice(0, 10),
  };

  // ── 마스터 (master) ─────────────────────────────
  var MASTERS = {
    scenario: [
      { cd: 'S1', nm: '유해업종 거래', desc: '유흥·도박·향락 업종 카드 사용', threshold: '1회', weight: 0.35, active: true },
      { cd: 'S2', nm: '유가증권 의심', desc: '증권·코인 환금성 거래', threshold: '300만원', weight: 0.3, active: true },
      { cd: 'S3', nm: '심야 거래', desc: '23시~05시 거래', threshold: '50만원', weight: 0.25, active: true },
      { cd: 'S4', nm: '휴일 거래', desc: '공휴일·주말 비정상 거래', threshold: '100만원', weight: 0.2, active: true },
      { cd: 'S5', nm: '관할 이탈', desc: '근무지 외 지역 거래', threshold: '200km', weight: 0.28, active: true },
      { cd: 'S6', nm: '반복 패턴', desc: '동일 가맹점 단기 반복', threshold: '5회/일', weight: 0.22, active: false },
    ],
    grade_threshold: [
      { grade: '매우심각', min: 0.55, color: '#ff4757' },
      { grade: '심각', min: 0.40, color: '#ff8a95' },
      { grade: '주의', min: 0.25, color: '#ffd56f' },
      { grade: '경고', min: 0.15, color: '#7ec8e3' },
      { grade: '정상', min: 0.00, color: '#7ef0be' },
    ],
    layer_weight: [
      { layer: '규칙 엔진', weight: 0.20 },
      { layer: 'LLM 분석', weight: 0.25 },
      { layer: '그래프 관계', weight: 0.20 },
      { layer: '확률 가중', weight: 0.15 },
      { layer: '현실 행동 검증', weight: 0.20 },
    ],
  };

  // ── SaaS 관리자 (admin) ─────────────────────────
  var ADMIN = {
    tenants: CORPS.map(function (c, i) {
      return { corp_cd: c.corp_cd, corp_nm: c.corp_nm, plan: i < 2 ? 'Enterprise' : i < 5 ? 'Business' : 'Standard', users: Math.round(40 + rnd(i + 1) * 260), status: i === 6 ? '점검중' : '정상' };
    }),
    roles: ['시스템관리자', '감사책임자', '감사담당', '부서장', '준법감시', '리스크분석가', '일반조회'],
    menus: ['종합 대시보드', '행동 신호 통합', '현실 행동 검증', 'Knowledge Graph', '감사 추적', '기준 등록', '보고서'],
    sys_health: [
      { sys: 'DB (MySQL)', status: '정상', latency: '8ms', uptime: '99.98%' },
      { sys: 'AI 파이프라인', status: '정상', latency: '142ms', uptime: '99.91%' },
      { sys: '실시간 수집기', status: '정상', latency: '24ms', uptime: '100%' },
      { sys: '알림 게이트웨이', status: '점검중', latency: '—', uptime: '98.2%' },
    ],
  };

  // ── 탭 정의 (layouts/risk.vue 의 behavior 탭) ───
  var TABS = [
    { path: 'overview.html', label: '개요' },
    { path: 'dashboard.html', label: '대시보드 요약' },
    { path: 'summary.html', num: '1', label: '종합 대시보드' },
    { path: 'pipeline.html', num: '2', label: '5계층 + Physical 파이프라인' },
    { path: 'behavior.html', num: '3', label: '행동 신호 통합' },
    { path: 'physical.html', num: '4', label: '현실 행동 검증' },
    { path: 'knowledge.html', num: '5', label: 'Knowledge Graph' },
    { path: 'predict.html', num: '6', label: '🔮 예측 분석' },
    { path: 'monitor.html', num: '7', label: '상시 모니터링' },
    { path: 'audit.html', num: '9', label: '감사 추적·소명' },
    { path: 'master.html', num: '10', label: '기준 등록 (마스터)' },
    { path: 'report.html', num: '11', label: '보고서' },
    { path: 'admin.html', num: '12', label: 'SaaS 관리자' },
  ];

  // 개요 메뉴 카드 (IntroOverview menus)
  var OVERVIEW_MENUS = [
    { path: 'dashboard.html', icon: '📊', color: 'c-cyan', title: '대시보드 요약', desc: '회사·부서·사람·시나리오별 행동 위험을 한 번에 비교.' },
    { path: 'summary.html', icon: '🛰️', color: 'c-state', title: '종합 대시보드', desc: '4D 행동 신호·5계층·시간×요일·인물 Top 통합 운영 뷰.' },
    { path: 'pipeline.html', icon: '🔀', color: 'c-llm', title: '5계층 + 현실 행동 파이프라인', desc: '거래 1건이 5단계+현실 행동 검증을 통과하는 흐름.' },
    { path: 'behavior.html', icon: '🔗', color: 'c-rule', title: '행동 신호 통합', desc: '사람·업무·시스템·현실 4D 신호 강도 추이와 의심 인물.' },
    { path: 'physical.html', icon: '📍', color: 'c-graph', title: '현실 행동 검증', desc: '위치·시간차·동행자·장비·인증 현실 맥락 검증.' },
    { path: 'knowledge.html', icon: '🧠', color: 'c-state', title: 'Knowledge Graph', desc: '사람·부서·가맹점·시나리오 관계망. 결탁·공모 패턴.' },
    { path: 'predict.html', icon: '🔮', color: 'c-state', title: '예측 분석', desc: '행동 패턴 학습 → 다음 30일 위험 인물 사전 식별.' },
    { path: 'monitor.html', icon: '📡', color: 'c-warn', title: '상시 모니터링', desc: '행동 신호 + 거래 결합 실시간 모니터링.' },
    { path: 'audit.html', icon: '🔍', color: 'c-red', title: '감사 추적·소명', desc: '고위험 패턴 감사 추적·소명·증빙 + 워크플로 큐.' },
    { path: 'master.html', icon: '📚', color: 'c-graph', title: '기준 등록 (마스터)', desc: '시나리오·임계치·5계층 가중치 기준 관리.' },
    { path: 'report.html', icon: '📋', color: 'c-quantum', title: '보고서', desc: 'R1 위험 / R2 시나리오 / R3 법인·부서 / R4 사용자.' },
    { path: 'admin.html', icon: '⚙️', color: 'c-purple', title: 'SaaS 관리자', desc: '업체·시스템·권한 매트릭스·표준 시나리오 라이브러리.' },
  ];

  global.RMS_DATA = {
    CORPS: CORPS, DEPTS: DEPTS, NAMES: NAMES,
    KPI: KPI, GRADE: GRADE, DECISION: DECISION, SCENARIOS: SCENARIOS,
    DAILY: DAILY, CORP_RISK: CORP_RISK, DEPT_RISK: DEPT_RISK, TOP_EMPS: TOP_EMPS, TREND: TREND,
    SIGNAL_BY_TYPE: SIGNAL_BY_TYPE, SIGNAL_BY_DATE: SIGNAL_BY_DATE,
    SIGNAL_BY_HOUR: SIGNAL_BY_HOUR, SIGNAL_BY_DOW: SIGNAL_BY_DOW, SUSPECT_EMPS: SUSPECT_EMPS,
    PHYSICAL_ITEMS: PHYSICAL_ITEMS, PIPELINE_STAGES: PIPELINE_STAGES,
    MERCHANTS: MERCHANTS, TRANSACTIONS: TRANSACTIONS, PREDICT: PREDICT,
    AUDIT_QUEUES: AUDIT_QUEUES, MASTERS: MASTERS, ADMIN: ADMIN,
    TABS: TABS, OVERVIEW_MENUS: OVERVIEW_MENUS,
    rnd: rnd,
  };
})(window);
