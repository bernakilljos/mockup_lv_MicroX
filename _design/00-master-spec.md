# MicroRisk-X Mockup v2 — Master Specification
## 디자인 + 설계 (사용자/관리자 분리)

**문서 버전**: v2.0 (2026-06-09)
**대상**: 7 LV 16~17 페이지 · HTML/CSS/JS · 한글 100%
**핵심**: 동일한 데이터를 사용자와 관리자 두 페르소나로 명확히 분리 표현

---

## 1. 7 LV 정의 (PPT 원본 SLIDE 6 출처)

### Layer 1: Enterprise Risk (기업 리스크)
| 항목 | 값 |
|---|---|
| 한글명 | 기업 리스크 |
| 무엇 | 내부회계·자금·회계·감사·준법·RPA |
| 핵심 가치 | **법인카드·결재·ERP 거래의 부정·통제미비를 사전 탐지**하고 감사증빙을 자동 생성하는 통제 플랫폼 |
| 기술 | Process Mining · Temporal Graph · 위험가중치 |
| PPT 슬라이드 | SLIDE 6 (Layer 1) / SLIDE 9 (데모 시나리오) / SLIDE 12 (KPI) |
| 사용자뷰 의미 | 내가 처리할 알람·이상거래 확인 및 빠른 응답 |
| 관리자뷰 의미 | 전사 통제 현황·룰 매트릭스·감사 로그 관리 |

### Layer 2: Agent/Automation Risk (에이전트·자동화 리스크)
| 항목 | 값 |
|---|---|
| 한글명 | 에이전트·자동화 리스크 |
| 무엇 | AI Agent·MCP·RPA Bot·Copilot 관제 |
| 핵심 가치 | **비인간 사용자(AI·Bot)의 권한·행동을 실시간 추적**하고, 위험 행동을 자동 차단(Kill Switch)하는 에이전트 제어 평면 |
| 기술 | MCP 표준 · Tool-Use 통제 · Policy-as-Code · Guardrails |
| PPT 슬라이드 | SLIDE 6 (Layer 2) / SLIDE 10 (Agent Control Plane) / SLIDE 12 (KPI—Agent Tool Call) |
| 사용자뷰 의미 | 내 부서가 사용 중인 AI Agent의 건강 상태·오류 빠르게 파악 |
| 관리자뷰 의미 | 전사 Agent 정책·권한·Tool-call 흐름·제한사항 설정·감사 |

### Layer 3: Physical AI Risk (물리 AI·현장 리스크)
| 항목 | 값 |
|---|---|
| 한글명 | 물리 AI·현장 리스크 |
| 무엇 | 로봇·VLA·작업자·지게차·CCTV·센서 |
| 핵심 가치 | **현장의 작업자·로봇 행동을 영상·센서로 실시간 분석**하여 PPE 미착용·위험구역 진입·충돌 예측을 탐지하고, Robot Blackbox로 사고 직전 30초 자동 저장 |
| 기술 | Vision AI · Edge AI · Near Miss · TTC(충돌예측) · Robot Blackbox |
| PPT 슬라이드 | SLIDE 6 (Layer 3) / SLIDE 10 (Physical AI Safety RMS) / SLIDE 12 (KPI—PPE·위험구역·로봇) |
| 사용자뷰 의미 | 내 현장의 오늘 위험도·Near Miss·로봇 정지 한눈에 확인·대응 |
| 관리자뷰 의미 | 전체 Site Map·블랙박스 인덱스·VLA 채널 관리·위험 구역별 Heatmap |

### Layer 4: Risk Twin (리스크 트윈) — 프리미엄 엔진
| 항목 | 값 |
|---|---|
| 한글명 | 리스크 트윈 |
| 무엇 | 디지털 쌍둥이 기반 위험 시나리오 시뮬레이션 |
| 핵심 가치 | **업무·자금·현장을 가상 복제**하여 그 안에서 사고·부정·통제미비를 미리 돌려보고, What-if 의사결정을 지원 |
| 기술 | Digital Twin · Synthetic Data · SimPy 엔진 · 시뮬레이션 |
| PPT 슬라이드 | SLIDE 6 (차별화 엔진) / SLIDE 11 (Digital/Risk Twin) |
| 사용자뷰 의미 | 내 시나리오 결과 확인·다운로드·보고 |
| 관리자뷰 의미 | Twin 동기화·Premium 구독 관리·Lock-in 정책 설정 |

### Layer 5: Quantum Optimizer (양자 최적화) — 프리미엄 엔진
| 항목 | 값 |
|---|---|
| 한글명 | 양자 최적화 |
| 무엇 | NP-hard 자원·룰 최적화 문제 해결 (QUBO) |
| 핵심 가치 | **복합 위험 조합이 폭증할 때, 가장 위험한 조합·최우선 구역·자원 할당을 자동 계산**하는 최적화 엔진 |
| 기술 | QUBO · Quantum Annealing · 양자영감 어닐러 · 휴리스틱 시뮬레이터 |
| PPT 슬라이드 | SLIDE 6 (차별화 엔진) / SLIDE 11 (Quantum Risk Optimizer) |
| 사용자뷰 의미 | QUBO 최적화 결과 미리보기·내 작업 큐 확인 |
| 관리자뷰 의미 | 문제 변수 네트워크·장비별 계산·작업 큐 모니터 |

### Layer 6: Self-Improving AutoCheck (자기개선 자동점검) — 프리미엄 엔진
| 항목 | 값 |
|---|---|
| 한글명 | 자기개선 자동점검 |
| 무엇 | 새로운 룰·패턴 자동 발견 및 통제 개선 |
| 핵심 가치 | **오탐·미탐·사고 피드백으로 점검기준·위험가중치를 스스로 개선**하며, 테스트·승인·버전관리·롤백 가능 |
| 기술 | Mechanistic Interpretability · 자동 사이클 · 검증 게이트 |
| PPT 슬라이드 | SLIDE 6 (차별화 엔진) / SLIDE 11 (Self-Improving AutoCheck) |
| 사용자뷰 의미 | 새 발견 패턴·개선 알림·자동 반영 여부 확인 |
| 관리자뷰 의미 | 개선 사이클·loss·Mechanistic 분석·Frontier 규칙 관리 |

### Layer 7: AI 내부감사 (AI Audit Twin) — 프리미엄 엔진
| 항목 | 값 |
|---|---|
| 한글명 | AI 내부감사 |
| 무엇 | AI 판단근거를 CFO·감사가 설명 가능한 수준으로 자동 증빙 |
| 핵심 가치 | **AI가 판단한 '왜'를 Mechanistic Interpretability로 풀어내어, 감사 절차를 자동 수행**하고 AI 신뢰도 증명 |
| 기술 | Mechanistic Interpretability · Evidence Ledger · Audit Trail |
| PPT 슬라이드 | SLIDE 6 (차별화 엔진) / SLIDE 11 (AI 내부감사 엔진) |
| 사용자뷰 의미 | 내 감사 결과·증빙 자동 다운로드·연결 문서 |
| 관리자뷰 의미 | 감사 계획·실행 상태·증거 무결성·Audit Twin 정책 |

---

## 2. 페르소나 정의 (가장 중요 — 흔들리지 않는 기준)

### 2.1 사용자(User) 페르소나

#### 신원
- **고객 사용자** (예: 재무팀 김대리, 운영팀 박매니저, 현장팀 이과장)
- 직급: 대리~과장 (의사결정권 제한적)
- 주 업무: 자신의 일을 빠르게 확인·처리

#### 목적
- 오늘 내게 들어온 **알람 확인**
- 내가 처리할 **이상 거래·위험 이벤트** 빠르게 인식
- **1-클릭 처리** 또는 **빠른 응답** (예: 인증·승인·보고)
- 내 부서·현장의 **현황을 한눈에** 파악

#### 권한 범위
- ✅ 보기 (자신/부서 데이터만)
- ✅ 확인·체크 (수동 승인·코멘트)
- ✅ 처리 상태 변경 (처리중→완료)
- ❌ 룰 생성·수정·삭제
- ❌ 권한 부여
- ❌ 시스템 설정·감사 로그 전체 조회

#### 톤 (스타일 · 레이아웃)
- **단순 직관적** — "무엇을 해야 하는가" 명확하게
- **감정적 친근감** — emoji 사용 O, 밝은 액센트 색상
- **정보 밀도: 낮음** (대형 카드·큰 글씨·충분한 여백)
- **1 화면 = 최대 5-7 항목** (스크롤 최소화)
- **빠른 스캔** 가능해야 (색·아이콘·크기로 우선순위 구분)

#### 핵심 화면 요소
| 영역 | 내용 |
|---|---|
| **상단 핫스팟** | 오늘 내 알람 (크고 빨강) · 대기 중 건수 표시 |
| **메인 카드** | 내 처리 큐 (상태별·우선순위 선분류) |
| **미니 차트** | 내 부서 현황 (간단한 바·동향) |
| **액션 버튼** | 1-클릭 처리·확인·문의·전달 |
| **푸터** | 마지막 업데이트·내 권한 표시 |

#### 컬러 & 아이콘
- 배경: 다크 우주 블루 (theme.css 유지)
- LV별 색: 각 LV의 accent color 사용 (예: LV1=밝은 파랑, LV3=민트 등)
- emoji: ✅ 확인 · 🚨 알람 · 📊 현황 · ⏱️ 시간 · 🎯 목표 · 💬 코멘트
- 아이콘: 단순 선형 (Material Design 톤)

#### 정보 계층
1. **대형 숫자** (오늘 알람: 12)
2. **레이블** (내 처리 큐)
3. **서브 설명** (금일 우선: High 3건)
4. **세부** (필요 시에만 펼침)

---

### 2.2 관리자(Admin) 페르소나

#### 신원
- **IT/리스크 책임자** (예: CISO, CRO, IT팀장, 운영팀장, 감사팀장)
- 직급: 팀장~이사
- 주 업무: 시스템 전체 통제·정책 결정

#### 목적
- 시스템 **전체 상태** 실시간 모니터 (KPI·지표 대시보드)
- **통제 규칙** 생성·수정·삭제 (Enterprise에서의 이상거래 정의)
- **권한 및 정책** 관리 (User/Admin 권한·Team별 데이터 격리)
- **감사 로그·증거** 검색·다운로드
- **시스템 성과** 측정 (오탐률·미탐률·대응시간)

#### 권한 범위
- ✅ 모든 데이터 조회 (전사 전체)
- ✅ 룰 생성·수정·삭제·활성화·비활성화
- ✅ 권한·정책 변경 (User tier 결정)
- ✅ 감사 로그 전체 조회·필터·내보내기
- ✅ 시스템 설정 (threshold·weight·cost 등)
- ✅ 사용자 계정 생성·삭제·초기화
- ❌ 인프라 레벨 변경 (DB·서버 설정은 DevOps)

#### 톤 (스타일 · 레이아웃)
- **고밀도 정보** — 한 화면에 많은 데이터 집약
- **기술적·절제된** — emoji 자제, 단색 그레이·블루 중심
- **통제 느낌** — 표·필터·다중 차트·고급 옵션
- **정보 밀도: 높음** (한 화면 = 10+ 항목 OK, 스크롤 허용)
- **상세 조회** 기능 중시 (drill-down·필터·정렬·내보내기)

#### 핵심 화면 요소
| 영역 | 내용 |
|---|---|
| **상단 KPI 바** | 전사 알람 수·이상거래·Rule Hit·Agent Error·현장 Near-Miss (4~5 지표) |
| **차트 매트릭스** | 시간대별 이상거래·Rule별 hit 분포·Agent별 에러율·현장별 위험도 |
| **고급 필터** | 기간·부서·Rule·심각도·상태별 필터 (다중 선택) |
| **관리 테이블** | 룰 매트릭스·User 권한·Policy 목록 (정렬·페이지네이션) |
| **감사 섹션** | 감사 로그·증거 무결성·Rule 변경 이력 |

#### 컬러 & 아이콘
- 배경: 다크 우주 블루 (theme.css 유지)
- 강조색: 주로 회색·라이트 블루 (절제)
- emoji: 최소한만 (데이터 표현 시)
- 아이콘: 일관성 있는 Material Design (상태·상향·하향 화살표)

#### 정보 계층
1. **대형 KPI** (전사 알람: 487)
2. **차트/표 헤더** (명확한 범례)
3. **데이터 로우** (정렬 가능·클릭 시 상세)
4. **메타정보** (업데이트 시각·데이터 소스)

---

## 3. 페이지 구조 (16~17 페이지 명세)

### 3.1 전체 구조도
```text
mockup_lv/
├── login.html                         # 0. 진입 — role 선택 (User/Admin 분기)
├── index.html                         # 1. 대시보드 (role별 다른 위젯)
├── lv1/
│   ├── user.html                      # 2. LV1 사용자뷰
│   └── admin.html                     # 3. LV1 관리자뷰
├── lv2/
│   ├── user.html                      # 4. LV2 사용자뷰
│   └── admin.html                     # 5. LV2 관리자뷰
├── lv3/
│   ├── user.html                      # 6. LV3 사용자뷰
│   └── admin.html                     # 7. LV3 관리자뷰
├── lv4/
│   ├── user.html                      # 8. LV4 사용자뷰
│   └── admin.html                     # 9. LV4 관리자뷰
├── lv5/
│   ├── user.html                      # 10. LV5 사용자뷰
│   └── admin.html                     # 11. LV5 관리자뷰
├── lv6/
│   ├── user.html                      # 12. LV6 사용자뷰
│   └── admin.html                     # 13. LV6 관리자뷰
├── lv7/
│   ├── user.html                      # 14. LV7 사용자뷰
│   └── admin.html                     # 15. LV7 관리자뷰
├── assets/
│   ├── css/ (theme.css, modal.css)
│   ├── js/ (common.js, router.js, mock-data.js)
│   └── data/ (mock-*.json)
└── _design/
    └── 00-master-spec.md              # 이 파일
```

**총 16 페이지** (index + 7 LV × 2 user/admin)

---

### 3.2 각 페이지 명세

#### Page 0: login.html
**목적**: 진입점 — role 선택

| 항목 | 상세 |
|---|---|
| **레이아웃** | 중앙 세로 1컬럼 (로그인 박스) |
| **주요 요소** | 제품 로고·타이틀 · role 선택 (사용자 / 관리자 라디오) · 환경 선택 (Prod/Demo) · 로그인 버튼 |
| **상호작용** | 라디오 선택 → role localStorage 저장 → index.html 로 이동 |
| **차트 종류** | 없음 |
| **데이터 샘플** | 없음 |
| **톤** | 사용자/관리자 선택 후 index 와 톤이 일치하도록 하는 징검다리 |

#### Page 1: index.html (대시보드 — 사용자)
**목적**: User가 첫 진입 시 보는 대시보드 — 내 알람·내 처리·부서 현황 한눈에

| 항목 | 상세 |
|---|---|
| **상단 영역** | 오늘 내 알람 (대형 빨강) · 내 처리 대기 (주황) · 부서 위험도 (파랑) — 3개 KPI mini card |
| **메인 콘텐츠** | <br> **상단**: "내 처리 큐" 테이블 (상태별·우선순위·기한) — 5~7줄 <br> **중간**: "부서 현황" 간단 차트 (bar: 부서별 알람 수) <br> **우측 drawer**: 빠른 통계 (오늘·이번주·금월) |
| **차트** | Bar (부서별 알람) · Line (주간 추세) · Stat (시간대) |
| **표** | 내 처리 큐: 상태/우선도/제목/기한/담당 (5 열) |
| **기타** | 버튼: "모두 처리함" 체크 · "자세히 보기" (LV1로 이동) |
| **톤** | 친근·밝음·간결 |

#### Page 2: index.html (대시보드 — 관리자)
**목적**: Admin이 첫 진입 시 보는 대시보드 — 전사 KPI·규칙 현황·감사 요약

| 항목 | 상세 |
|---|---|
| **상단 KPI 바** | 전사 알람 (487) · 이상거래 Hit (24) · Rule 활성 (94) · Agent Error (8) · Site Risk (High: 3) — 5개 KPI |
| **메인 콘텐츠** | <br> **상단 3 차트**: (1) 시간대별 알람 분포 (line) (2) Rule 별 hit 분포 (bar) (3) LV별 위험도 (pie) <br> **중간 테이블**: Rule 매트릭스 요약 (Rule ID · 설명 · Hit수 · 오탐률 · 상태) — 10줄 <br> **하단**: 감사 로그 최근 5건 (User·Action·시간·결과) |
| **고급 필터** | 기간·심각도·상태 선택 (collapsible) |
| **차트** | Line (시간대) · Bar (Rule) · Pie (LV) |
| **표** | Rule 매트릭스 (5 열) · 감사 로그 (4 열) |
| **기타** | 버튼: "Rule 관리로" (lv1/admin) · "감사 리포트" (내보내기) |
| **톤** | 고밀도·통제·기술적 |

#### Page 3: lv1/user.html
**목적**: User가 LV1(기업 리스크) 의 자신의 처리 건들을 관리

| 항목 | 상세 |
|---|---|
| **상단** | 내 알람 요약: 오늘 High (3) · Mid (7) · Low (5) — 3 signal card |
| **메인** | <br> **좌측**: "내 처리 리스트" 테이블 (ID · 거래처 · 금액 · 위험도 · 상태 · 액션) — 10~15줄 <br> (행 클릭 시 모달: 상세 증거·거래 경로·추천 조치) <br> **우측 drawer**: 오늘 처리 통계 (처리완료/보류/거부) · 평균 응답시간 |
| **차트** | Bar (상태별 건수) · Gauge (응답시간) · Insight list (상위 위험 조합 3개) |
| **표** | 처리 리스트 (6~7 열) · 모달: 증거 상세 (거래선 · 규칙 match · Evidence Pack) |
| **기타** | 버튼: "처리" · "보류" · "거부" · "자세히" (모달) |
| **톤** | 친근 · emoji 사용 ✅ ⚠️ 🔍 |

#### Page 4: lv1/admin.html
**목적**: Admin이 LV1 의 전사 통제 규칙·감사를 관리

| 항목 | 상세 |
|---|---|
| **상단 KPI 바** | 전사 이상거래 (24일) · Rule 활성 (94) · 오탐률 (2.1%) · 미탐률 (0.8%) · 감사 증거율 (99.2%) |
| **메인** | <br> **좌측**: "Rule 매트릭스" 테이블 (Rule ID · 조건 · Hit 수 · 오탐 · 미탐 · 상태 · 액션) — 20~25줄 <br> (rule 행 클릭 시 모달: 규칙 상세·weight 설정·테스트·활성/비활성) <br> **우측**: 필터 (기간·심각도·카테고리) |
| **차트** | Heatmap (Rule × 기간 hit 분포) · Line (오탐률 추세) · Bar (Rule별 성과) |
| **표** | Rule 매트릭스 (8~10 열) · 모달: Rule 설정 상세 |
| **기타** | 버튼: "+ Rule 추가" · "테스트" · "활성화" · "비활성화" · "감사 로그 보기" |
| **톤** | 고밀도 · 기술적 · 절제된 색 |

#### Page 5: lv2/user.html
**목적**: User가 LV2(에이전트 리스크) 에서 자신의 부서 Agent 상태 확인

| 항목 | 상세 |
|---|---|
| **상단** | 내 부서 Agent 현황: 건강 (2) · 경고 (1) · 에러 (0) — 3 signal card |
| **메인** | <br> **좌측**: "내 부서 Agent 목록" (Agent명 · 상태 · 마지막 tool call · 에러 수 · 권한) — 5~8줄 <br> (Agent 클릭 시 모달: 실행 로그·권한·최근 에러) <br> **우측 drawer**: 내 신청 큐 (Hire/Rule/권한 신청) |
| **차트** | Stat (건강도) · Timeline (Agent 활동) · List (신청 상태) |
| **표** | Agent 목록 (5 열) · 모달: 로그 (timestamp · tool · 결과) |
| **기타** | 버튼: "권한 신청" · "로그 보기" · "문의" |
| **톤** | 친근 · 이해하기 쉬운 |

#### Page 6: lv2/admin.html
**목적**: Admin이 LV2 의 Agent 정책·권한·Tool-call 흐름을 관리

| 항목 | 상세 |
|---|---|
| **상단 KPI 바** | 전체 Agent (24) · Tool Call 총량 (94k/일) · 에러 (12일) · 차단됨 (3일) · 비용 (2.1M/일) |
| **메인** | <br> **상단**: "Agent 제어 평면 (Control Plane)" <br> - Registry: 모든 Agent·MCP·Tool 목록 + 활성/비활성 <br> - Policy: Tool 호출 권한·금지·승인조건 설정 <br> - Telemetry: Tool Call 로그 상세 (User · Agent · Tool · 시간 · 결과) <br> - Guard: 차단 규칙·Kill Switch 이력 <br> <br> **다중 테이블**: Agent 매트릭스 (20~30줄) · Tool 권한 매트릭스 · Policy 목록 |
| **차트** | Sankey (Agent→Tool 흐름) · Heatmap (Agent × Tool 호출 분포) · Line (Tool Call 추세) |
| **표** | Agent 목록 · Policy 목록 · Telemetry 로그 (각 8~10 열) |
| **기타** | 버튼: "+ Agent 등록" · "+ Tool 권한" · "+ Policy" · "Kill Switch" · "감사 로그" |
| **톤** | 매우 고밀도 · 통제 강함 |

#### Page 7: lv3/user.html
**목적**: User가 LV3(현장 리스크) 에서 자신의 현장 안전 상태 확인

| 항목 | 상세 |
|---|---|
| **상단** | 현장 안전 요약: 오늘 PPE 준수율 (98%) · 위험구역 진입 (1건) · Near Miss (2건) · 로봇 정지 (0건) |
| **메인** | <br> **좌측**: "오늘 현장 이벤트" (타입 · 위치 · 작업자/로봇 · 시간 · 조치) — 8~10줄 <br> (이벤트 클릭 시 모달: Blackbox 영상 clip · 상세 분석) <br> **우측**: "현장 Risk 지도" (heat map: 위험구역 강조) |
| **차트** | Gauge (PPE 준수율) · Heatmap (구역별 위험도) · Timeline (오늘 이벤트) |
| **표** | 이벤트 목록 (5 열) · 모달: Blackbox 메타 (로봇명 · 시간 · 프레임 수 · 해석) |
| **기타** | 버튼: "Blackbox 보기" · "조치" · "리포트" |
| **톤** | 시각적·직관적 (지도·영상) |

#### Page 8: lv3/admin.html
**목적**: Admin이 LV3 의 전체 현장 안전·VLA·SDK 관리

| 항목 | 상세 |
|---|---|
| **상단 KPI 바** | 전체 현장 (12) · PPE 평균 준수율 (95.2%) · 위험구역 진입 (23월) · Near Miss (156월) · Robot Blackbox 저장량 (2.3TB) |
| **메인** | <br> **상단**: "Site Map" (전국 사업장 지도·현장별 위험도 색상) <br> <br> **중단 테이블**: 현장별 상세 (현장명 · 위치 · PPE율 · Near Miss · 로봇 수 · Blackbox GB · 상태) — 20줄 <br> <br> **하단 섹션**: <br> - VLA 채널 관리 (VLA 모델·버전·정확도·배포 상태) <br> - Robot Blackbox 인덱스 (저장량·보존 정책·수출 권한) |
| **차트** | Map (지역별) · Heatmap (현장별 위험도) · Bar (PPE 준수율 추세) · Pie (Blackbox 저장소) |
| **표** | 현장 매트릭스 (10 열) · VLA 채널 (5 열) |
| **고급 필터** | 지역·현장·기간·위험도 (다중 선택) |
| **기타** | 버튼: "+ 현장 추가" · "Blackbox 정책" · "VLA 배포" · "리포트 내보내기" |
| **톤** | 지역 기반 시각화 · 지도 강조 |

#### Page 9: lv4/user.html
**목적**: User가 LV4(Risk Twin) 에서 자신의 시뮬레이션 결과 확인

| 항목 | 상세 |
|---|---|
| **상단** | 내 시나리오 요약: 총 시나리오 (4) · 실행 완료 (3) · 실행 중 (1) — 3 stat card |
| **메인** | <br> **좌측**: "나의 시나리오" 목록 (시나리오명 · 파라미터 · 실행일 · 상태 · 결과) — 5~7줄 <br> (시나리오 클릭 시 모달: 상세 결과·What-if 비교·다운로드) <br> **우측**: "최근 결과 요약" (수치·차트) |
| **차트** | Bar (시나리오별 위험도 비교) · Line (시뮬레이션 과정 추세) · Comparison (기본 vs 가정 시나리오) |
| **표** | 시나리오 목록 (5 열) · 모달: 결과 상세 (파라미터 · 결과 변수 · 해석) |
| **기타** | 버튼: "+ 시나리오 생성" · "실행" · "다운로드" · "비교" |
| **톤** | 분석적 · What-if 강조 |

#### Page 10: lv4/admin.html
**목적**: Admin이 LV4 의 Twin 동기화·Premium 구독·Lock-in 정책 관리

| 항목 | 상세 |
|---|---|
| **상단 KPI 바** | 전체 Twin (12) · 동기화 상태 (11 latest / 1 stale) · 시뮬레이션 실행량 (847월) · Premium 구독자 (3) · Lock-in 강도 (평균 8.2/10) |
| **메인** | <br> **섹션 1**: "Risk Twin 관리" <br> - Twin 목록 (Twin ID · 유형 · 마지막 동기화 · 파라미터 수 · 정확도 · 상태) — 15줄 <br> - 동기화 정책 설정 <br> <br> **섹션 2**: "Premium 구독 & Lock-in" <br> - 고객별 구독 현황 (고객명 · Twin 수 · 월 시뮬 수 · 구독료 · 갱신일) — 10줄 <br> - Lock-in 점수 관리 (강할수록 이탈 어려움) |
| **차트** | Bar (Twin별 정확도) · Line (동기화 이력) · Pie (구독 유형 분포) |
| **표** | Twin 목록 (8 열) · 구독 목록 (6 열) |
| **고급 필터** | Twin 유형·구독 상태·정확도 범위 |
| **기타** | 버튼: "+ Twin 생성" · "동기화 정책" · "구독 관리" · "Lock-in 강화" |
| **톤** | 비즈니스 중심 · 매출/구독 강조 |

#### Page 11: lv5/user.html
**목적**: User가 LV5(Quantum Optimizer) 의 최적화 결과 미리보기

| 항목 | 상세 |
|---|---|
| **상단** | QUBO 작업 요약: 대기 중 (2) · 실행 중 (1) · 완료 (5) — 3 stat card |
| **메인** | <br> **좌측**: "내 최적화 작업" (작업명 · 입력·변수 · 상태 · 완료도) — 5~6줄 <br> (작업 클릭 시 모달: QUBO 결과 해석·추천 조치) <br> **우측**: "최근 결과 하이라이트" (최우선 조합·자원 할당·예상 효과) |
| **차트** | Progress bar (작업 진행) · Stat (결과 주요 수치) |
| **표** | 작업 목록 (5 열) · 모달: 결과 (변수 · 값 · 영향도) |
| **기타** | 버튼: "+ 최적화 작업" · "결과 보기" · "적용" |
| **톤** | 기술적이지만 이해 가능하게 |

#### Page 12: lv5/admin.html
**목적**: Admin이 LV5 의 Quantum 장비·네트워크·작업 큐 관리

| 항목 | 상세 |
|---|---|
| **상단 KPI 바** | 문제 변수 네트워크 상태 · 장비 온라인 (2/2) · 대기 작업 (8) · 실행 중 (3) · 완료 월 (2,847) · 비용 (14.2M) |
| **메인** | <br> **섹션 1**: "Quantum 장비 모니터" <br> - 장비 현황 (장비명 · 문제 변수 수 · 온라인 · 이용률 · 온도 · 상태) — 8줄 <br> <br> **섹션 2**: "작업 큐" (상태별) <br> - 대기 (8건) · 실행중 (3건) · 완료 (847건) <br> - 각 작업 행: ID · 제출자 · 변수 수 · 문제 변수 · 시간 · 비용 · 상태 |
| **차트** | Gauge (장비별 이용률) · Bar (작업 큐 상태별) · Line (일일 실행량·비용 추세) |
| **표** | 장비 현황 (7 열) · 작업 큐 (8 열) |
| **고급 필터** | 장비·상태·기간·비용 범위 |
| **기타** | 버튼: "+ 장비 추가" · "작업 우선순위" · "비용 예산 설정" · "로그 내보내기" |
| **톤** | 매우 기술적 · 인프라 중심 |

#### Page 13: lv6/user.html
**목적**: User가 LV6(Self-Improving AutoCheck) 에서 새 발견 패턴·개선 알림 확인

| 항목 | 상세 |
|---|---|
| **상단** | 개선 현황: 새로 발견된 패턴 (3) · 반영 대기 (1) · 반영 완료 (7) — 3 stat card |
| **메인** | <br> **좌측**: "새 발견 패턴" (패턴명 · 신뢰도 · 발견일 · 영향 범위 · 상태) — 5~8줄 <br> (패턴 클릭 시 모달: 개선 설명·예시 케이스·투표/피드백) <br> **우측**: "최근 반영 이력" (반영된 패턴·날짜·효과) |
| **차트** | Bar (발견 패턴 신뢰도) · List (반영 이력) |
| **표** | 패턴 목록 (5 열) · 모달: 패턴 상세 (예시·코드·근거) |
| **기타** | 버튼: "👍 좋아요" · "👎 싫어요" · "자세히" · "피드백 입력" |
| **톤** | 친근 · 참여 유도 · emoji 사용 |

#### Page 14: lv6/admin.html
**목적**: Admin이 LV6 의 개선 사이클·loss·Mechanistic 분석·Frontier 규칙 관리

| 항목 | 상세 |
|---|---|
| **상단 KPI 바** | 개선 사이클 (1주) · 새 패턴 월 (27) · 반영률 (89.2%) · 평균 오탐 감소 (2.3%) · 미탐 감소 (1.1%) · Mechanistic 해석가능률 (94%) |
| **메인** | <br> **섹션 1**: "개선 사이클 대시보드" <br> - 사이클 진행 (단계별: 발견→검증→승인→배포→모니터) <br> - 각 단계 지표·완료도·대기시간 <br> <br> **섹션 2**: "Frontier 규칙 관리" <br> - 규칙 목록 (규칙명 · loss · 정확도 · Mechanistic 점수 · 배포 상태) — 20줄 <br> <br> **섹션 3**: "Loss 추적" (오탐 loss · 미탐 loss · 총 loss 추세) |
| **차트** | Funnel (사이클 진행률) · Line (Loss 추세) · Heatmap (규칙별 성과) · Gauge (Mechanistic 해석도) |
| **표** | 규칙 목록 (8 열) |
| **고급 필터** | 사이클·규칙 상태·loss 범위 |
| **기타** | 버튼: "+ 수동 규칙" · "검증 게이트" · "승인" · "배포" · "롤백" · "Mechanistic 분석" |
| **톤** | 매우 고급 · 데이터 과학 중심 |

#### Page 15: lv7/user.html
**목적**: User가 LV7(AI 내부감사) 에서 자신의 감사 결과·증빙 다운로드

| 항목 | 상세 |
|---|---|
| **상단** | 내 감사 요약: 감사 완료 (5) · 진행 중 (1) · 예정 (2) — 3 stat card |
| **메인** | <br> **좌측**: "나의 감사 결과" (감사ID · 대상 · 완료일 · 판정 · 증빙 수) — 5~8줄 <br> (결과 클릭 시 모달: 상세 증빙·AI 판단근거·다운로드) <br> **우측**: "증빙 패키지" (생성된 증빙 리스트·파일·크기·생성일) |
| **차트** | Stat (완료/진행/예정) · List (증빙 패키지) |
| **표** | 감사 결과 (5 열) · 증빙 리스트 (4 열) · 모달: AI 판단 상세 |
| **기타** | 버튼: "증빙 보기" · "다운로드" · "경관" · "공유" |
| **톤** | 신뢰·투명·문서화 강조 |

#### Page 16: lv7/admin.html
**목적**: Admin이 LV7 의 감사 계획·실행·증거 무결성·Audit Twin 정책 관리

| 항목 | 상세 |
|---|---|
| **상단 KPI 바** | 감사 계획 (8) · 진행 중 (2) · 완료 월 (12) · 증거 무결성율 (100%) · Audit Twin 정합률 (98.3%) · 해석가능율 (96.5%) |
| **메인** | <br> **섹션 1**: "감사 계획 & 실행" <br> - 계획 목록 (감사ID · 범위 · 시작일 · 예정 완료·실제 완료·상태) — 15줄 <br> - 각 계획의 단계별 진행도 <br> <br> **섹션 2**: "증거 무결성 검증" <br> - Evidence Ledger 체크 (체인 무결성·변조 감지·타임스탬프 검증) <br> - 감사별 증거 링크 현황 <br> <br> **섹션 3**: "Audit Twin 정책" <br> - AI 판단근거 생성 규칙 <br> - Mechanistic Interpretability 설정 |
| **차트** | Gantt (감사 일정) · Bar (증거 무결성율) · Line (해석가능율 추세) · Tree (증거 체인) |
| **표** | 감사 계획 (9 열) · 증거 무결성 (6 열) |
| **고급 필터** | 감사 상태·범위·기간·무결성 점수 |
| **기타** | 버튼: "+ 감사 계획" · "증거 검증" · "체인 확인" · "Audit Twin 규칙" · "리포트 생성" · "감사자 지정" |
| **톤** | 규제 준수 중심 · 투명성·증명 강조 |

---

## 4. 공통 셸 (모든 페이지 일관)

### 4.1 TopBar (상단 헤더)

```html
<div class="rms-header">
  <div class="logo">
    <div class="mark">🛡️</div>
    <span>MicroRisk-X</span>
    <span class="sub">LV{N} · {User|Admin}</span>
  </div>
  <div class="spacer"></div>
  <div class="demo-badge">Demo</div>
  <div class="user">
    <span>김대리 (재무팀)</span>
    <div class="avatar">K</div>
  </div>
</div>
```

**요소**:
- 로고 (아이콘 + 제품명)
- 현재 LV 표시
- Role 표시 (User / Admin)
- 환경 배지 (Prod / Demo)
- 검색 입력 (선택)
- 알림 아이콘 (선택)
- 사용자 이름 + avatar

### 4.2 LeftSidebar (좌측 네비게이션)

```html
<div class="rms-sidebar">
  <div class="sidebar-header">
    LV 선택
  </div>
  
  <!-- LV 탭 -->
  <a class="risk-tab c1 active" href="lv1/user.html">
    <span class="dot c1">●</span>
    <span>LV1 · 기업</span>
  </a>
  <a class="risk-tab c2" href="lv2/user.html">
    <span class="dot c2">●</span>
    <span>LV2 · 에이전트</span>
  </a>
  <!-- LV3~7 동일 -->
  
  <!-- Role 토글 -->
  <div class="role-toggle">
    <label>
      <input type="radio" name="role" value="user" checked>
      사용자
    </label>
    <label>
      <input type="radio" name="role" value="admin">
      관리자
    </label>
  </div>
</div>
```

**요소**:
- 7 LV 탭 (각 LV별 색 dot + 한글명)
- 현재 LV highlight
- User ↔ Admin 토글 (같은 LV의 다른 view로 이동)
- Breadcrumb (선택: LV > user|admin)

### 4.3 Breadcrumb (현재 위치)

```text
MicroRisk-X > LV1 기업 리스크 > 사용자뷰
```

또는

```text
MicroRisk-X > LV1 기업 리스크 > 관리자뷰
```

### 4.4 메인 콘텐츠 (가운데)

**사용자뷰**: 
- 상단: 큰 카드·여백 충분
- 메인: 테이블 + 간단한 차트
- 우측: drawer (선택 사항)

**관리자뷰**:
- 상단: KPI bar (작은 숫자·밀집)
- 메인: 고밀도 테이블 + 다중 차트
- 필터: 고급 옵션 (collapsible)

### 4.5 Footer (선택)

```text
마지막 업데이트: 2026-06-09 14:23:45
데이터 소스: MicroRisk-X API v2.1
```

---

## 5. 디자인 토큰 (theme.css 확정안)

### 5.1 색상 팔레트

#### Base Colors
- **배경**: `#06101c` (다크 우주 블루)
- **패널**: `rgba(14, 29, 49, 0.72)` (투명 블루)
- **텍스트**: `#eaf3ff` (밝은 하늘색)
- **뮤트**: `#9fb8db` (중간 회색)
- **라인**: `rgba(139, 183, 231, 0.26)` (얇은 선)

#### LV 색상 (accent)
| LV | 한글명 | 색상 | Hex |
|---|---|---|---|
| LV1 | 기업 | 밝은 파랑 | `#8bc7ff` |
| LV2 | 에이전트 | 보라 | `#c79bff` |
| LV3 | 물리 AI | 민트 | `#7df0c8` |
| LV4 | Twin | 주황 | `#ffb877` |
| LV5 | Quantum | 핑크 | `#ff8aa3` |
| LV6 | 자기개선 | 시안 | `#7ce5ff` |
| LV7 | 감사 | 라이트 | `#dbeaff` |

#### 상태 색상
| 상태 | 색상 | Hex |
|---|---|---|
| 위험 (High) | 빨강 | `#ff4757` |
| 경고 (Mid) | 주황 | `#ffb02e` |
| 정보 (Low) | 청록 | `#7ce5ff` |
| 성공 | 녹색 | `#7ef0be` |

### 5.2 타이포그래피

```css
/* 글꼴 */
font-family: "Pretendard", "SUIT", "Segoe UI", "Noto Sans KR", sans-serif;

/* 크기 */
h1: 1.85rem; font-weight: 900;
h2: 1.42rem; font-weight: 800;
h3: 1.05rem; font-weight: 700;
body: 0.9rem; font-weight: 400;
label: 0.78rem; font-weight: 600;
small: 0.72rem; font-weight: 400;
```

### 5.3 border-radius & spacing

```css
border-radius: 12px (기본 카드)
border-radius: 8px (버튼, 입력)
gap: 12px (행)
padding: 14px (카드)
```

---

## 6. 라우팅 & 인터랙션

### 6.1 라우팅 로직

```javascript
// 진입
login.html
  ├─ role = "user" 선택 → localStorage 저장
  ├─ role = "admin" 선택 → localStorage 저장
  └─ 로그인 버튼 클릭 → index.html

// 대시보드
index.html (role에 따라 다른 위젯)

// LV 간 이동
LeftSidebar의 LV 탭 클릭 → lv{N}/{user|admin}.html

// Role 토글
LeftSidebar의 User/Admin 라디오 → 같은 LV의 다른 view로 이동
  (예: lv1/user.html → lv1/admin.html)

// 상세 조회
테이블 행 클릭 → 모달 열기 (modal-overlay.open)
```

### 6.2 모달 인터랙션 매트릭스

| LV | 페르소나 | 클릭 대상 | 모달 내용 | 액션 버튼 |
|---|---|---|---|---|
| LV1 | User | 거래 행 | 증거 상세·거래 경로·규칙 match | "처리" / "보류" / "거부" |
| LV1 | Admin | Rule 행 | 규칙 상세·weight·테스트·활성화 | "테스트" / "활성화" / "비활성화" |
| LV2 | User | Agent 행 | 실행 로그·권한·에러 | "권한 신청" / "문의" |
| LV2 | Admin | Tool 행 | Tool 상세·권한·정책 | "+ Policy" / "권한 변경" |
| LV3 | User | 이벤트 행 | Blackbox clip·분석 | "Blackbox 보기" / "조치" |
| LV3 | Admin | 현장 행 | 현장 상세·VLA·Blackbox 정책 | "VLA 배포" / "Blackbox 관리" |
| LV4 | User | 시나리오 행 | What-if 결과·파라미터·비교 | "실행" / "다운로드" / "비교" |
| LV4 | Admin | Twin 행 | Twin 동기화·정확도·구독 | "동기화" / "구독 관리" |
| LV5 | User | 작업 행 | QUBO 결과·해석·조치 | "결과 보기" / "적용" |
| LV5 | Admin | 장비 행 | 장비 상세·이용률·온도 | "온라인 전환" / "유지보수" |
| LV6 | User | 패턴 행 | 패턴 설명·예시·근거 | "👍" / "👎" / "피드백" |
| LV6 | Admin | 규칙 행 | Loss·정확도·Mechanistic | "검증" / "승인" / "배포" |
| LV7 | User | 감사 행 | 증빙·판정·AI 근거 | "증빙 보기" / "다운로드" |
| LV7 | Admin | 계획 행 | 감사 계획·단계·증거 | "증거 검증" / "리포트" |

### 6.3 localStorage 관리

```javascript
// 저장 항목
localStorage.role          // "user" | "admin"
localStorage.currentLv     // "lv1" | "lv2" | ... | "lv7"
localStorage.theme         // "dark" (고정)
localStorage.lastPage      // 마지막 방문 페이지
```

---

## 7. 사용자뷰 vs 관리자뷰 — LV별 핵심 차이

| LV | 사용자뷰 핵심 위젯 | 관리자뷰 핵심 위젯 |
|---|---|---|
| **LV1<br>기업 리스크** | • 내 알람 (대형 빨강)<br> • 내 처리 큐 (우선순위) <br> • 부서 현황 간단 차트<br> • 응답시간 gauge | • 전사 KPI (5개 metric)<br> • Rule 매트릭스 (20~25줄)<br> • 오탐/미탐률 추세<br> • 감사 로그 수집 정책 |
| **LV2<br>에이전트 리스크** | • 부서 Agent 상태 (건강/경고)<br> • 최근 Tool Call 로그<br> • 신청 큐 (권한/규칙)<br> • 에러율 mini chart | • Control Plane (Registry/Policy/Telemetry/Guard)<br> • Agent 매트릭스 (24개)<br> • Sankey (Agent→Tool 흐름)<br> • Kill Switch 이력 |
| **LV3<br>물리 AI 리스크** | • PPE 준수율 gauge<br> • 오늘 현장 이벤트 (8~10줄)<br> • Risk Heatmap<br> • Near Miss 알림 | • Site Map (지역별 위험도)<br> • 현장별 상세 매트릭스 (20줄)<br> • VLA 채널 관리<br> • Blackbox 인덱스·저장량 |
| **LV4<br>Risk Twin** | • 시나리오 목록 (5~7개)<br> • 최근 결과 요약<br> • What-if 비교 차트<br> • 다운로드 버튼 | • Twin 매트릭스 (15줄)<br> • 동기화 정책·이력<br> • Premium 구독 관리<br> • Lock-in 점수 |
| **LV5<br>Quantum** | • QUBO 작업 상태 (대기/진행)<br> • 완료 결과 미리보기<br> • 주요 수치 highlight<br> • 적용 버튼 | • 장비 모니터 (온라인/이용률)<br> • 작업 큐 상태별<br> • 비용 추세·예산<br> • 우선순위 설정 |
| **LV6<br>자기개선** | • 새 패턴 발견 카운트<br> • 반영 대기 (1~2개)<br> • 최근 반영 이력<br> • 👍👎 투표 | • 사이클 진행 (Funnel)<br> • Loss 추적 그래프<br> • Frontier 규칙 (20줄)<br> • Mechanistic 해석도 gauge |
| **LV7<br>AI 감사** | • 감사 결과 (완료/진행)<br> • 증빙 패키지 리스트<br> • AI 판정·근거<br> • 다운로드 / 공유 | • 감사 계획 (Gantt)<br> • 증거 무결성 검증<br> • Audit Twin 정책<br> • 해석가능율 추세 |

---

## 8. 데이터 카탈로그 명세

### 8.1 LV1 (기업 리스크)

#### User 필요 데이터
- 내 알람: 12건 (High 3 + Mid 7 + Low 5)
- 내 처리 큐: 8건 (진행중 4 + 보류 3 + 거부 1)
- 부서 현황: 5개 부서 (각 알람 수·위험도)
- 응답시간: 평균 2.3시간

**총 카운트**: 12 + 8 + 5 + 1 = 26

#### Admin 필요 데이터
- 전사 이상거래: 24일 (24시간 이상거래 건수)
- 활성 Rule: 94개
- 오탐률: 2.1% (지난 30일)
- 미탐률: 0.8%
- 감사 증거율: 99.2%
- Rule Hit 분포: 상위 10개 Rule
- 감사 로그: 최근 100건

**총 카운트**: 24 + 94 + 4(지표) + 10(Rule) + 100(로그) = 232

---

### 8.2 LV2 (에이전트 리스크)

#### User 필요 데이터
- 부서 Agent: 4개 (상태: 건강 2, 경고 1, 에러 0)
- 최근 Tool Call: 6건
- 신청 큐: 3건 (권한 2, 규칙 1)
- 에러율: 0.2%

**총 카운트**: 4 + 6 + 3 + 1 = 14

#### Admin 필요 데이터
- 전체 Agent: 24개
- Tool Call 일일량: 94,000건
- 에러 건수: 12일 (12건)
- 차단 건수: 3일 (3건)
- 일일 비용: 2.1M
- Control Plane 요소: 4개 (Registry/Policy/Telemetry/Guard)
- Tool 권한: 18개 (Agent × Tool combination)
- Policy: 16개 (활성)
- Telemetry 로그: 100건 (최근)

**총 카운트**: 24 + 4 + 18 + 16 + 100 = 162

---

### 8.3 LV3 (물리 AI)

#### User 필요 데이터
- 현장: 1개 (내 현장)
- PPE 준수율: 98%
- 오늘 이벤트: 3건 (위험구역 1, Near Miss 2)
- 로봇 정지: 0건
- Risk Heatmap: 8개 구역 (위험도 분포)

**총 카운트**: 1 + 1(지표) + 3 + 1 + 8 = 14

#### Admin 필요 데이터
- 전체 현장: 12개
- 평균 PPE 준수율: 95.2%
- 월별 위험구역 진입: 23건
- 월별 Near Miss: 156건
- Blackbox 저장량: 2.3TB
- Site Map 현장: 12개 (지역별)
- VLA 모델: 3개 (배포 상태)
- Blackbox 인덱스: 2.3M 영상 (보존 정책)

**총 카운트**: 12 + 1(지표) + 23 + 156 + 3 + 12 = 207

---

### 8.4 LV4 (Risk Twin)

#### User 필요 데이터
- 내 시나리오: 4개 (완료 3, 진행 1)
- 최근 결과: 1개 (What-if 비교)

**총 카운트**: 4 + 1 = 5

#### Admin 필요 데이터
- 전체 Twin: 12개
- 동기화 상태: 11 latest + 1 stale
- 월별 시뮬 실행: 847건
- Premium 구독자: 3명 (고객)
- 평균 Lock-in: 8.2/10

**총 카운트**: 12 + 847 + 3 + 1(metric) = 863

---

### 8.5 LV5 (Quantum)

#### User 필요 데이터
- 내 작업: 3건 (대기 2, 진행 1)

**총 카운트**: 3

#### Admin 필요 데이터
- 장비: 2개 (문제 변수 network)
- 온라인: 2/2
- 대기 작업: 8건
- 진행 중: 3건
- 월별 완료: 2,847건
- 월별 비용: 14.2M

**총 카운트**: 2 + 8 + 3 + 2,847 + 1(비용) = 2,861

---

### 8.6 LV6 (자기개선)

#### User 필요 데이터
- 새 패턴: 3개 (발견됨)
- 반영 대기: 1개
- 반영 완료: 7개 (지난달)

**총 카운트**: 3 + 1 + 7 = 11

#### Admin 필요 데이터
- 개선 사이클: 1주
- 월별 새 패턴: 27개
- 반영률: 89.2%
- 오탐 감소: 2.3% (평균)
- 미탐 감소: 1.1%
- Mechanistic 해석가능률: 94%
- Frontier 규칙: 16개 (활성)

**총 카운트**: 27 + 16 + 6(지표) = 49

---

### 8.7 LV7 (AI 감사)

#### User 필요 데이터
- 감사 완료: 5개
- 진행 중: 1개
- 예정: 2개
- 증빙 패키지: 14개 (파일)

**총 카운트**: 5 + 1 + 2 + 14 = 22

#### Admin 필요 데이터
- 감사 계획: 8개 (연간)
- 진행 중: 2개
- 월별 완료: 12개 (년 단위)
- 증거 무결성율: 100%
- Audit Twin 정합률: 98.3%
- 해석가능율: 96.5%
- 감사 계획별 단계: 5단계 (각 진행도)

**총 카운트**: 8 + 2 + 12 + 3(지표) = 25

---

## 9. 검증 기준 (다음 검증 agent가 따를 것)

### 9.1 한글 100% 검증
- [ ] 모든 UI 라벨 · 버튼 · 제목 · 설명 한국어
- [ ] 영문 텍스트 = **약어만** (API, ID, URL 제외, KB/MB/GB/ 등 단위 포함)
- [ ] 외국 제품명 (예: 양자영감 어닐러, Claude) = 한글 설명 동시 제공 (예: "양자영감 솔버 (양자영감 어닐러)")

### 9.2 User vs Admin 톤 검증
- [ ] User 페이지: 한 화면 최대 5~7 항목, 여백 충분, emoji 사용, 친근한 언어
- [ ] Admin 페이지: 한 화면 10+ 항목 OK, 고밀도, 기술적, 절제된 색상
- [ ] 같은 LV의 user/admin 페이지가 명확히 다른 느낌인가

### 9.3 데이터 카운트 검증
- [ ] 각 LV user/admin 별 데이터 카운트 명세 충족 (섹션 8 참조)
- [ ] 테이블 줄 수: 5~8줄 (user) vs 15~25줄 (admin)
- [ ] 차트 개수: 1~2개 (user) vs 3~5개 (admin)

### 9.4 차트 페이지 검증
- [ ] 모든 페이지 최소 1개 이상의 echarts 차트 포함
- [ ] User: bar/line/gauge (simple)
- [ ] Admin: heatmap/sankey/funnel (complex) 추가 가능
- [ ] 차트 범례·데이터 라벨 한글

### 9.5 모달 인터랙션 검증
- [ ] 테이블 행 클릭 → 모달 열림 (섹션 6.2 매트릭스)
- [ ] 모달 닫기 버튼 동작
- [ ] 모달 내 버튼 (예: "처리", "승인") 동작
- [ ] localStorage에 인터랙션 기록 (선택)

### 9.6 라우팅 검증
- [ ] login → index 진행
- [ ] LV 탭 클릭 → 해당 lv{N}/{role}.html 로 이동
- [ ] Role 토글 (User ↔ Admin) → 같은 LV 다른 view 로 이동
- [ ] 모든 내부 링크 동작

### 9.7 스타일 일관성 검증
- [ ] 모든 페이지 동일 TopBar (logo/role/environment)
- [ ] 모든 페이지 동일 LeftSidebar (LV 탭/role 토글)
- [ ] theme.css 색상 팔레트 적용 (LV별 색 일관)
- [ ] border-radius / spacing / 타이포 일관

### 9.8 접근성 검증 (선택)
- [ ] 버튼·입력 focus 상태 표시
- [ ] 고대비 텍스트 (WCAG AA 이상)
- [ ] 모바일 반응형 (1024px 이하)

---

## 10. 보고서톤 단어 금지 사전 (확정)

### 절대 금지 (UI 라벨·설명에 사용 불가)
- ❌ "CFO 제안" / "CFO 관점" (제품명 아님 — UI에서 제거)
- ❌ "v6", "v2.1" (제품 버전 → 내부 메타만)
- ❌ "Executive Summary" (대신: "전사 요약" / "경영진 리포트")
- ❌ "XX억 ARR" (재무·IR 용어 → UI 제거)
- ❌ "90일 실행" (프로젝트 계획 → UI에 노출 금지)
- ❌ "왜 우리가" (마케팅 톤 → 객관적 톤으로)
- ❌ "Risk Lighthouse" (제품 슬로건 → UI에 직접 노출 금지)

### 허용 (내부 메타·아키텍처만)
- ✅ "3-Layer Risk Lighthouse" (아키텍처 개념 — sidebar 약어 정도만)
- ✅ "MicroRisk-X" (제품명 — header/logo에만)
- ✅ "Control Plane", "Evidence Ledger", "Robot Blackbox" (기술 용어 — admin 페이지 OK)

### 대체 표현 (사용자 친화)
| 금지 | 대체 |
|---|---|
| Risk Twin | 위험 시뮬레이션 |
| Quantum Optimizer | 양자 최적화 |
| Self-Improving AutoCheck | 자동 개선 점검 |
| AI 내부감사 | AI 감사 / 감사 자동화 |
| Process Mining | 업무 흐름 분석 |
| Temporal Graph | 관계 분석 |
| Evidence Ledger | 증빙 원장 |
| Policy-as-Code | 정책 자동화 |
| Guardrails | 안전 장치 |
| QUBO | 조합 최적화 |

---

## 11. 참조 & 출처

- **PPT 원본**: `C:\pjt\calc\RISk_X\mockup_lv\_design\_ppt-source.txt` (806줄 전수 검토)
- **Theme CSS**: `C:\pjt\calc\RISk_X\mockup_lv\assets\theme.css` (다크 우주 블루 유지)
- **참조 원본**: `C:\pjt\calc\RISk_X\mockup_lv\assets\ref\theme-source.css` 등
- **기존 mockup**: `C:\pjt\calc\RISk_X\_mockup_ref\mockup\` (톤 일관 참고)
- **CLAUDE.md**: `C:\pjt\calc\CLAUDE.md` (전수조사·설계 규칙)
- **설계 원칙**: `.claude/rules/teaching-doc.md` (페이지 fit·검증)

---

## 12. 다음 Agent 를 위한 강조 사항

### 🎯 가장 중요한 3가지

1. **User vs Admin 명확 분리** (이번 v2 의 핵심 실패 원인)
   - User: 단순·친근·낮은 밀도 ("내 일은 무엇")
   - Admin: 고밀도·기술적·통제 ("전체 시스템을 본다")
   - 같은 LV의 user/admin 페이지를 나란히 놓았을 때 **톤이 다르게 느껴져야 함**

2. **7 LV 정의 한글화 완성** (PPT 기술 용어 → 사용자 친화)
   - 예: "Risk Twin" → "위험 시뮬레이션", "QUBO" → "조합 최적화"
   - 기술명 숨기지 말되, 첫 등장 시 한글 설명 병기

3. **데이터 카운트 충족 의무** (섹션 8)
   - 각 페이지의 테이블·차트·카드가 정확한 데이터 수를 표시하도록
   - 예: LV1 User 의 "내 알람" = 반드시 12건 (3+7+5)

### 🔄 다음 단계 (설계 → 데이터 → 개발)

1. **데이터 Agent** (이 명세 기반 mock data JSON 생성)
   - `assets/data/mock-lv{N}-{user|admin}.json` 생성
   - 8절의 카운트 정확히 충족

2. **개발 Agent** (HTML/CSS/JS 빌드)
   - 16 페이지 HTML 구조화
   - echarts 차트 연동 (mock data)
   - localStorage 기반 라우팅

3. **검증 Agent** (섹션 9 기준으로 QA)
   - 한글 100% 확인
   - User/Admin 톤 차별성 확인
   - 모든 링크·모달 동작 테스트

---

## 끝

**작성자**: Claude (Design + Architecture Agent)
**날짜**: 2026-06-09
**상태**: 최종 확정 (흔들림 없음)
**페이지 수**: 16 (index + 7 LV × 2)
**한글 비율**: 100%
**검증 기준**: 섹션 9 참조
