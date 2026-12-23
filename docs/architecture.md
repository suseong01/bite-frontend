# 아키텍처 규칙

도메인 단위로 나눈 Vue 3 SPA. **도메인 하나 = `src/domains/<도메인>` 폴더 하나.**
도메인 9개(`auth`, `common`, `store`, `review`, `follow`, `ranking`, `award`, `myp`, `admin`)는 백엔드와 같다. 이 규칙과 다르게 해야 하면 구현 전에 사람에게 묻는다.

## 도메인 소유권 (이 기능은 어느 도메인 것인가)
새 파일을 어디에 둘지 정할 때 쓴다. 화면 코드만 봐서는 알 수 없다. 기능 의미는 `docs/features/`, API는 `docs/apis/`를 본다.

| 도메인 | 소유 기능 |
| --- | --- |
| auth | 자체 로그인·회원가입, 구글 OAuth, 토큰 발급·재발급·로그아웃, 회원 기본 정보·탈퇴 |
| common | 카테고리·지역·테마 마스터 데이터, 파일 업로드 등 도메인 공통 기능 |
| store | 맛집 조회·검색·지도, 테마별 가게, 미쉐린·블루리본 수상, 메뉴(확장), 폐업·정보수정 제보, 저장(가고 싶은 곳), 검색 기록, 최근 본 가게 |
| review | 리뷰 작성·수정·삭제, 리뷰 메뉴·사진, 좋아요·북마크·신고, 리뷰어 신뢰도·가게 가중 평점 표시 |
| follow | 회원 간 팔로우·언팔로우, 팔로워·팔로잉 목록 |
| ranking | 분야·지역별 실시간 랭킹, 트렌드 랭킹, 트렌드 키워드 |
| award | 연 1회 BITE 100 조회 |
| myp | 마이페이지(프로필·활동 요약·내 지도 핀 색상 설정). 다른 도메인의 데이터는 `pages/`에서 조합한다 |
| admin | 회원 제재, 신고·제보 처리, 가게 좌표 보정·수상·테마 관리, 배치 수동 실행 및 이력 조회 |

- `common`도 `shared`가 아닌 하나의 도메인이다. 비즈니스 데이터(카테고리·지역·테마)나 API를 가지면 `common`에 두고, 기술 설정·공통 UI·유틸만 `shared`에 둔다.

## 규칙
- **컴포넌트·페이지**는 axios를 직접 부르지 않는다. 자기 도메인의 `api/` 함수와 `stores/`를 쓴다.
- **다른 도메인**은 그 도메인의 `index.ts`에 공개된 것만 import한다. 다른 도메인의 내부 경로(`@/domains/store/api/...`)를 직접 import하지 않는다. ESLint `no-restricted-imports`로 막는다.
- **import 방식**: 같은 도메인 안은 상대 경로, 다른 도메인은 `@/domains/<도메인>`만 쓴다. 도메인 안 파일이 상대 경로로 도메인 밖으로 나가는 것(예: `../../review/api/...`)도 금지하고, `shared/`·`pages/`·`router/`에서도 도메인은 항상 `@/domains/<도메인>` 별칭으로만 가져온다. 규칙은 `eslint.config.ts`에 있다.
- **`index.ts`**는 다른 곳이 실제로 쓰는 것만 export한다. 필요해질 때 하나씩 만들고, 도메인 전체를 다시 export(barrel)하지 않는다.
- **`auth`, `common`**은 다른 도메인을 import하지 않는다. 그 밖의 도메인끼리는 호출 방향을 정하지 않지만 순환 import는 만들지 않는다.
- **여러 도메인을 섞는 일은 `pages/`가 한다.** 예: 가게 상세 화면이 `store`와 `review`를 각각 가져와 조립한다. 한 도메인이 다른 도메인의 화면을 조립하려고 import하지 않는다.
- **여러 도메인이 같이 쓰는 타입·UI**(예: 가게 카드, 리뷰 카드 객체)는 `shared/`로 올린다. `docs/apis/conventions.md`에서 여러 API가 같이 쓰는 객체로 정의된 것이 후보다.
- **`shared`**에는 axios 인스턴스·인터셉터, 공통 타입, 공통 UI, 유틸만 둔다. 업무 로직 금지. `shared`는 도메인을 import하지 않는다.
  - 인터셉터가 토큰을 알아야 하는 문제는 연결 구멍으로 푼다. `shared/api`는 토큰을 어떻게 얻는지 모르고, `auth` 도메인(또는 `main.ts`)이 앱 시작 때 한 번 등록한다.
- **`shared`는 `index.ts`로 import한다.** 예: `import { api, ApiError } from '@/shared/api'`, `import type { PageResponse } from '@/shared/types'`. `index.ts`는 외부에서 쓰는 것만 이름으로 export하고 `export *`는 쓰지 않는다.
- **라우터**(`src/router/`)는 `pages/`를 import한다. `domains/`와 `shared/`는 `pages/`를 import하지 않는다.
- **업무 판단은 서버가 한다.** 본인 데이터 확인, 위치 검증, 제재 회원 제한 같은 규칙을 프론트에 구현하지 않고 서버가 준 에러 `code`로 분기한다. 프론트의 입력 검증은 사용 편의(UX)를 위한 것이고 보안 판단이 아니다.
- **요청·응답 타입**을 분리하고 타입 이름 앞에 도메인을 붙이는 것을 권장한다. 예: `StoreDetailResponse`, `ReviewCreateRequest`.

```ts
// shared/api/client.ts — 연결 구멍만 만들어 둔다
export function setAuthHandlers(h: {
  getAccessToken: () => string | null
  refresh: () => Promise<string | null> // 새 Access Token, 실패하면 null
  onAuthFail: () => void // 로그인 화면으로 보내기 등
}) {
  /* 인터셉터가 이 함수들을 불러 쓴다 */
}

// main.ts 또는 auth 도메인 — 앱 시작 때 한 번 등록한다
setAuthHandlers({ getAccessToken, refresh, onAuthFail })
```

## 다른 도메인의 데이터가 필요할 때
1. 여러 도메인을 한 화면에 보여 주는 것이면 `pages/`에서 각 도메인의 공개 export를 가져와 조립한다.
2. 도메인 코드 안에서 다른 도메인의 기능이 필요하면, 그 도메인 `index.ts`에 공개된 것이 있는지 본다. 있으면 그것만 쓴다.
3. 없으면 **제공하는 도메인의 `index.ts`에 export를 추가**해야 한다. 추가하기 전에 사람에게 확인받는다. 무엇을 밖에 내놓을지는 제공하는 쪽이 정한다.
4. 둘 이상이 같이 쓰는 타입·UI면 `shared/`로 올린다.
5. 쓰는 쪽에서 남의 내부 경로를 import하지 않는다.

```ts
// domains/store/index.ts (제공하는 쪽) — 실제로 쓰이는 것만 공개
export { fetchStoreDetail } from './api/storeApi'
export type { StoreDetailResponse } from './types/store'

// pages/StoreDetailPage.vue (조립하는 쪽)
import { fetchStoreDetail } from '@/domains/store'    // 허용
import { fetchStoreReviews } from '@/domains/review'  // 허용
// import { fetchStoreDetail } from '@/domains/store/api/storeApi' // 금지
```

## 폴더 구조
도메인으로 먼저 나눈다. 필요한 폴더만 만든다.

```text
src/
├── main.ts
├── App.vue
├── router/
├── pages/
├── domains/
│   └── <도메인>/
│       ├── api/
│       ├── components/
│       ├── stores/
│       ├── types/
│       └── index.ts
└── shared/
    ├── api/
    ├── components/
    ├── types/
    └── utils/
```

## API 함수 위치
- 경로와 요청·응답은 API 명세서(`docs/apis/`)와 글자 그대로 같게 쓴다. API 문서 1개 = `api/` 함수 1개.
- API 함수는 경로 첫 단어(또는 API 명세서에 지정된 도메인)와 같은 이름의 `domains/<도메인>/api/`에 둔다. 명세서 비고에 다른 도메인이 지정되어 있을 때만 예외.
