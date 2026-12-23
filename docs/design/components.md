# 반복 UI 목록

- 출처: 디자인 아티팩트 `와이어프레임` 페이지(버전 `1797703847-9f80`, 2026-12-20 확인). 링크는 `README.md`.
- 같은 UI가 2곳 이상에서 쓰이거나 독립된 의미 단위면 부품 후보다. 위치는 `AGENTS.md`의 컴포넌트 규칙을 따른다(여러 도메인이 쓰면 `src/shared/components`, 한 도메인만 쓰면 `domains/<도메인>/components`).
- 이름은 후보이고, 구현 때 정한다. 변형·상태는 보드에서 보이는 것만 적었고, 안 보이는 것은 `미확인`이다.
- 화면 번호는 `README.md`의 연결표를 따른다.

| 이름(후보) | 쓰이는 화면 | 변형 | 상태 |
| --- | --- | --- | --- |
| 상단 헤더·검색바 | 거의 모든 화면 | 웹(검색바, 회원가입·로그인 버튼, 최대 폭은 보드 1240px, 구현은 `page-container`) / 모바일(높이 48px, 로고 + 검색바. `shared/components/layout/MobileHeader.vue`) | 로그인 전. 로그인 후는 미확인 |
| 사이드바 | 웹 전체 | 좁은 형태(76px, 아이콘 + 홈·랭킹·리뷰·저장·MY) / 넓은 형태(270px, 검색·맛집 컬렉션·카테고리·회원가입·로그인 포함) | 활성 메뉴(굵게 + 옅은 배경). 나머지 미확인 |
| 하단 고정 바 | 모바일 전체 | 홈·랭킹·리뷰·저장·MY 5칸, 알약형으로 떠 있음(높이 84px). 뒤가 비치는 유리 효과(사람이 정함) | 활성 칸(굵게 + 옅은 배경 + 채워진 아이콘). 옅은 배경은 고른 칸으로 미끄러진다. 나머지 미확인 |
| 탭(밑줄형) | S05 랭킹, S06 BITE 100, S04 리뷰 정렬 | 평점 랭킹 / BITE 100 선정, 최신순 / 별점 높은순 / 별점 낮은순 | 활성(굵게 + 밑줄) / 비활성. S05 지역·음식 종류 탭은 웹은 밑줄형, 모바일은 알약형(선택 시 옅은 회색 배경). 상단 탭(평점 랭킹 / BITE 100 선정)은 `shared/components/RankingTabs.vue`로 구현. 고른 표시(웹 밑줄, 모바일 알약 배경)가 미끄러지는 탭 줄(S01 지역, S04 상세 탭, S05 지역·음식 종류, S14 팔로우)은 `shared/components/SlidingTabs.vue` |
| 필터 칩·선택 | S03, S05, S06 | 지역, 음식 종류, 특화, "내가 리뷰함" | 선택 / 미선택. S05에 구현(`RankingPage` 안, S03에서 쓸 때 추출). S06의 연도 알약은 `AwardPage`, 선정 카드는 `domains/award/components/AwardGroupCard.vue` |
| BITE 100 뱃지 | S04, S05, S06 | 원형 `shared/components/AwardBadge.vue`(S05·S06: 그림, 이름, 연도 리본) / 가로형 `shared/components/AwardLabel.vue`(S04: 그림, "BITE 100 · 연도", 지역·분야·연속 선정) | 특화 카테고리(금색, 음식 그림) / 지역(검정, 핀). 원형은 선정 카드와 모바일에서 이름을 뺀다. S05는 `domains/ranking/components/RankingBadge.vue`가 감싸 여러 개 받은 가게의 뱃지를 작은 창으로 보여 준다 |
| 가게 카드 | S01, S03, S05, S06, 저장, 저장목록 지도 | 목록 행, 랭킹 행, 홈 카드 | 기본. 랭킹 행과 BITE 100 명단 행은 이름·별점·분야·지역 줄을 `shared/components/StoreRowInfo.vue`로 같이 써서 글자 크기와 위치가 같다(사람이 정함). 랭킹 행은 구현됨(`domains/ranking/components/RankingRow.vue`: 순위·평점·뱃지·저장 버튼(`shared/components/BookmarkButton.vue`, S06 명단도 같이 씀)·사진 최대 5장, 모바일은 카드). 휴업·폐업은 메타 줄에 글자로 표시. 선정 명단 행은 `domains/award/components/AwardStoreRow.vue`(순위 없음, 연속 선정, 사진 1장, 뱃지 1개) |
| 리뷰 카드 | S01 "방금 올라온 리뷰", S04, S13 | 사진 리뷰, 먹은 메뉴 표시, 팔로우 버튼 | 기본. 구현됨(`domains/review/components/ReviewCard.vue`: 간단형 / 전체형. 전체형은 별점, 먹은 메뉴 카드, 글, 사진 줄 순서다. 사진 줄은 `ReviewPhotos.vue`(옆으로 넘김)이고 누르면 `shared/components/PhotoViewer.vue` 팝업으로 크게 본다(사진 전체 보기와 같은 흰 팝업, 좌우 넘기기, X·바깥 클릭·Esc로 닫기). 북마크 없음. 팔로우 버튼은 가게 상세가 `action` slot으로 `domains/follow/components/FollowButton.vue`를 넣는다). S13의 내 리뷰 카드는 `domains/review/components/MyReviewCard.vue`(지도에서 보기·삭제, 숨김 표시, 수정은 동작 없음). 홈 리뷰 띠 카드는 내용 배치가 달라 `domains/review/components/LiveReviewCard.vue`. 먹은 메뉴·글·사진은 앞의 둘이 `ReviewBody.vue`를 같이 쓴다. 본문은 셋 다 `domains/review/components/ReviewText.vue`(3줄을 넘으면 "더보기") |
| 수상·순위 뱃지 | S01, S04, S05, S06 | 순위("서울 Top 100 · 3위"), 미슐랭, 블루리본, BITE 100 | 기본. S04는 `StoreSummary` 안에 알약형으로, S05는 `RankingRow` 안에 원형으로 구현. S06은 `domains/award/components/AwardBadge.vue`(원형, 카드용·행용) |
| 팝업 | 모든 팝업의 공통 틀 | 흐린 어두운 배경 + 둥근 흰 창. 첫 줄은 왼쪽 제목과 오른쪽 X, 본문만 스크롤. 모바일에서 고르기·확인 팝업(`sheet`)은 손잡이가 있는 아래 시트, 입력·긴 내용은 가운데 창 | 열림 / 닫힘. 주 버튼은 `--color-brand`, 삭제·탈퇴는 `--color-danger`. 구현됨(`shared/components/InfoDialog.vue`, 본문은 slot, 제목을 직접 그리면 `hide-title`. 삭제·빼기 확인은 `shared/components/ConfirmDialog.vue`(질문 제목 + 설명 + 같은 너비의 취소·실행 버튼). S05·S06의 기준 설명은 `shared/components/GuideDialog.vue`가 묶음 제목과 목록으로 채운다). 여닫는 효과는 `shared/utils/dialogMotion.ts`가 맡고, `<dialog>`를 직접 쓰는 팝업도 같이 쓴다 |
| 별점 표시 | S01, S04, S13, 리뷰 카드 | 숫자 + 별 | 기본. 구현됨(`shared/components/RatingStar.vue`, 별 다섯 개는 `shared/components/StarRow.vue`). `RankingRow`는 아직 자체 별을 쓴다 |
| 별점 입력 | S08 | 별점 입력, "직접 입력" | 입력 전(빈 별, "-") / 입력됨. 구현됨(`domains/review/components/RatingInput.vue`: 누르기·끌기·화살표 키, 0.1 단위) |
| 홈 컬렉션 카드 | S01 | BITE 100(큰 카드), 미슐랭, 블루리본, 신상 오픈 | 기본. 구현됨(`pages/home/HomeHero.vue`, 라멘 카드 포함) |
| 테마·카테고리 타일 | S01 | 특화 카테고리, 테마 타일(오마카세·혼밥 등), 카테고리 아이콘 | 특화 카테고리만 홈 컬렉션 카드로 구현. 테마 카드는 빼기로 했고, 카테고리 아이콘은 보드에서 숨겨져 있어 만들지 않았다 |
| 지도 영역(카카오맵) | S03, S04, S13, 저장목록 지도 | 전체 지도, 상세 속 작은 지도, "크게 보기" | 기본. 위치 권한 거부 등 미확인. 구현됨(`shared/components/KakaoMap.vue`: 핀 여러 개, `pin` 슬롯, 로딩·실패. 핀은 `shared/components/MapPin.vue`(물방울 안에 물고기, 보통 / 고른 핀, 이름표)이고 `pinTip`으로 끝을 좌표에 맞춘다. S13만 별점이 적힌 자체 핀을 쓴다. `explorable`이면 핀 누르기·핀 묶기·보이는 범위 알림(S03). `clustered`를 끄면 핀을 묶지 않고, `popup` 슬롯으로 말풍선을 붙인다(S13). `fit`은 핀이 모두 보이게 맞춘다(저장목록 지도). SDK 로더는 `shared/utils/kakaoMap.ts`) |
| 지도 툴팁 | S13 | 지역 묶음 설명, 가게 핀 설명 | 열림 / 닫힘. 구현됨(`pages/reviewMap/ReviewMapPanel.vue` 안) |
| 입력창 | S02, S08, S14 | 검색, 먹은 메뉴, 리뷰 내용, 팔로우 닉네임 검색 | 기본. 오류·비활성 미확인. 검색(`shared/components/layout/SearchField.vue`), 먹은 메뉴(`domains/review/components/MenuInput.vue`)가 구현됨. 리뷰 내용은 `ReviewWritePage` 안에 있다 |
| 버튼 | 모든 화면 | 주요(어두운 배경), 보조(테두리), 저장·리뷰 쓰기, "현재 위치로 인증", "리뷰 등록" | 기본. 비활성·로딩 미확인 |
| 사진 그리드·사진 추가 | S04, S08 | 사진 전체 보기, 사진 추가 | 사진 없음 / 있음. S04 격자는 구현됨(`domains/store/components/StorePhotoGallery.vue`: 웹 격자 / 모바일 가로 넘김. 누르면 `PhotoViewer.vue`, 전체 보기는 `pages/storeDetail/StorePhotosDialog.vue`). S08 사진 추가는 `domains/review/components/PhotoInput.vue`(고르면 바로 업로드, 빼기, "위치 확인" 표시) |
| 위치 인증 상태 박스 | 위치 인증, S08 | 인증 전 / 실패(거리 표시) / 인증됨 | 3가지 모두 구현됨(`pages/reviewWrite/LocationVerifyDialog.vue`: 웹 가운데 창 / 모바일 아래 시트, 뒷배경 흐림) |
| 빈 상태 안내(`EmptyState`) | S02, S05, S14, 저장 | 가운데 정렬(아이콘 + 문구 + 이동 링크, S14) / 한 줄 문구(`inline`, S02) | 빈 목록. S05 문구는 "조건에 맞는 랭킹이 아직 없어요"(보드에 없어 사람이 정함) |
| 로딩 스켈레톤(`LoadingState`, `SkeletonBlock`) | 모든 화면 | 회색 틀을 화면 모양에 맞게 조합. 와이어프레임에 없어 사람이 정한 것, 위로 옅은 빛이 지나간다 | 로딩 |
| 오류 안내(`ErrorState`) | 모든 화면 | 옅은 빨간 박스(제목 선택 + API message + "다시 시도" 버튼). 기준은 위치 인증 실패 박스. 오류 글자색은 `--color-danger` | 오류 |
| 최근 검색어·최근 본 가게 목록 | S02 | 최근 검색어(하나씩·전체 삭제), 최근 본 가게(가로 넘김) | 값 있음. 비어 있으면 구역을 숨긴다. 구현됨(`pages/SearchPage.vue`) |
| 검색 결과 카드 | S03 | 웹 / 모바일 | 지도에서 고름, 휴업 중, 내 주변 거리. 구현됨(`domains/store/components/StoreResultCard.vue`) |
| 필터 선택 창 | S03 | 정렬·평점·리뷰 수는 한 줄에 하나씩(고른 줄은 파란 글씨 + 체크), 지역·음식 종류는 3열 격자 칩(고른 칩은 검은색) | 보드에 없어 사람이 정함. 구현됨(`pages/explore/FilterDialog.vue`, 틀은 `InfoDialog`) |
| 로그인·가입 팝업 | S10 | 방법 선택 / 로그인 폼 / 가입 폼 | 구현됨(`pages/AuthModal.vue`, 틀은 `InfoDialog`, 내용은 `domains/auth/components/AuthMethods.vue`·`LoginForm.vue`·`SignupForm.vue`) |
| 헤더 계정 표시 | 웹 헤더 | 프로필 사진 + 닉네임 | 로그인 후. 구현됨(`domains/auth/components/HeaderAccount.vue`) |
| 내 프로필 | S09 | 웹 / 모바일 | 사진 없음 / 있음. 구현됨(`domains/auth/components/ProfileCard.vue`) |
| 내 평점 분포 | S09 | 웹 / 모바일 | 평점 없음 / 있음. 구현됨(`domains/myp/components/RatingSummary.vue`) |
| 팔로우 목록 | S14 | 팔로워 / 팔로잉 / 닉네임 검색 결과 | 로딩, 빈 목록, 오류. 구현됨(`pages/my/FollowDialog.vue`, 틀은 `InfoDialog`, 한 줄은 `domains/follow/components/FollowMemberRow.vue`, 버튼은 `FollowButton.vue`: 높이 28px의 작은 알약 모양, 리뷰 카드와 같이 쓴다. 사람이 정함) |
| 저장목록 카드 | 저장 | 사진 4칸 + 이름 + 개수. "전체 저장" 포함 | 사진 0~4장. 구현됨(`domains/myp/components/WishListCard.vue`) |
| 저장한 가게 행 | 저장 | 웹 2열 / 모바일 1열 | 메모 있음·없음, 휴업, 폐업. 구현됨(`domains/myp/components/WishStoreCard.vue`) |
| 저장목록 가게 카드 | 저장목록 지도, 전체 저장 지도 | 웹("가게 상세" 글자) / 모바일(오른쪽 화살표). "빼기" 또는 `⋯` | 지도에서 고름, 휴업, 폐업. 구현됨(`domains/myp/components/ListStoreCard.vue`) |
| 저장 팝업 | 저장, 저장목록 지도 | 메모 입력, 가게 담기, 새 목록·목록 편집(삭제 확인), 담기 창, 관리 창 | 처리 중, 오류. 와이어프레임에 없어 사람이 정함. 구현됨(`domains/myp/components/WishMemoForm.vue`·`WishListFormDialog.vue`·`WishListPicker.vue`, `pages/saved/WishManageDialog.vue`·`ListStoreAdder.vue`, 틀은 `InfoDialog`. 저장 화면과 전체 저장 지도는 `pages/saved/WishManager.vue`로 같이 쓴다) |
| 토스트 | 저장, 전체 저장 지도 | 아래 가운데 알약 | 저장 해제·담기 알림. `pages/saved/WishManager.vue` 안에 있다 |
| 사진 출처 문구 | S01, S03, S04, S05, S06, S08, 저장, 저장목록 지도 | 목록용("일부 가게 사진 …") / 사진 1장용 | `TOUR_API` 사진이 보일 때만. 보드에 없음. 구현됨(`shared/components/PhotoCredit.vue`) |
| 가게 대표사진 | S04 | 웹 / 모바일 | 리뷰 사진이 없고 대표사진이 있을 때 1장. 보드에 없음. 구현됨(`domains/store/components/StoreCoverPhoto.vue`) |

## 그 밖에 정해야 할 것
- 로딩·오류·빈 상태 공통 부품은 `src/shared/components/state/`에 있다. 화면별 스켈레톤 모양은 각 화면 이슈에서 `SkeletonBlock`을 조합해 만든다. 이동 링크 색(보드 `#0058CC`, 지금은 `--color-brand`)은 디자인 확정 후 채운다.
- 위 목록은 "후보"다. 처음부터 다 만들지 않고, 화면 이슈에서 두 번째로 쓰이는 시점에 추출한다.
