# TDS Mobile 치트시트

비게임 미니앱은 **TDS 사용이 정책상 필수**예요. 이 문서는 자주 쓰는 컴포넌트만 빠르게 정리한 거예요.\
공식 문서: https://tossmini-docs.toss.im/tds-mobile/

## 설치

```bash
npm install @toss/tds-mobile @toss/tds-mobile-ait @toss/tds-colors @emotion/react@^11 react@^18 react-dom@^18
```

## Provider 래핑 (필수)

```tsx
import { TDSMobileAITProvider } from '@toss/tds-mobile-ait';

createRoot(document.getElementById('root')!).render(
  <TDSMobileAITProvider>
    <App />
  </TDSMobileAITProvider>
);
```

## 컬러 토큰

```tsx
import { colors } from '@toss/tds-colors';

<div style={{ backgroundColor: colors.blue500, color: colors.grey900 }} />
```

## Button

```tsx
import { Button } from '@toss/tds-mobile';

<Button color="primary" variant="fill" size="xlarge" display="block" onClick={...}>
  버튼
</Button>
```

| Prop | 값 |
| --- | --- |
| `color` | `'primary' \| 'danger' \| 'light' \| 'dark'` (기본 primary) |
| `variant` | `'fill' \| 'weak'` (기본 fill) |
| `size` | `'small' \| 'medium' \| 'large' \| 'xlarge'` (기본 xlarge) |
| `display` | `'inline' \| 'block' \| 'full'` (기본 inline) |
| `loading` | `boolean` |
| `disabled` | `boolean` |
| `as` | `'button' \| 'a'` (a 태그 시 `href` 필수) |

## Top (페이지 상단)

```tsx
import { Top } from '@toss/tds-mobile';

<Top
  title={<Top.TitleParagraph size={22}>댕콘 🐶</Top.TitleParagraph>}
  right={<Top.RightButton onClick={...}>설정</Top.RightButton>}
  upperGap={0}
  lowerGap={0}
/>
```

## Tab

```tsx
import { Tab } from '@toss/tds-mobile';

<Tab size="large" selectedTabIndex={0} onSelectTab={(idx) => ...}>
  <Tab.Item>피드</Tab.Item>
  <Tab.Item>챌린지</Tab.Item>
  <Tab.Item>마이</Tab.Item>
</Tab>
```

## Dialog (확인/취소)

```tsx
import { ConfirmDialog, Button } from '@toss/tds-mobile';

const [open, setOpen] = useState(false);
<ConfirmDialog
  open={open}
  onClose={() => setOpen(false)}
  title="삭제할까요?"
  description="삭제 후 복구할 수 없어요."
  cancelButton={<Button color="light" variant="weak">취소</Button>}
  confirmButton={<Button color="danger" variant="fill">삭제</Button>}
/>
```

## BottomSheet

```tsx
import { useBottomSheet } from '@toss/tds-mobile';

const { open, close } = useBottomSheet();
open({
  header: '필터',
  children: <FilterPanel />,
  closeOnDimmerClick: true,
});
```

## Toast

```tsx
import { Toast } from '@toss/tds-mobile';

<Toast position="bottom" open={open} onClose={() => setOpen(false)}>
  저장됐어요
</Toast>
```

## Asset (이미지/아이콘)

```tsx
import { Asset } from '@toss/tds-mobile';

<Asset.Image src={dog.imageUrl} alt={dog.name} frameShape="rounded" />
<Asset.Icon name="heart" />
```

## TextField / TextArea

```tsx
import { TextField, TextArea } from '@toss/tds-mobile';

<TextField placeholder="강아지 이름" value={name} onChange={...} />
<TextArea placeholder="한 줄 자랑" height={120} />
```

## ListHeader / TableRow

```tsx
import { ListHeader, TableRow } from '@toss/tds-mobile';

<ListHeader title="내 댕댕이" right={<Button size="small">전체보기</Button>} />
<TableRow left="응원 받은 횟수" right="213" align="space-between" />
```

## Typography 규칙

- 폰트 크기/라인 높이 **하드코딩 금지** — 토큰을 사용
- 큰 텍스트 모드 (iOS xLarge ~ xxxLarge / Android % 단위) 자동 대응됨
- 자세한 토큰 표는 https://tossmini-docs.toss.im/tds-mobile/foundation/typography/ 참고

## 마이그레이션 주의

- `@toss-design-system/*` scope는 deprecated → `@toss/tds-*` 로 마이그레이션 필요
- `@toss/tds-mobile` v1.x → v2.x 시 컴포넌트 이름/prop 변경 있음 (자동 마이그레이션 도구 제공)

## 자주 쓰는 hex (의도적 하드코딩)

| 용도 | hex |
| --- | --- |
| 핑크 강조색 (CTA, 강조 텍스트) | `#E64980` |
| 핑크 배경 (배지, 카드) | `#FFF1F4` |
| 브랜드 primary | `#FFB1C1` |

가능하면 위 색도 차후 토큰화하는 게 좋아요.
