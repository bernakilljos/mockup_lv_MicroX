"""enrichRow 일괄 패치 — LV 컨텍스트별로 다른 룰·임계치·결재선·증빙·AI 추천 mock 적용.
사용자 신고: "R-AMT-007 / R-VEN-003 이게 너무 많이 등장 — 데이터 맞는지 검토".
"""
import pathlib

OLD = '''  function enrichRow(headers, cells, firstText){
    var pairs = [];
    cells.forEach(function(c, i){
      pairs.push([headers[i] || ('항목 '+(i+1)), c.textContent.trim()]);
    });
    if (pairs.length < 6) {
      pairs.push(['적중 룰', 'R-AMT-007 (야간 대량 결제) · R-VEN-003 (미등록 거래처)']);
      pairs.push(['임계치 비교', '평년 대비 +312% — 24h 거래량 폭증']);
      pairs.push(['거래처', '○○철강 (외주 가공) — 사업자번호 부분 매치']);
      pairs.push(['금액', '452,000,000원']);
      pairs.push(['결재선', '김대리 (재무팀) → 박부장 (재무관리) → 서상무 (CFO)']);
      pairs.push(['과거 사례', '유사 패턴 3건 (2025-12~2026-03) 모두 부정 확정']);
      pairs.push(['증빙 상태', '세금계산서 첨부됨 (PDF 2.4MB)']);
      pairs.push(['AI 추천 조치', '결재 보류 — 거래처 사전 등록 후 재상신 요청']);
    }
    return pairs;
  }'''

NEW = '''  function enrichRow(headers, cells, firstText){
    var pairs = [];
    cells.forEach(function(c, i){
      pairs.push([headers[i] || ('항목 '+(i+1)), c.textContent.trim()]);
    });
    if (pairs.length < 6) {
      // LV 컨텍스트별 mock 데이터 (재무·Agent·물리·Twin·양자·자기개선·감사)
      var lvm = location.pathname.match(/lv(\\d)/i);
      var lv = lvm ? lvm[1] : '1';
      var ctx = ({
        '1': { rule:'R-AMT-007 (야간 대량 결제) · R-VEN-003 (미등록 거래처)', th:'평년 대비 +312% — 24h 거래량 폭증', tgt:'○○철강 (외주 가공) — 사업자번호 부분 매치', amt:'452,000,000원', chain:'김대리 (재무팀) → 박부장 (재무관리) → 서상무 (CFO)', hist:'유사 패턴 3건 (2025-12~2026-03) 모두 부정 확정', ev:'세금계산서 첨부됨 (PDF 2.4MB)', ai:'결재 보류 — 거래처 사전 등록 후 재상신 요청' },
        '2': { rule:'R-AGT-005 (Agent 권한 위반) · R-MCP-008 (도구 호출 이상)', th:'평균 호출량 대비 +185%', tgt:'문서검증 Bot — 권한 외 API 호출 시도', amt:'호출 12,400건 / 1시간', chain:'Agent 관리자 → AI Ops → 서상무 (CFO)', hist:'유사 패턴 2건 — Bot 권한 재설정 후 안정화', ev:'호출 로그 4,200건 + MCP 트레이스', ai:'Agent 권한 회수 + 재인증 요청' },
        '3': { rule:'R-PHY-003 (PPE 미착용) · R-VLA-007 (이상 동작 감지)', th:'TTC < 2초 임계 초과', tgt:'인천 물류센터 · 포장구역 B2', amt:'위험 점수 65 / 100', chain:'현장 안전관리자 → 안전팀장 → 서상무 (CFO)', hist:'동일 구역 3건 (1개월)', ev:'블랙박스 영상 RB-001 + VLA 분석 결과', ai:'작업자 추가 교육 + 구역 동선 재검토' },
        '4': { rule:'R-SIM-002 (시뮬레이션 임계 초과) · R-TWN-005 (Twin 편차)', th:'Source-Twin 편차 ±15% 초과', tgt:'Q3 거래량 30% 증가 시나리오', amt:'예상 손실 회피 12억원', chain:'리스크 분석가 → 박부장 → 서상무 (CFO)', hist:'직전 4 시나리오 모두 정상 수렴', ev:'몬테카를로 5,000회 시뮬 결과', ai:'시나리오 채택 — 한도 정책 변경 권장' },
        '5': { rule:'R-QBO-001 (최적화 신뢰도 저하) · R-OPT-009 (제약 위반)', th:'신뢰도 < 75% 임계', tgt:'QUBO 솔버 · 변수 1,840개', amt:'실행 시간 42분 · 절감 18%', chain:'데이터팀 → 박부장 → 서상무 (CFO)', hist:'직전 5회 평균 신뢰도 78%', ev:'솔버 로그 + 변수 활성화 매트릭스', ai:'제약 완화 후 재실행 권장' },
        '6': { rule:'R-PAT-004 (신규 패턴 발견) · R-INT-006 (해석 가능성 검증)', th:'신뢰도 ≥ 80% & 신규성 ≥ 70%', tgt:'거래 패턴 분석 47,000건', amt:'신규 패턴 3건 발견', chain:'AI 연구원 → 박부장 → 서상무 (CFO)', hist:'직전 분기 12 패턴 적용 — 정확도 +18%', ev:'5단계 추론 경로 + 신경망 회로 시각화', ai:'우리 부서 적용 검토 + 다음 학습 큐 등록' },
        '7': { rule:'R-AUD-002 (감사 항목 누락) · R-EVD-007 (증빙 무결성)', th:'증빙 해시 체인 불일치 0건 유지', tgt:'2026 Q2 감사 — 48개 항목', amt:'증빙 파일 148개 (PDF 84 · 영상 64)', chain:'감사관 → 박부장 → 서상무 (CFO)', hist:'직전 12 감사 모두 무결성 100%', ev:'해시 체인 (수집→검증→서명→암호화→보관→폐기)', ai:'감사 보고서 발행 + 외부 감사인 공유' }
      })[lv] || { rule:'R-GEN-001 (일반 패턴)', th:'-', tgt:'-', amt:'-', chain:'담당자 → 박부장 → 서상무 (CFO)', hist:'-', ev:'-', ai:'-' };
      pairs.push(['적중 룰',      ctx.rule]);
      pairs.push(['임계치 비교',  ctx.th]);
      pairs.push(['대상/거래처',  ctx.tgt]);
      pairs.push(['금액/규모',    ctx.amt]);
      pairs.push(['결재선',       ctx.chain]);
      pairs.push(['과거 사례',    ctx.hist]);
      pairs.push(['증빙 상태',    ctx.ev]);
      pairs.push(['AI 추천 조치', ctx.ai]);
    }
    return pairs;
  }'''

root = pathlib.Path(__file__).resolve().parent.parent
patched, skipped = 0, 0
for p in root.rglob('*.html'):
    if any(x in p.parts for x in ('_qa-v9', '_qa-final', '_design', 'docs')):
        continue
    s = p.read_text(encoding='utf-8')
    if OLD in s:
        p.write_text(s.replace(OLD, NEW), encoding='utf-8')
        patched += 1
        print(f'PATCH {p.relative_to(root)}')
    else:
        skipped += 1

print(f'--- patched={patched} skipped={skipped} ---')
