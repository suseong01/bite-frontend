# BITE 프론트엔드 — 에이전트 작업 규칙

BITE의 프론트엔드. 방문한 사람만 리뷰를 쓸 수 있는 맛집 리뷰 서비스로, 평점은 단순 평균이 아니라 리뷰어의 신뢰도(분야별 활동량, 팔로워, 별점 성향 보정)를 가중해 계산한다.
가중 평점으로 분야·지역별 실시간 랭킹을 만들고, 연 1회 BITE 100을 선정해 보여준다.
사용자는 지도에서 맛집을 찾고 방문 기록을 핀으로 남긴다. 백엔드는 별도 레포(`suseong01/bite-backend`)이고 API 명세가 계약이다.

## 스택
- Vue 3 · Vite · TypeScript · Vue Router · Pinia · axios
- 코드 규칙: ESLint + Prettier / 테스트: Vitest
- Node 24 LTS 권장 (`package.json`의 `engines`는 22.18+ 또는 24.12+). 그 이상 버전도 동작은 하지만 CI는 24 기준이다.

## 명령
- 설치: `npm install` / 실행: `npm run dev` (백엔드 8080으로 Vite proxy)
- 점검: `npm run verify` (lint·format 검사, 테스트, type-check·build까지 실행. 검사만 하고 파일은 고치지 않는다). 위반이 나오면 자동 수정 `npm run lint`, `npm run format`으로 고친 뒤 다시 돌린다.
- 테스트: `npm run test`. 테스트 파일은 코드 옆에 `*.test.ts`로 둔다 (예: `shared/api/client.test.ts`). 지금은 로직만 테스트하며, 컴포넌트 테스트용 `@vue/test-utils`·`jsdom` 추가는 사람에게 먼저 묻는다.
- 백엔드를 띄워야 실제 API가 동작한다. 아직 구현 안 된 API는 mock으로 개발한다.
- 작업이 끝나면 `npm run verify`가 통과하는지 확인한다. PR 전에도 필수다.

## 먼저 읽을 문서
| 이럴 때 | 읽을 파일 |
| --- | --- |
| 파일을 만들거나 위치를 정할 때, 다른 도메인의 기능이 필요할 때 | `docs/architecture.md` (도메인 소유권, import 규칙, 폴더 구조) |
| 기능의 의미를 알아야 할 때 | 이슈에 적힌 기능 ID의 `docs/features/<도메인>/FUNC-<도메인>-<번호>.md` |
| API를 호출할 때 | 이슈에 적힌 API ID의 `docs/apis/<도메인>/API-<도메인>-<번호>.md` + 공통 규약 `docs/apis/conventions.md` |
| 에러 코드를 처리할 때 | 그 코드가 있는 `docs/apis/<도메인>/error-codes.md`. 어느 도메인 파일인지 모르면 코드 이름으로 `docs/apis/` 아래 `error-codes.md`들을 검색한다 |
- `docs/features/`, `docs/apis/` 폴더 전체는 읽지 않는다. 이슈에 적힌 ID의 파일과 필요한 도메인의 `error-codes.md`만 읽고, 파일이 없으면 추측하지 말고 묻는다. 폴더 이름은 ID의 도메인을 소문자로 쓴다. 예: `API-AUTH-004` → `docs/apis/auth/API-AUTH-004.md`
- `docs/apis/`, `docs/features/`는 백엔드 레포(`suseong01/bite-backend`)의 `docs/`를 복사한 것이다. 원본은 백엔드 레포이고, 명세가 바뀌면 이쪽 복사본도 갱신한다.
- `features/` 문서의 facade·Service·Mapper는 백엔드 구현 용어다. 프론트는 무시하고 화면·API 부분만 본다.
- `conventions.md`에서는 응답 형식, 에러 코드, 인증, 시각·ID 형식 섹션만 프론트에 해당한다. 필터·예외 처리 구조 같은 서버 구현 섹션은 무시한다.
- 도메인은 `auth`, `store`, `myp`(마이페이지), `review`, `ranking`, `award`, `follow`, `admin`, `common` 9개다. 백엔드와 같다.
- 폴더 구조 (`src/`): `domains/<도메인>/`(api, components, stores, types, `index.ts`), `pages/`(화면, 여러 도메인 조립), `shared/`(공통 API·UI·타입·유틸), `router/`. 자세한 규칙은 `docs/architecture.md`.
- 다른 도메인은 그 도메인의 `index.ts`에 공개된 것만 import한다. 여러 도메인을 섞는 건 `pages/`가 하고, 같이 쓰는 타입·UI는 `shared/`로 올린다.

## 코드 스타일
- ESLint + Prettier를 따른다. 작은따옴표, 세미콜론 없음, 한 줄 최대 120자, 들여쓰기는 스페이스 2칸. 주변 코드의 스타일에 맞춘다.
- API 문서 1개 = `api/` 함수 1개. 파일·함수 주석에 근거 API ID를 적는다. 예: `// API-AUTH-004`
- 화면·스토어 주석에는 근거 기능 ID를 적는다. 예: `// FUNC-REVIEW-003`

## API 호출 규칙
- 모든 응답은 `{ success, code, message, data }`. 실패는 `code`로 분기하고 `message`는 화면에 그대로 보여 줘도 된다.
- Access Token은 Pinia 메모리에만 둔다. localStorage, sessionStorage 금지.
- `Authorization: Bearer {accessToken}`. 쿠키(Refresh)를 쓰는 `/api/auth/*`만 `withCredentials: true`.
- `401 TOKEN_EXPIRED`면 `POST /api/auth/refresh` 후 원래 요청을 1회만 재시도한다.
- 구글 로그인은 AJAX가 아니라 `/oauth2/authorization/google`로 페이지 이동한다.
- 목록은 `page`(0부터), `size`(1~50). 시각은 ISO 8601(+09:00), 별점은 0.1 단위.

## 보안
- `.env.local`, 토큰, API 키를 코드·로그·커밋·프롬프트에 넣지 않는다. 새 환경변수가 필요하면 값은 쓰지 말고 이름만 사람에게 알린다. 이름은 `.env.example`에 적는다.
- Vite에서 `VITE_` 접두사가 붙은 환경변수는 브라우저에 그대로 노출된다. 비밀 값에는 쓰지 않는다.
- 명령 권한 규칙은 `.claude/settings.json`에 있다.

## Git (팀 컨벤션)
- 이슈는 사람이 템플릿(Feat/Fix/Chore)으로 만들거나, 에이전트가 같은 템플릿 형식으로 직접 만들 수 있다. 에이전트가 만들 때는 먼저 제목, 본문, 라벨 초안을 사람에게 보여 주고 허락을 받은 뒤에 `gh issue create`를 실행한다. 허락 없이 이슈를 만들지 않는다. 제목은 `[FEAT] 이슈이름` / `[FIX] 이슈이름` / `[CHORE] 이슈이름`. 작업은 이슈 번호가 있어야 시작하고, 이슈는 `gh issue view <번호>`로 읽는다. 이슈 본문의 기능·API ID와 명세를 근거로 삼는다.
- Git Flow. `main`(배포) ← `develop` ← 작업 브랜치. main에는 머지하지 않고 develop 기준으로 개발한다. main·develop에 직접 push 금지.
- 브랜치: `{타입}/{#이슈번호}-이슈이름-영문으로-작성` 예: `feat/#27-store-list`. 이슈당 브랜치 하나. 머지 후 원격 브랜치는 자동 삭제된다. 수정사항이 생기면 새 이슈를 만들거나, 이슈를 다시 열고 같은 이름의 브랜치로 작업한다.
- 커밋: `{이모지} {타입}: #{이슈번호} - 내용` (이모지 필수, 아래 표의 이모지를 그대로 쓴다)
  예: `🌟 feat: #27 - 맛집 목록 조회`, `⚙️ chore: #5 - 프론트엔드용 .gitignore 설정`

| 타입 | 의미 |
|---|---|
| 🌟 feat | 해당 파일에 새로운 기능이 생김 |
| 🎉 add | 없던 파일 생성, 초기 세팅 |
| 🐛 bugfix | 버그 수정 |
| ♻️ refactor | 코드 리팩토링 |
| 🩹 fix | 코드 수정 |
| 🚚 move | 파일 옮김·정리 |
| 🔥 del | 기능·파일 삭제 |
| 🍻 test | 테스트 코드 작성 |
| 💄 style | css |
| 🙈 gitfix | .gitignore 수정 |
| 📄 docs | 문서 수정 |
| ⚙️ chore | 빌드·패키지 매니저 수정, 환경 세팅·유지보수 |

- 타입 선택 기준
  - 커밋은 변경의 성격에 맞는 타입을 쓴다. 버그를 고치면 `bugfix`, 그 외 코드 수정은 `fix`.
  - 브랜치와 PR 제목의 타입은 그 작업의 대표 타입(커밋 중 가장 중심이 되는 타입)을 쓴다. 예: `feat/#27-…`, PR `Feat/#27 …`. 한 브랜치 안에서 커밋 타입이 섞여도 된다.
  - 이슈 제목 태그는 템플릿이 있는 `[FEAT]`, `[FIX]`, `[CHORE]`만 쓴다.
- PR: base는 `develop`. 제목 `{타입}/{#이슈번호} 이슈이름` 예: `Feat/#27 맛집 목록 조회`. 본문은 PR 템플릿을 채우고 `closed #27`을 반드시 넣는다(머지 후 이슈 자동 종료).
- PR 설정: Assignees는 본인, Reviewers는 본인을 뺀 FE 팀원, Labels는 PR 목적에 맞게.
- 머지: 팀원 전원이 코드리뷰(Approve)를 마친 뒤, 마지막에 리뷰한 사람이 develop에 머지한다. 에이전트는 PR 머지를 하지 않는다.

## 먼저 사람에게 물어볼 것
- 의존성 추가, 폴더 구조 변경
- 공통 응답 처리·인증 흐름(axios 인터셉터, 토큰 재발급) 변경
- 새 도메인 추가·삭제·이름 변경, 도메인 사이 import 방향 변경
- API가 명세와 다르게 동작할 때: 코드로 우회하지 말고 BE와 합의한다.
- 명세에 없는 필드·에러 코드가 필요할 때
- 이 파일에 없는 규칙이 필요한 경우: 추측해서 만들지 않는다.

## 하지 말 것
- 테스트·lint·type-check 규칙을 꺼서 통과시키기
- 사람의 허락 없이 이슈 생성, PR 생성, 머지. main·develop 직접 push, 리뷰 승인도 사람이 한다
