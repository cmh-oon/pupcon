# CLAUDE.md

이 파일은 Claude Code가 이 워크스페이스에서 세션을 시작할 때 자동으로 로드돼요.\
프로젝트의 결정사항·제약·관례를 빠르게 파악할 수 있게 정리해 둡니다.

---

## 프로젝트 한 줄 소개

**댕콘 🐶 (pupcon)** — AppsInToss 바이브코딩 챌린지 (테마: "귀여운게 최고야") 출품용 미니앱.\
강아지 사진 자랑 + 응원(투표) + 자체 코인 보상.

## 챌린지 핵심 일정 / 보상

- **출품 기간**: 2026-05-01 ~ 2026-05-24
- **결과 발표**: 2026년 6월 마지막 주
- **상금**: 1등 1명 300만 / 2등 2명 각 150만 / 3등 5명 각 50만
- **심사 기준**: 리텐션, MAU, 테마 적합성

## 절대 잊으면 안 되는 리스크

> ❗ **"단순 리워드성 미니앱은 출품이 인정되지 않을 수 있음"** (챌린지 공지 명시)
>
> 따라서 **콘텐츠 생성·커뮤니티·데일리 챌린지**가 메인이고, **광고/포인트는 보조**여야 함.
> 단순 "투표 → 토스포인트" 모델은 그대로 가면 탈락 위험.

## 결정된 사항

| 항목 | 결정 | 이유 |
| --- | --- | --- |
| 카테고리 | **비게임 (`webViewProps.type: 'partner'`)** | 게임 UI 가이드 부담 회피, 콘솔 프로모션 등록 절차 생략 |
| 보상 모델 | **자체 "댕댕이 코인"** (localStorage 기반) | `grantPromotionRewardForGame`은 게임 카테고리 전용. 비게임에서는 토스포인트 직접 지급 불가 |
| 광고 | 보상형(`userEarnedReward`만 적립) + 인라인 배너 | 광고 클릭 보상 문구는 정책 위반 |
| UI | `@toss/tds-mobile` + `@toss/tds-mobile-ait` Provider 필수 | 비게임은 TDS 사용이 정책상 필수 |
| 빌드 | `@apps-in-toss/web-framework@^2.4.1` + `ait build` | 2026-03-23부터 SDK 1.x 업로드 차단 |
| 앱 이름 | `pupcon` (displayName: 댕콘) — 2026-05-04 확정 | — |
| primaryColor | `#FFB1C1` (귀여운 핑크) | — |

## 프로젝트 시나리오 (변경 가능)

- **현재(B)**: 비게임 + 자체 코인 + 보상형광고 + 굿즈/후원 결제
- **(A) 게임 카테고리로 전환 시**: `grantPromotionRewardForGame`으로 토스포인트 직접 지급 가능. 단 콘솔 프로모션 등록 + 비즈월렛 충전 필요. UI 가이드(X 버튼 종료 모달 등) 추가 필요.

## 코드 관례

- **TDS 컴포넌트 우선**: Button, Top, Tab 등 TDS에 있는 건 그것을 씀. 인라인 스타일은 `@toss/tds-colors`의 `colors` 토큰 사용.
- **하드코딩 색상**: 핑크 강조색 `#E64980` / 핑크 배경 `#FFF1F4` 만 의도적으로 사용 중.
- **버전 가드 필수**: 광고/포인트 SDK 호출 전 반드시 `isSupported()` 분기.
  - 통합 광고: 토스앱 5.247.0+
  - 배너 광고: 5.241.0+
  - 게임 프로모션: 5.232.0+
  - 게임 리더보드: 5.221.0+
- **`userEarnedReward` 이벤트에서만 보상 지급**. `dismissed`만으로 지급하면 정책 위반.
- **iframe 사용 금지** (YouTube 임베드만 예외) — 심사 반려 사유.

## 폴더 구조

```
pupcon/
├── CLAUDE.md            ← 지금 이 파일 (Claude Code 자동 로드)
├── README.md            ← 사람이 읽는 워크스페이스 안내
├── docs/                ← 정리·압축한 가이드 문서
│   ├── 01-challenge-rules.md
│   ├── 02-policy-summary.md
│   ├── 03-tds-cheatsheet.md
│   ├── 04-sdk-quickref.md
│   └── refs/            ← 원본 SDK/정책 마크다운 14개 (출처: 앱인토스 공식 docs)
├── design/              ← 와이어프레임, 무드보드, 스크린샷
└── app/                 ← 실제 미니앱 코드 (현재는 비어있음)
```

## 첫 작업 추천

1. `app/` 안에서 `npm create @apps-in-toss/app` 또는 Vite + React 직접 스캐폴딩
2. `package.json`에 `@apps-in-toss/web-framework@^2.4.1`, `@toss/tds-mobile`, `@toss/tds-mobile-ait`, `@toss/tds-colors`, `@emotion/react@^11` 설치
3. 루트를 `TDSMobileAITProvider`로 래핑
4. `granite.config.ts`에서 `webViewProps.type: 'partner'`, `appName: 'pupcon'`, `displayName: '댕콘'`, `primaryColor: '#3182F6'` 설정
5. 데일리 챌린지 → 사진 피드 → 응원 → 베스트 박제 흐름부터 잡기

## 다음 의사결정이 필요한 항목

- [ ] 사진 업로드 방식: 카메라/앨범 권한 + 자체 서버 vs Toss 로그인 후 외부 스토리지(S3 등)
- [ ] 백엔드: 프론트만으로 시연용 mock vs 실제 응원 카운트 동기화
- [ ] 토스페이 결제 흐름 추가 여부 (굿즈/후원)
- [ ] 게임 카테고리(시나리오 A)로 일부 토너먼트 기능 분리 여부

## 참고 링크

- 챌린지 공지: https://toss.im/apps-in-toss/blog/vibecoding-challenge
- 공식 개발자 문서: https://developers-apps-in-toss.toss.im/
- TDS Mobile 시작하기: https://tossmini-docs.toss.im/tds-mobile/start/
