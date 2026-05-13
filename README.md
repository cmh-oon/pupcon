# 댕콘 (pupcon) 미니앱 워크스페이스

AppsInToss 바이브코딩 챌린지 (테마: "귀여운게 최고야") 출품용 미니앱 작업 공간이에요.

## 폴더 안내

| 폴더/파일 | 용도 |
| --- | --- |
| `CLAUDE.md` | Claude Code 자동 로드 컨텍스트. 결정사항·제약·관례 요약 |
| `README.md` | 지금 읽고 있는 파일 |
| `docs/` | 정리한 가이드 문서 (챌린지 규칙, 정책, TDS, SDK 참조) |
| `docs/refs/` | 앱인토스 공식 마크다운 14개 원본 백업 |
| `design/` | 와이어프레임, 무드보드, 스크린샷 등 디자인 자산 |
| `app/` | 실제 미니앱 코드 (현재 비어있음) |

## 시작하기

1. **Claude Code를 이 폴더에서 실행하세요.** `CLAUDE.md`가 자동으로 로드돼서 프로젝트 컨텍스트가 잡혀요.
2. `docs/01-challenge-rules.md` ~ `docs/04-sdk-quickref.md` 순서로 빠르게 훑어보세요.
3. `app/` 안에서 미니앱 스캐폴딩 시작.

## 주요 결정 (요약)

- **테마**: 귀여움 — 강아지 사진 자랑 + 응원 + 자체 코인
- **카테고리**: 비게임 (`partner`)
- **보상 모델**: 자체 "댕댕이 코인" (토스포인트 직접 지급은 게임 카테고리 전용이라 제외)
- **빌드**: `@apps-in-toss/web-framework@^2.4.1`, `ait build`
- **UI**: TDS Mobile 필수 (`@toss/tds-mobile` + `@toss/tds-mobile-ait`)

자세한 결정 배경은 `CLAUDE.md` 와 `docs/02-policy-summary.md` 참고.

## 챌린지 일정

- 출품 마감: **2026-05-24**
- 결과 발표: 2026년 6월 마지막 주
