# 디자인 토큰

- 출처: 디자인 아티팩트 `와이어프레임` 페이지 보드 28개의 스타일 값(버전 `1797703847-9f80`, 2026-12-20 확인). 자세한 링크는 `README.md`.
- 와이어프레임에는 값이 보드마다 조금씩 다르게 쓰였다(예: 글자 크기 15개, 모서리 12종). 이 표는 **가장 많이 쓰인 값을 역할 이름으로 묶은 정리안**이고, 디자인이 확정되면 값만 바꾼다.
- 코드에서는 이 표의 값을 `src/shared/styles/tokens.css`의 CSS 변수로만 쓴다. 화면 코드에 값을 직접 쓰지 않는다.
- 와이어프레임에 없는 값은 만들지 않고 `정해지면 채움`으로 둔다.

## 색 (21개)
| 변수 | 값 | 역할 | 근거 |
| --- | --- | --- | --- |
| `--color-text` | `#1C1F25` | 기본 글자, 활성 탭, 어두운 버튼 배경 | 글자색 중 최다(193회) |
| `--color-text-sub` | `#4E535C` | 보조 글자 | 124회 |
| `--color-text-mute` | `#8B95A1` | 흐린 글자(안내, 캡션) | 13회 |
| `--color-text-inverse` | `#FFFFFF` | 어두운·색 배경 위 글자 | 73회 |
| `--color-surface` | `#FFFFFF` | 기본 배경, 카드 | 배경 중 최다(117회) |
| `--color-surface-sub` | `#F2F4F6` | 구역 배경, 칩, 입력창 배경 | 26회 |
| `--color-surface-selected` | `rgba(25, 31, 40, 0.08)` | 모바일 알약 버튼 선택 배경 |
| `--color-surface-mute` | `#F8F9FA` | 가장 옅은 구역 배경 | 20회 |
| `--color-border` | `#D9DDE3` | 구분선, 입력창·카드 테두리 | 45회 |
| `--color-border-sub` | `#E8EBF0` | 옅은 구분선 | 33회 |
| `--color-brand` | `#3182F6` | 강조(BITE 100 카드, 새 리뷰 점) | 홈 카드·점에 사용 |
| `--color-brand-soft` | `#E8F3FF` | 강조의 옅은 배경 | 홈 점 테두리에 사용 |
| `--color-brand-gradient-start` / `-end` | `#3D9BFF` / `#0050D6` | BITE 로고 그라데이션, 검색 결과·저장목록 지도의 고른 핀(`-end`) | 사이드바·헤더 로고 |
| `--color-badge-michelin` | `#8E1B1B` | 미슐랭 뱃지·카드 | 홈 카드, 수상 뱃지 |
| `--color-badge-blueribbon` | `#1E4FA0` | 블루리본 뱃지·카드 | 홈 카드, 수상 뱃지 |
| `--color-text-weak` | `#727780` | 비활성 상단 탭, 안내 링크 | 랭킹 보드 |
| `--color-badge-bite100` | `#8A6D0B` | BITE 100 특화 카테고리 뱃지의 테두리·그림·띠(금색) | 랭킹 보드 순위 행 뱃지 |
| `--color-rating` | `#F2A93B` | 별점 별 | 별 아이콘 |
| `--color-danger-soft` | `#FDECEA` | 오류 박스 배경 | 위치 인증 실패 박스 |
| `--color-overlay` | `rgb(0 0 0 / 45%)` | 사진 위 글자 배경 | 가게 상세 모바일 사진 장수 표시 |
| `--color-streak-bg` / `--color-streak-text` | `#FFF4D6` / `#7A5A00` | "n년 연속 선정" 표시 | BITE 100 보드 |
| `--color-danger` | `#B42318` | 오류 글자, 글자 수를 다 채움 | `리뷰 쓰기` 보드의 글자 수 |

- 성공·경고 색, 다크 모드는 와이어프레임에 없어 정해지면 채운다.
- `#3182F6`(BITE 100 카드)와 같은 파랑 계열로 `#0070FF`, `#0058CC`도 보이지만 역할을 확정할 수 없어 뺐다.

- 이 표 밖에 호버 배경 `--color-surface-hover`(`#E5E8EB`, 웹 헤더 검색바)와 `--filter-hover`(`brightness(0.94)`, 파란 버튼 호버)를 추가했다. 값은 `랭킹 · 웹` 보드의 호버 스타일이다.

## 글꼴·글자 크기 (13개)
| 변수 | 값 | 역할 |
| --- | --- | --- |
| `--font-family` | `'Pretendard Variable', Pretendard, 'Noto Sans KR', system-ui, sans-serif` | 전체 글꼴 (와이어프레임 28개 보드 공통). npm 패키지 `pretendard`(1.3.9, 동적 서브셋 woff2, `font-display: swap`)를 `main.ts`에서 불러온다. 라이선스: SIL OFL 1.1(`public/licenses/pretendard-OFL.txt`) |
| `--font-size-caption` | `11px` | 아주 작은 보조 글자 |
| `--font-size-small` | `12px` | 작은 글자 |
| `--font-size-body-sm` | `13px` | 가장 많이 쓰인 본문(169회) |
| `--font-size-body` | `14px` | 본문 |
| `--font-size-body-lg` | `15px` | 큰 본문(109회) |
| `--font-size-title-sm` | `16px` | 작은 제목 |
| `--font-size-title` | `18px` | 제목 |
| `--font-size-heading` | `20px` | 소제목 |
| `--font-size-heading-lg` | `24px` | 큰 제목 |
| `--font-size-display` | `30px` | 가장 큰 제목 |
| `--font-weight-medium` / `-semibold` / `-bold` | `500` / `600` / `700` | 굵기(700이 최다, 800은 일부) |
| `--letter-spacing-tight` | `-0.02em` | 제목 자간 |

- 17·19·22·26·27·32px도 쓰였지만 가까운 단계로 묶었다. 화면 구현 때 보드와 눈으로 비교해 어긋나면 알려 준다.

## 간격 (10개)
| 변수 | 값 |
| --- | --- |
| `--space-1` ~ `--space-10` | `4px` `6px` `8px` `12px` `16px` `20px` `24px` `32px` `48px` `56px` |

- 보드에서 gap은 6·8·4·10·12px 순으로 많이 쓰였다. 2·3·10·14px은 가까운 단계로 묶었다.

## 모서리 (5개)
| 변수 | 값 | 쓰임 |
| --- | --- | --- |
| `--radius-sm` | `8px` | 작은 요소, 입력창 |
| `--radius-md` | `12px` | 카드(최다 12px·10px) |
| `--radius-lg` | `18px` | 큰 카드(홈 컬렉션 카드) |
| `--radius-xl` | `20px` | 모바일 랭킹 순위 카드 |
| `--radius-full` | `9999px` | 원형(아바타), 알약 칩 |

## 그림자 (6개)
| 변수 | 값 | 쓰임 |
| --- | --- | --- |
| `--shadow-tab-underline` | `inset 0 -3px 0 var(--color-text)` | 활성 탭 밑줄 |
| `--shadow-float` | `0 2px 8px rgba(0, 0, 0, 0.15)` | 떠 있는 작은 요소 |
| `--shadow-card` | `0 1px 3px rgba(25, 31, 40, 0.06)` | 모바일 랭킹 순위 카드 |
| `--shadow-popover` | `0 6px 20px rgba(0, 0, 0, 0.22)` | 지도 툴팁 |

## 모션
와이어프레임에 없어 사람이 정한 값이다. 나타날 때는 빠르게 시작해 천천히 멈추고, 이동은 작게 한다. 자주 누르는 조작일수록 약하게 쓴다.

| 변수 | 값 | 쓰임 |
| --- | --- | --- |
| `--duration-skeleton` | `1.4s` | 로딩 스켈레톤 위로 빛이 한 번 지나가는 시간 |
| `--duration-press` | `0.12s` | 버튼 누름 |
| `--duration-hover` | `0.2s` | 호버·선택 색 바뀜, 팝업 닫힘 |
| `--duration-dialog` | `0.28s` | 팝업 열림, 화면·목록이 서서히 나타남, 알림 |
| `--duration-move` | `0.3s` | 탭 밑줄·알약 배경, 사이드바·하단 바 배경 이동, 모바일 목록 시트, 홈 카드 호버, 저장 버튼 |
| `--duration-reveal` | `0.5s` | 떠오르기, 사진 확대, 평점 막대, 카드 뒤집기 |
| `--duration-stagger` | `0.06s` | 순서대로 나타날 때 한 칸의 간격 |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | 나타날 때 |
| `--ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)` | 자리를 옮길 때, 사라질 때 |
| `--ease-pop` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | 저장 버튼만. 살짝 넘쳤다 돌아온다 |
| `--motion-distance` | `16px` | 떠오르는 거리 |
| `--scale-press`, `--scale-dialog` | `0.97` | 버튼 누름, 팝업 시작 크기 |
| `--scale-photo-hover` | `1.04` | 홈 사진 호버 |
| `--scale-pop` | `0.7` | 저장 버튼 그림과 방금 더한 사진·메뉴의 시작 크기 |
| `--size-tab-line` | `3px` | 움직이는 탭 밑줄 두께 |
| `--gradient-shimmer` | 투명 → 흰색 70% → 투명 | 스켈레톤 위를 지나는 빛 |

- 웹과 모바일에 모두 쓴다. 홈 사진 호버 확대만 마우스 전용이라 웹 폭에만 쓴다.
- 고른 탭 표시는 웹은 밑줄, 모바일은 알약 배경이 미끄러진다. 웹 사이드바와 모바일 하단 바의 선택 배경도 미끄러진다.
- 동작 줄이기 설정이면 `tokens.css`가 시간을 0으로 만들고 스켈레톤은 멈춘다. 새 효과도 위 시간 변수를 쓰면 같이 꺼진다.
- 공통 효과는 `global.css`의 `motion-fade`(서서히), `motion-rise`(순서대로 떠오르기), `motion-dialog`(팝업), `motion-pop`(저장 버튼), `motion-grow`(방금 더한 항목)와 `shared/utils/reveal.ts`의 `v-reveal`(스크롤 등장)을 쓴다.

## 모바일 스크롤·끌기
- 모바일 폭에서는 스크롤바를 모두 숨긴다(`global.css`). 와이어프레임 모바일 보드와 같다.
- 가로로 넘치는 줄에는 `shared/utils/dragScroll.ts`의 `v-drag-scroll`을 붙인다. 터치는 기본 스크롤, 마우스는 끌어서 넘긴다. 화살표나 끝없이 도는 줄은 같은 파일의 `useDragScroll`을 쓴다.
- 아래 시트는 `shared/utils/sheetDrag.ts`의 `useSheetDrag`로 끈다.
- 아래 시트 팝업(`InfoDialog`의 `sheet`, 위치 인증)은 손잡이와 제목 줄을 끌어내려 닫는다(`shared/utils/sheetDismiss.ts`). 팝업이 열린 동안 뒤 화면은 스크롤되지 않는다.
- 입력창 글자는 모바일에서 16px(`--font-size-title-sm`) 이상으로 둔다. 더 작으면 아이폰이 화면을 확대한다.
- 검색창과 팝업의 입력창은 누르면 2px 파란 테두리(`--color-brand`)를 두른다.

## 반응형·크기 (4개)
| 변수 | 값 | 근거 |
| --- | --- | --- |
| 모바일 기준 폭 | `390px` | 모바일 보드 폭 |
| 웹 기준 폭 | `1440px` | 웹 보드 폭 |
| `--container-max` | `1240px` | 와이어프레임의 웹 본문 정렬 폭(홈 헤더 등 3곳, 좌우 안쪽 여백 48px 포함). 구현에서는 아래 `--container-content`를 쓴다 |
| `--container-content` | `1080px` | 웹 본문·상단 헤더 최대 폭. **모든 화면이 `page-container` 클래스(`global.css`)로 쓴다.** 와이어프레임 정렬 폭(1240px − 좌우 48px)보다 좌우 32px씩 좁게 사람이 정함 |
| `--page-gutter` | 웹 `64px` / 모바일 `16px` | 본문·상단 헤더 좌우 여백. 와이어프레임 48px보다 넓게 사람이 정함 |
| 웹/모바일 분기점 | `768px` | 와이어프레임은 390·1440 두 폭만 있어 사람이 정한 값. 이 폭 미만은 모바일, 이상은 웹 |
| 태블릿 구간 | 두지 않음 | 웹/모바일 두 가지만 구현한다(사람 결정) |

### 본문 폭 (웹)
- 웹 화면의 본문과 상단 헤더는 모두 `page-container` 클래스(`src/shared/styles/global.css`)로 폭과 좌우 여백을 맞춘다. 화면마다 폭·여백을 따로 쓰지 않는다.
- 값은 위 표의 `--container-content`(폭), `--page-gutter`(좌우 여백)다. 와이어프레임의 본문 폭(1240px, 좌우 48px)보다 좁게 사람이 정한 값이다.
- 모바일은 좌우 여백 `--page-gutter`(16px)만 쓰고, 화면에 따라 가로 전체를 쓰는 줄(필터 줄 등)은 클래스를 쓰지 않는다.

### 공통 내비게이션 크기 (`와이어프레임` 페이지 기준)
| 대상 | 값 |
| --- | --- |
| 사이드바 좁은 형태 폭 | `76px` (메뉴 칸 높이 76px, 로고 칸 높이 84px) |
| 사이드바 넓은 형태 폭 | `270px` (로고 칸 높이 66px) |
| 모바일 상단 헤더 | 높이 `48px`. 스크롤해도 위에 붙어 있고 뒤가 비친다: 배경 `--color-header-glass`(`#F2F4F6` 78%), 흐림 `--blur-tabbar`. 투명도 줄이기 설정이면 불투명 |
| 하단 고정 바 | 영역 높이 `84px`, 알약형 바 높이 `60px`, 좌우 20px·아래 16px(`--space-tabbar-bottom`, 아이폰은 홈 표시줄에 겹쳐 21px. 사람이 준 당근 앱 화면 기준), 모서리 `30px`, 뒤가 비치는 유리 효과(사람이 정함. 보드는 흰색 95%): 배경 흰색 45→25% `--gradient-tabbar-glass`, 흐림 10px `--blur-tabbar`, 테두리 흰색 60%, 고른 칸 `--color-tabbar-marker`, 그림자 `--shadow-tabbar`(안쪽 빛 반사 + 옅은 바깥 선 + 그림자). 이보다 투명하면 어두운 사진 위에서 글자가 묻힌다. 투명도 줄이기 설정이면 흰색 95% |

- 위 값은 `tokens.css`에 변수로 있다: `--sidebar-rail-width`(76px), `--rail-logo-height`(84px), `--header-height-mobile`(48px), `--tabbar-height`(84px, 아이폰은 아래 여백이 늘어 89px), `--tabbar-pill-height`(60px), `--radius-pill`(30px), `--color-tabbar-bg`(흰색 95%. 가게 상세와 투명도 줄이기 설정에서 쓴다), `--gradient-tabbar-glass`, `--color-tabbar-border`, `--color-tabbar-marker`, `--shadow-tabbar`, `--blur-tabbar`.
- 같이 추가한 크기: `--control-height-field`(검색바 48px), `--control-height-button`(헤더 버튼 40px), `--icon-size-rail`(22px), `--icon-size-tabbar`(24px), `--icon-size-search`(16px).
- 웹 헤더의 로그인 프로필 사진은 `--size-header-avatar`(40px), 닉네임은 `--font-size-header-account`(17px), 누르는 영역(호버 배경) 높이는 52px이다(사람이 정함).
- 웹 헤더 좌우 안쪽 여백은 보드의 48px(`--space-9`)을 쓴다.
- 넓은 사이드바(270px)는 이번에 구현하지 않았다.
- 보드의 `사이드바 · 웹` 폭 284px은 보드 프레임 크기다. 사이드바 본체는 270px이다.

## 랭킹 화면(S05) 크기 (웹 / 모바일)
- 출처: `와이어프레임` 페이지 `랭킹 · 웹`, `랭킹 · 모바일 웹` 보드의 스타일 값. 웹 값이 기본이고, 768px 미만에서 `tokens.css`의 미디어 쿼리가 모바일 값으로 바꾼다.
- 그 밖에 `--space-10`(56px), `--shadow-fab`(떠 있는 "지도로 보기" 버튼)을 추가했다.

| 변수 | 웹 | 모바일 | 쓰임 |
| --- | --- | --- | --- |
| `--font-size-page-title` / `--line-height-page-title` | 27px / 43px | 26px / 1.3 | 화면 제목 |
| `--font-size-rank-number` | 34px | 26px | 1~3위 순위 숫자(이탤릭, 강조색) |
| `--font-size-rank-number-sub` | 30px | 24px | 4위부터의 순위 숫자. 보드에는 없고 사람이 정한 값(한 단계 작게) |
| `--font-size-store-name` | 21px | 17px | 가게 이름 |
| `--font-size-store-score` | 16px | 16px | 평점 숫자. 모바일은 보드 14px보다 크게 사람이 정함 |
| `--font-size-store-meta` | 14px | 13px | 리뷰 수·지역·분야 줄. 모바일은 보드 12px보다 크게 사람이 정했고, 한 줄로 두고 넘치면 끝을 줄인다. 380px보다 좁으면 "리뷰" 글자를 뺀다 |
| `--font-size-filter-tab` | 16px | 15px | 지역·음식 종류 탭 |
| `--size-filter-label` | 72px | (숨김, 특화만 표시) | 필터 줄 왼쪽 이름 칸 |
| `--size-filter-tab-height` | 52px | 46px | 탭 높이 |
| `--size-chip-height` | 34px | 34px | 칩 높이 |
| `--size-area-chip-height` | 36px | 36px | 랭킹 동네 칩 높이. 사람이 정함 |
| `--size-filter-pill-height` | - | 36px | 모바일 지역·음식 종류 알약 버튼 높이 |
| `--size-rank-column` | 56px | 30px | 순위 숫자 칸 |
| `--size-award-badge` | 56px | 52px | 랭킹 행과 선정 명단(S06)의 원형 BITE 100 뱃지 폭(높이는 66/56배). 모바일 보드는 30px이지만 웹과 같은 그림(이름·BITE 100·연도)이 보이도록 사람이 정한 값 |
| `--size-award-label-icon` | 30px | 30px | 가게 상세(S04) 가로형 BITE 100 뱃지의 그림 원. 보드에 없고 사람이 정한 값 |
| `--size-award-popover-badge` | 48px | 48px | 랭킹(S05) 뱃지의 작은 창에 나오는 원형 뱃지. 보드에 없고 사람이 정한 값 |
| `--size-bookmark-button` | 48px | 36px | 북마크 원형 버튼. 모바일은 사람이 정한 값 |
| `--size-store-photo-width` / `-height` | 150 × 100px | 112 × 76px | 가게 사진 |
| `--radius-store-photo` | 10px | 8px | 가게 사진 모서리 |

- 모바일 보드는 `<helmet>` 안 CSS가 템플릿 스타일을 덮어쓴다. 지역·음식 종류는 밑줄 탭이 아니라 알약형 버튼(선택 시 `--color-surface-selected` 배경, 굵은 글자)이고 구분선이 없다. 순위 행은 흰 카드(`--radius-xl` 20px, 좌우 12px 여백, 카드 간격, `--shadow-card`)다.

- 와이어프레임에 없는 팝업의 폭: 기본 `--size-dialog-width`(400px), 순위·선정 기준 `--size-guide-dialog`(520px), 리뷰 사진 전체 보기 `--size-photos-dialog`(720px). 높이는 내용만큼이고 길면 본문만 스크롤된다. 모바일은 좌우 16px 여백을 둔 가운데 창이거나, 고르기·확인 팝업이면 화면 폭을 채운 아래 시트(위쪽 모서리 `--radius-section`)다.

## BITE 100 화면(S06) 크기 (웹 / 모바일)
- 출처: `와이어프레임` 페이지 `BITE 100 선정 · 웹`, `BITE 100 선정 · 모바일 웹` 보드(버전 `1797945474-5554`, 2026-12-22 확인).

| 변수 | 웹 | 모바일 | 쓰임 |
| --- | --- | --- | --- |
| `--size-award-card-badge` | 36px | 32px | 선정 카드의 원형 뱃지 |
| `--size-award-photo-width` / `-height` | 110 × 72px | 112 × 76px | 선정 가게 사진. 모바일은 랭킹 행과 같다(사람이 정함) |

- 명단 행의 원형 뱃지는 `--size-award-badge`를 쓴다. 뱃지 안 글자는 SVG 좌표(56×66)로 그려 글자 크기 토큰이 없다.

## 가게 상세 화면(S04) 크기 (웹 / 모바일)
- 출처: `와이어프레임` 페이지 `가게 상세 · 웹`, `가게 상세 · 모바일 웹` 보드(버전 `1797925027-52c9`, 2026-12-22 확인).

| 변수 | 웹 | 모바일 | 쓰임 |
| --- | --- | --- | --- |
| `--size-detail-photo-row` | 200px | - | 사진 격자 한 줄 높이 |
| `--size-detail-hero-height` | - | 260px | 가로로 넘기는 사진 높이(웹에서는 로딩 틀에만 쓴다) |
| `--size-review-thumb` | 72px | 64px | 간단형 리뷰 카드 사진 |
| `--size-avatar` | 48px | 44px | 리뷰어 사진 |
| `--size-avatar-sm` | 44px | 36px | 간단형 리뷰 카드 리뷰어 사진 |
| `--padding-detail-badge` | 5px 9px | 5px 9px | 이름 위 랭킹·수상 배지 안쪽 여백. 글자는 14 / 13px(사람이 정함) |
| `--size-info-label` | 120px | 88px | 정보 행 이름 칸 |
| `--size-icon-button` | - | 44px | 사진 위 뒤로 버튼 |
| `--control-height-cta` | 52px | 52px | 저장·리뷰 쓰기 버튼 |
| `--size-detail-map-preview` | 320px | 240px | 홈 탭 지도 높이. 보드(180 / 150px)보다 크게 사람이 정함 |
| `--size-detail-map` | 460px | 380px | 지도 탭 지도 높이 |
| `--size-map-pin` | 30px | 26px | 지도 핀 |
| `--size-map-pin-lg` | 36px | 32px | 지도 탭의 큰 핀 |

- 보드의 순위 뱃지 색(`#0058CC` / `#E8F1FF`)은 `--color-brand-gradient-end` / `--color-brand-soft`로, 모서리 16·24px은 `--radius-lg`·`--radius-xl`로 가깝게 맞췄다.

## 검색·검색 결과 화면(S02, S03) 크기 (웹 / 모바일)
- 출처: `와이어프레임` 페이지 `검색 · 웹`, `검색 · 모바일 웹`, `검색 결과 · 웹`, `검색 결과 · 모바일 웹` 보드(버전 `1797956838-c2f4`, 2026-12-23 확인).

| 변수 | 웹 | 모바일 | 쓰임 |
| --- | --- | --- | --- |
| `--size-search-panel` | 760px | (화면 폭) | 검색 패널 최대 폭 |
| `--size-shortcut-width` | - | 168px | 바로가기 카드 최소 폭(글자가 길면 늘어난다) |
| `--size-result-panel` | 440px | (화면 폭) | 결과 목록 폭 |
| `--size-panel-handle-width` / `-height` | 28 × 64px | (숨김) | 목록 접기 버튼 |
| `--size-result-photo-width` / `-height` | 150 × 96px | 150 × 110px | 결과 카드의 대표 사진 |
| `--size-explore-pin` / `-selected` | 26 / 34px | 24 / 30px | 지도 핀, 고른 핀 |
| `--size-sheet-top-low` / `-mid` / `-full` | - | 76 / 50 / 14% | 결과 시트의 위쪽 위치(보드 640·420·120px을 844px 기준 비율로) |

- 보드의 강조색(`#0070FF`)은 `--color-brand`, 바로가기 "근"의 초록(`#2F7D5B`)은 `--color-success`, 검색 패널 그림자는 `--shadow-popover`를 쓴다.

## 홈 화면(S01) 색·크기 (웹 / 모바일)
- 출처: `와이어프레임` 페이지 `메인 · 웹`, `메인 · 모바일 웹` 보드(버전 `1797945474-5554`, 2026-12-23 확인).

| 변수 | 값 | 쓰임 |
| --- | --- | --- |
| `--color-card-new` | `#F5D28A` | 신상 오픈 카드 |
| `--color-trend-bg` | `#E6ECF5` | 트렌드 구역 배경 |
| `--color-title-gradient-end` | `#4B3FC4` | 큰 제목 그라데이션 끝색 |
| `--color-medal-gold` / `-silver` / `-bronze` | `#C9A227` `#9AA3AE` `#B87333` | 모바일 1~3위 |
| `--color-move-up-bg` / `-text` | `#E6F0EA` / `#23613F` | 순위 상승 표시 |
| `--color-rank-badge-bg` | `rgb(0 12 30 / 60%)` | 사진 위 "N위" |
| `--gradient-card-sheen`, `--gradient-photo-shade` | - | 카드 광택, 사진 아래 어둡게 |
| `--shadow-collection`, `-hover` | - | 소개 카드. 모바일은 카드가 작아 더 짧은 그림자를 쓴다 |

| 변수 | 웹 | 모바일 | 쓰임 |
| --- | --- | --- | --- |
| `--font-size-hero` / `--line-height-hero` | 64px / 1.3 | 22px / 30px | 큰 제목(굵기는 보드 800 대신 700) |
| `--font-size-hero-sub` | 19px | (숨김) | 제목 아래 문구 |
| `--font-size-section` | 26px | 20px | 구역 제목 |
| `--space-section` / `--space-hero-top` / `--space-home-bottom` | 112 / 72 / 160px | 28 / 18 / 36px | 구역 사이, 위, 아래 여백 |
| `--radius-section` | 28px | 24px | 구역 모서리 |
| `--size-collection-width` / `-height` | 316 × 400px | 120 × 148px | 소개 카드 |
| `--size-collection-padding` / `-gap`, `--radius-collection` | 24 / 20 / 28px | 12 / 8 / 26px | 소개 카드 |
| `--size-collection-art`, `--space-collection-art` | 176 / 84px | 52 / 38px | 소개 카드 그림의 크기와 아래 간격. 그림은 흰색과 옅은 흰색으로 그리고 포인트 한 곳만 `--color-art-accent`를 쓴다. 보드에 없고 사람이 정한 값 |
| `--font-size-collection-kicker` / `-title` / `-title-lg` / `-sub` | 13 / 30 / 34 / 15px | 10 / 17 / 17 / 11px | 소개 카드 글자 |
| `--collection-stagger-1` ~ `-4` | 57 / 22 / 79 / 44px | 28 / 10 / 34 / 14px | 카드의 위아래 어긋남 |
| `--size-arrow-button` | 40px | (숨김) | 좌우 넘김 버튼 |
| `--size-rank-photo` | 220px | - | 1~3위 사진 |
| `--size-rank-thumb` / `--size-medal` | - | 56 / 22px | 모바일 1~3위 |
| `--size-trend-width` / `-height`, `--font-size-trend-number` | 150 × 200px, 64px | 132 × 184px, 56px | 트렌드 카드 |
| `--size-live-card` / `--size-live-thumb` / `--size-live-dot` | 320 / 72 / 10px | 260 / 60 / 10px | 리뷰 띠 |
| `--duration-marquee-item` | 10s | 6.3s | 리뷰 띠에서 카드 하나가 지나가는 시간 |

## 로그인·회원가입 팝업(S10) 색·크기
- 와이어프레임에 없어 사람이 정한 값이다. 팝업 폭은 `--size-dialog-width`를 같이 쓴다.

| 변수 | 값 | 쓰임 |
| --- | --- | --- |
| `--blur-backdrop` | `8px` | 팝업 뒷배경 흐림 |
| `--color-brand-disabled` | `#A3C7FA` | 비활성 주요 버튼 |
| `--color-success` | `#23613F` | 사용 가능·비밀번호 일치 안내 |
| `--color-google-red` `-blue` `-yellow` `-green` | Google 브랜드 색 | Google 로고 |

## MY 화면(S09) 색·크기 (웹 / 모바일)
- 출처: `와이어프레임` 페이지 `MY · 웹`, `MY · 모바일 웹` 보드(버전 `1797956838-c2f4`, 2026-12-23 확인).

| 변수 | 값 | 쓰임 |
| --- | --- | --- |
| `--color-avatar-figure` | `#C9C2B9` | 사진이 없을 때 아바타 실루엣 |
| `--color-chart-bar` | `#CFC8BF` | 별점 분포의 기본 막대(가장 많은 구간은 `--color-brand`) |
| `--color-compare-text` | `#0043A8` | BITE 평균 비교 문구 |

| 변수 | 웹 | 모바일 | 쓰임 |
| --- | --- | --- | --- |
| `--size-my-width` | 680px | (화면 폭) | 본문 내용 폭 |
| `--size-my-avatar` / `--size-avatar-badge` | 76 / 26px | 60 / 22px | 프로필 사진, 카메라 배지 |
| `--font-size-my-title` | 27px | 22px | "MY" 제목 |
| `--font-size-profile-name` / `--font-size-my-section` | 22 / 19px | 18 / 17px | 닉네임, "내 평점" |
| `--font-size-my-rating` / `--size-my-rating-star` | 56 / 42px | 44 / 30px | 평균 평점과 별 |
| `--size-rating-chart` | 180px | 150px | 별점 분포 그래프 높이 |

- 비교 문구 배경(`#FBEDEA`)은 `--color-danger-soft`, "수정" 버튼 색(`#F3F4F6`)은 `--color-surface-sub`, 보드의 강조색(`#0070FF`)은 `--color-brand`를 쓴다.

## 내 리뷰 지도 화면(S13) 색·크기 (웹 / 모바일)
- 출처: `와이어프레임` 페이지 `내 리뷰 지도 · 웹`, `내 리뷰 지도 · 모바일 웹` 보드(버전 `1797985182-3436`, 2026-12-23 확인).

| 변수 | 값 | 쓰임 |
| --- | --- | --- |
| `--color-pin-korean` / `-chinese` / `-japanese` / `-cafe` | `#C0392B` `#B5651D` `#2C6E8F` `#6B4E3D` | 음식 종류별 핀 색 |
| `--color-pin-ring` | `rgb(229 72 45 / 35%)` | 고른 핀의 테두리 |

| 변수 | 웹 | 모바일 | 쓰임 |
| --- | --- | --- | --- |
| `--size-review-map` | 620px | 460px | 지도 높이 |
| `--size-cluster-base` / `--size-cluster-step` | 34 / 6px | 같음 | 지역 묶음 원의 지름(기본 + 가게 수 × 6px, 8곳까지 커진다) |
| `--font-size-cluster-name` | 10px | 같음 | 묶음 원 안의 지역 이름 |
| `--size-review-pin` / `--size-review-pin-selected` | 32 / 40px | 같음 | 가게 핀 |
| `--size-cluster-popup` / `--size-cluster-popup-list` | 200 / 120px | 같음 | 지역 말풍선 폭, 가게 목록의 최대 높이(넘으면 스크롤) |
| `--size-pin-popup` / `--size-popup-photo` | 260 / 48px | 220 / 48px | 가게 말풍선 폭, 사진 |
| `--size-review-skeleton` | 260px | 같음 | 로딩 중 카드 높이 |

- 보드의 "삭제" 색(`#0058CC`)은 `--color-brand`, 지도 배경(`#EEF3F6`)은 `--color-surface-sub`를 쓴다.

## 위치 인증·리뷰 쓰기 화면(S08) 크기 (웹 / 모바일)
- 출처: `와이어프레임` 페이지 `위치 인증 · 웹`, `위치 인증 · 모바일 웹`, `리뷰 쓰기 · 웹`, `리뷰 쓰기 · 모바일 웹` 보드(버전 `1797985182-3436`, 2026-12-23 확인).

| 변수 | 웹 | 모바일 | 쓰임 |
| --- | --- | --- | --- |
| `--size-verify-dialog` | 520px | (화면 폭) | 위치 인증 창 폭 |
| `--size-write-width` | 640px | (화면 폭) | 리뷰 쓰기 본문 폭 |
| `--size-write-store-photo` | 56px | 48px | 가게 사진 |
| `--size-rating-input-star` / `--font-size-rating-input` | 56 / 36px | 48 / 30px | 별점 입력의 별, 점수 |
| `--size-rating-number-input` | 84px | 같음 | 별점 직접 입력 칸 폭 |
| `--size-photo-slot` | 120px | 96px | 사진 칸 높이. 리뷰 카드의 사진(가게 상세, 내 리뷰)도 쓴다 |
| `--size-remove-button` | 28px | 같음 | 사진·메뉴 빼기 버튼 |
| `--size-write-textarea` | 220px | 180px | 리뷰 내용 입력창 최소 높이 |

- 인증 실패 글자색(`#003FA0`)은 `--color-compare-text`, 성공 색(`#E7F3EC` / `#1F5F3C`)은 `--color-move-up-bg` / `--color-success`, 사진 추가 점선은 `--color-chart-bar`를 쓴다.

## 저장·저장목록 지도 화면 색·크기 (웹 / 모바일)
- 출처: `와이어프레임` 페이지 `저장 · 웹/모바일 웹`, `저장목록 지도 · 웹/모바일 웹` 보드(버전 `1797985182-3436`, 2026-12-23 확인).

| 변수 | 값 | 쓰임 |
| --- | --- | --- |
| `--color-border-dashed` | `#CFC9C1` | "새 목록" 점선 |
| `--opacity-closed` | `0.5` | 폐업 가게 흐림(보드에 값이 없어 제안값) |

| 변수 | 웹 | 모바일 | 쓰임 |
| --- | --- | --- | --- |
| `--font-size-saved-title` | 27px | 18px | "나의 저장목록" |
| `--font-size-saved-section` | 22px | 18px | "내가 저장한 가게" |
| `--size-saved-thumb` | 72px | 60px | 저장한 가게 사진 |
| `--size-list-store-thumb` | 64px | 52px | 저장목록 지도 가게 사진 |
| `--size-saved-panel` | 420px | (시트) | 저장목록 지도 왼쪽 목록 폭 |
| `--size-saved-sheet-top-low` `-mid` `-full` | - | 71 / 43 / 11% | 모바일 목록 시트 위치 3단계 |

- 보드와 다르게 가까운 기존 토큰을 쓴 것: 카드 모서리 14·16px → `--radius-md`, 알약 버튼 18px → `--radius-full`, 저장목록 칸 간격 28px → `--space-7`, 웹 구역 간격 72px → `--space-10`, 핀 30·38px → `--size-map-pin`·`--size-map-pin-lg`(모바일 26·32px).
