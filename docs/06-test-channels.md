## 테스트 채널 (TDS 정책 반영)

`@toss/tds-mobile`은 **모듈 로드 시점에 호스트네임 화이트리스트**를 검사하고, 외부 호스트에서는 throw하도록 설계되어 있어요. 일반적인 미리보기 URL 공유 패턴이 막혀있다는 뜻이에요.

> ❗ 일반 dev 미리보기 URL(`*.trycloudflare.com`, `*.ngrok.io`, `*.vercel.app` preview 도메인 등)을 외부에서 열면\
> `Error: @toss/tds-mobile은 앱인토스 개발에만 사용할 수 있어요.` 가 발생하면서 화면이 비어요.

이건 **정책 위반이 아니라 의도된 보호**입니다. TDS는 토스앱 안 또는 로컬 개발 환경에서만 동작해야 한다는 정책의 강제 메커니즘이에요.

---

## 검증된 통과 호스트

| 호스트 | 용도 |
|---|---|
| `localhost`, `127.0.0.1` | 본인 PC 개발 |
| `192.168.x.x` (사설 LAN) | 같은 와이파이 휴대폰 테스트 |
| `tossmini-docs.toss.im` | 토스 공식 문서 |
| 그 외 토스 내부 도메인 일부 | (콘솔 등록된 미니앱) |

`*.vercel.app`, `*.trycloudflare.com`, `*.ngrok.io`, `*.netlify.app`, `*.github.io` 모두 **차단**.

---

## 권장 테스트 흐름 3단계

### 1) 로컬 PC 브라우저
```sh
cd app
npm run dev
# → http://localhost:3000
```
PC 크롬 DevTools → 디바이스 모드 (iPhone 14 Pro 등) 로 모바일 확인.

### 2) 같은 와이파이 휴대폰
`npm run dev` 출력에서:
```
- Local:   http://localhost:3000
- Network: http://192.168.75.123:3000   ← 이걸 휴대폰 브라우저에 입력
```
- PC와 휴대폰이 **같은 와이파이**에 있어야 해요
- 윈도우 방화벽이 3000 포트를 막을 수 있음 → "허용" 클릭
- LAN IP는 PC마다 다르므로 `npm run dev` 출력의 Network 라인을 매번 확인

### 3) 토스앱 안에서 (외부인 공유의 정석)

이게 유일한 "외부 공유 가능" 채널이에요.

#### 사전 준비
1. **Vercel 등 어디든 배포**하고 production URL 확보 (예: `https://pupcon.vercel.app`)
   - **단**: 그 URL을 일반 모바일 브라우저에서 열면 여전히 throw — 토스앱 안에서만 정상 동작
2. **앱인토스 콘솔에 미니앱 등록**
   - https://developers-apps-in-toss.toss.im/ 에서 워크스페이스 + 미니앱 생성
   - 타입: WebView (External / Partner)
   - "앱 URL" 필드에 Vercel production URL 입력
3. **콘솔에서 QR 발급**
4. **QR 스캔으로 토스앱에서 미니앱 진입** → 토스앱이 WebView에 `window.__appsInToss` 글로벌을 주입해서 TDS 화이트리스트 우회

#### 외부 친구한테 공유하기
- 콘솔이 발급하는 **딥링크 URL**(supertoss://... 또는 toss.me/... 형식)을 카톡으로 공유
- 친구가 토스앱이 깔린 휴대폰에서 링크를 누르면 토스앱 안에서 미니앱이 열림
- 토스앱이 안 깔려있으면 자동으로 설치 안내

---

## 자주 막히는 곳

### "휴대폰에서 LAN IP로 접속이 안 돼요"
- 윈도우 방화벽이 Node.js를 차단했을 가능성 → 처음 `npm run dev` 시 떴던 권한 요청에서 "허용" 안 누른 케이스. 윈도우 방화벽 설정에서 Node.js 인바운드 허용
- VPN 켜져 있으면 LAN 분리될 수 있음 → 끄기

### "콘솔 등록은 했는데 토스앱에서도 빈 화면이에요"
- Vercel 배포된 production 빌드가 클라이언트에서 throw 했을 가능성
- 브라우저 DevTools 원격 디버깅 (chrome://inspect) 으로 토스앱 WebView 콘솔 확인
- `window.__appsInToss` 가 주입되었는지, `getAppsInTossGlobals()` 가 정상인지 점검
- TDS 사용 부분을 일시적으로 주석 처리해서 어디서 throw되는지 격리

### "외부 친구한테 일반 URL로 보여주고 싶어요"
- 정책상 불가. 토스앱 콘솔의 딥링크 또는 QR 코드 공유로 우회

---

## 출시 전 체크리스트 (이 채널 구조 기반)

- [ ] 로컬 PC 에서 모든 라우트가 throw 없이 렌더 (`localhost:3000` 직접)
- [ ] 같은 와이파이 휴대폰에서 LAN IP 접속 (`192.168.x.x:3000`) 시 정상 렌더
- [ ] Vercel production 배포 완료 (콘솔에 등록할 URL 확보)
- [ ] 앱인토스 콘솔에 미니앱 등록 + 권한/광고그룹/콜백 URL 설정
- [ ] 콘솔 QR로 실토스앱에서 진입 → 모든 흐름(출품/투표/순위/마이) 동작
- [ ] 광고 SDK 통합 후 보상형 광고 시청 → `userEarnedReward` → 출품권 발급 흐름 검증
