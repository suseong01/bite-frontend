<script setup lang="ts">
// S04 가게 상세 (FUNC-STORE-008, FUNC-STORE-017, FUNC-REVIEW-001, FUNC-REVIEW-005, FUNC-MYP-001, FUNC-MYP-002, FUNC-FOLLOW-001)
// 디자인 기준: 와이어프레임 `가게 상세 · 웹`/`가게 상세 · 모바일 웹`
// 쓰는 API: API-STORE-005, API-STORE-006, API-REVIEW-003, API-MYP-001, API-MYP-004, API-FOLLOW-001, API-FOLLOW-002, API-FOLLOW-004
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useAuthStore } from '@/domains/auth'
import { fetchFollowings, FollowButton, followMember, unfollowMember } from '@/domains/follow'
import { deleteWish, saveWish } from '@/domains/myp'
import { fetchStoreReviews, ReviewCard, type StoreReviewItem, type StoreReviewSort, vEqualRows } from '@/domains/review'
import {
  addressOf,
  fetchStoreDetail,
  fetchStorePhotos,
  infoRows,
  StoreInfoList,
  StoreLocation,
  StoreCoverPhoto,
  StorePhotoGallery,
  StoreSummary,
  type StoreDetailResponse,
} from '@/domains/store'
import { ApiError } from '@/shared/api'
import { headerSearchText } from '@/shared/components/layout/headerSearch'
import RatingStar from '@/shared/components/RatingStar.vue'
import SlidingTabs from '@/shared/components/SlidingTabs.vue'
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from '@/shared/components/state'

import { ensureMember } from './ensureMember'
import LocationVerifyDialog from './reviewWrite/LocationVerifyDialog.vue'
import { handOver, type Verification } from './reviewWrite/verification'
import { saveGuestStore } from './search/guestHistory'
import { useReviewerFollows } from './storeDetail/reviewerFollows'
import { useReviewList } from './storeDetail/reviewList'
import StorePhotosDialog from './storeDetail/StorePhotosDialog.vue'
import { useWishToggle, type WishState } from './storeDetail/wishToggle'

const TABS = [
  { key: 'home', label: '홈' },
  { key: 'review', label: '리뷰' },
  { key: 'map', label: '지도' },
  { key: 'info', label: '정보' },
] as const
const SORTS: { value: StoreReviewSort; label: string }[] = [
  { value: 'createdAt,desc', label: '최신순' },
  { value: 'rating,desc', label: '별점 높은순' },
  { value: 'rating,asc', label: '별점 낮은순' },
]
const NOT_FOUND_CODES = ['STORE_NOT_FOUND', 'INVALID_INPUT']
const HOME_REVIEWS = 2
const HOME_INFO_ROWS = 4

const props = defineProps<{ storeId: string }>()
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const store = ref<StoreDetailResponse | null>(null)
const notFound = ref(false)
const errorMessage = ref('')
const photoCount = ref<number | null>(null)
const tab = ref<(typeof TABS)[number]['key']>('home')

const reviews = useReviewList((params) => fetchStoreReviews(props.storeId, params))
const {
  items: reviewItems,
  sort: reviewSort,
  loading: reviewsLoading,
  error: reviewsError,
  hasNext: reviewsHasNext,
  loadingMore: reviewsLoadingMore,
  moreError: reviewsMoreError,
} = reviews

const rows = computed(() => (store.value ? infoRows(store.value) : []))
const address = computed(() => (store.value ? addressOf(store.value) : null))
const scoreLabel = computed(() => store.value?.score.weightedScore?.toFixed(2) ?? '-')

// 가게를 바꾸거나 화면을 벗어난 뒤 도착한 응답은 버린다.
let seq = 0

// 장수는 못 불러와도 화면은 그대로 쓸 수 있어 오류를 보여 주지 않는다.
async function loadPhotoCount(current: number) {
  try {
    const { totalCount } = await fetchStorePhotos(props.storeId, { size: 1 })
    if (current === seq) photoCount.value = totalCount
  } catch {
    if (current === seq) photoCount.value = null
  }
}

async function loadStore() {
  const current = ++seq
  store.value = null
  notFound.value = false
  errorMessage.value = ''
  photoCount.value = null
  headerSearchText.value = ''

  // 숫자가 아닌 주소는 다른 API 경로(/api/stores/map 등)가 될 수 있어 부르지 않는다.
  if (!/^\d+$/.test(props.storeId)) {
    notFound.value = true
    return
  }
  try {
    const data = await fetchStoreDetail(props.storeId)
    if (current !== seq) return
    store.value = data
    headerSearchText.value = data.name
    // FUNC-STORE-016 회원의 최근 본 가게는 서버가 상세 조회 때 저장한다
    if (!auth.member) saveGuestStore({ storeId: data.storeId, name: data.name, closed: data.status === 'CLOSED' })
    reviews.reload()
    if (data.photos.length) loadPhotoCount(current)
  } catch (error) {
    if (current !== seq) return
    if (error instanceof ApiError && NOT_FOUND_CODES.includes(error.code)) notFound.value = true
    else errorMessage.value = error instanceof ApiError ? error.message : '알 수 없는 오류가 발생했습니다.'
  }
}

// 저장 버튼 (FUNC-MYP-001·002). 폐업 가게는 저장해 둔 사람에게만 해제용으로 보인다
function updateWish(storeId: number, state: WishState) {
  const current = store.value
  if (current?.storeId !== storeId) return
  store.value = { ...current, my: { reviewed: false, reviewId: null, ...current.my, ...state } }
}

const wish = useWishToggle({
  current: () => store.value,
  // 새로고침한 뒤에도 Refresh 쿠키가 있으면 로그인이 되살아난다
  loggedIn: ensureMember,
  requireLogin: () => void router.push({ query: { ...route.query, auth: 'login' } }),
  update: updateWish,
  save: saveWish,
  remove: deleteWish,
  refetch: async (storeId) => (await fetchStoreDetail(String(storeId))).my,
})
const { busy: wishBusy, error: wishError } = wish
const wished = computed(() => Boolean(store.value?.my?.wished))
// 저장을 누른 순간에만 튀게 한다. 이미 저장한 가게를 열 때는 움직이지 않는다
const savePressed = ref(false)

function toggleSave() {
  savePressed.value = !wished.value
  void wish.toggle()
}

// 리뷰 카드의 팔로우 버튼. 내 리뷰에는 없다
const {
  following,
  busy: followBusy,
  failed: followFailed,
  load: loadFollowings,
  clear: clearFollowings,
  toggle: toggleFollow,
} = useReviewerFollows({
  fetchPage: fetchFollowings,
  loggedIn: ensureMember,
  requireLogin: () => void router.push({ query: { ...route.query, auth: 'login' } }),
  follow: followMember,
  unfollow: unfollowMember,
})
watch(
  () => auth.member?.memberId,
  (memberId) => {
    clearFollowings()
    if (memberId) void loadFollowings(memberId)
  },
  { immediate: true },
)

function isMine(review: StoreReviewItem): boolean {
  return review.mine || review.reviewer.memberId === auth.member?.memberId
}

const allPhotosOpen = ref(false)

// 로그인하면 저장·내 리뷰 여부(my)만 새로 받는다. 화면은 비우지 않고, 실패하면 지금 화면을 그대로 둔다.
async function refreshStore() {
  const current = seq
  const data = await fetchStoreDetail(props.storeId).catch(() => null)
  if (data && current === seq) store.value = data
}
watch(
  () => auth.member?.memberId,
  (memberId) => {
    if (!store.value) return
    if (memberId) {
      if (!store.value.my) void refreshStore()
      return
    }
    // 이 화면에서 로그아웃하면 저장·리뷰 여부를 지운다
    store.value = { ...store.value, my: null }
    wish.reset()
  },
)

// 리뷰 쓰기 → 위치 인증 → S08
const verifying = ref(false)
const openingReview = ref(false)

async function openReview() {
  if (openingReview.value) return
  openingReview.value = true
  try {
    const current = seq
    const isMember = await ensureMember()
    if (current !== seq) return
    if (!isMember) {
      void router.push({ query: { auth: 'login' } })
      return
    }
    if (!store.value?.my) await refreshStore()
    if (current !== seq || !store.value) return
    if (store.value.my?.reviewed) void router.push({ name: 'reviews' })
    // 좌표가 없는 가게는 위치 확인이 면제된다
    else if (store.value.lat === null || store.value.lng === null) goToWrite({ location: null, photos: [] })
    else verifying.value = true
  } finally {
    openingReview.value = false
  }
}

function goToWrite(verification: Verification) {
  if (!store.value) return
  handOver(store.value.storeId, verification)
  void router.push({ name: 'review-write', params: { storeId: props.storeId } })
}

function goBack() {
  if (window.history.state?.back) router.back()
  else router.push({ name: 'home' })
}

watch(
  () => props.storeId,
  () => {
    tab.value = 'home'
    wish.reset()
    verifying.value = false
    allPhotosOpen.value = false
    loadStore()
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  seq += 1
  headerSearchText.value = ''
})
</script>

<template>
  <div class="store-detail">
    <button type="button" class="store-detail__back" aria-label="뒤로" @click="goBack">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
    </button>

    <div v-if="notFound" class="page-container store-detail__message">
      <EmptyState message="가게를 찾을 수 없어요" />
      <button type="button" class="store-detail__more" @click="goBack">이전 화면으로</button>
    </div>

    <div v-else-if="errorMessage" class="page-container store-detail__message">
      <ErrorState :message="errorMessage" @retry="loadStore" />
    </div>

    <LoadingState v-else-if="!store" class="page-container store-detail__loading">
      <SkeletonBlock variant="rect" height="var(--size-detail-hero-height)" />
      <SkeletonBlock width="40%" height="var(--space-8)" />
      <SkeletonBlock width="60%" />
      <SkeletonBlock variant="rect" height="var(--size-detail-photo-row)" />
    </LoadingState>

    <div v-else class="page-container store-detail__body">
      <StoreSummary class="store-detail__summary" :store="store">
        <template v-if="store.status !== 'CLOSED' || wished" #actions>
          <div class="actions">
            <p v-if="wishError" class="actions__error" role="alert">{{ wishError }}</p>
            <button
              type="button"
              class="actions__save"
              :class="{ 'actions__save--on': wished }"
              aria-label="가게 저장"
              :aria-pressed="wished"
              :disabled="wishBusy"
              @click="toggleSave"
            >
              <svg
                :class="{ 'motion-pop': wished && savePressed }"
                viewBox="0 0 24 24"
                aria-hidden="true"
                @animationend="savePressed = false"
              >
                <path d="M6 3h12v18l-6-4.5L6 21z" />
              </svg>
              <span class="actions__save-label">저장</span>
            </button>
            <button
              v-if="store.status !== 'CLOSED'"
              type="button"
              class="actions__write"
              :disabled="openingReview"
              @click="openReview"
            >
              <svg v-if="!store.my?.reviewed" class="actions__plus" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              {{ store.my?.reviewed ? '내 리뷰 보기' : '리뷰 쓰기' }}
            </button>
          </div>
        </template>
      </StoreSummary>

      <StorePhotoGallery
        v-if="store.photos.length"
        :key="store.storeId"
        class="store-detail__gallery"
        :store-id="storeId"
        :photos="store.photos"
        :total-count="photoCount"
        @open-all="allPhotosOpen = true"
      />
      <StoreCoverPhoto
        v-else-if="store.imageUrl"
        class="store-detail__gallery"
        :url="store.imageUrl"
        :source="store.imageSource"
      />

      <SlidingTabs :active="tab" class="tabs" aria-label="상세 탭">
        <button
          v-for="item in TABS"
          :key="item.key"
          type="button"
          class="tabs__item"
          :class="{ 'tabs__item--on': tab === item.key }"
          :aria-pressed="tab === item.key"
          @click="tab = item.key"
        >
          {{ item.label }}
        </button>
      </SlidingTabs>

      <div v-if="tab === 'home'" class="home motion-fade">
        <section class="panel home__info">
          <div class="panel__head">
            <h2 class="panel__title">정보</h2>
            <button type="button" class="panel__link" @click="tab = 'info'">정보 더보기 ›</button>
          </div>
          <StoreInfoList :rows="rows.slice(0, HOME_INFO_ROWS)" />
        </section>

        <section class="panel home__reviews">
          <div class="panel__head">
            <h2 class="panel__title">리뷰 {{ store.score.reviewCount }}</h2>
            <button type="button" class="panel__link" @click="tab = 'review'">리뷰 더보기 ›</button>
          </div>
          <LoadingState v-if="reviewsLoading" />
          <ErrorState v-else-if="reviewsError" :message="reviewsError" @retry="reviews.reload" />
          <EmptyState v-else-if="!reviewItems.length" inline message="첫 리뷰를 남겨 보세요" />
          <div v-else v-equal-rows class="home__review-grid">
            <ReviewCard
              v-for="review in reviewItems.slice(0, HOME_REVIEWS)"
              :key="review.reviewId"
              :review="review"
              compact
              :notice="followFailed?.memberId === review.reviewer.memberId ? followFailed.message : undefined"
            >
              <template v-if="!isMine(review)" #action>
                <FollowButton
                  :nickname="review.reviewer.nickname"
                  :on="following.has(review.reviewer.memberId)"
                  :busy="followBusy.has(review.reviewer.memberId)"
                  @click="toggleFollow(review.reviewer.memberId)"
                />
              </template>
            </ReviewCard>
          </div>
        </section>

        <section class="panel home__map">
          <div class="panel__head">
            <h2 class="panel__title">지도</h2>
            <button
              v-if="store.lat !== null && store.lng !== null"
              type="button"
              class="panel__link"
              @click="tab = 'map'"
            >
              <span class="home__map-prefix">지도 </span>크게 보기 ›
            </button>
          </div>
          <StoreLocation
            :name="store.name"
            :lat="store.lat"
            :lng="store.lng"
            :address="address"
            :kakao-place-url="store.kakaoPlaceUrl"
          />
        </section>
      </div>

      <section v-else-if="tab === 'review'" class="reviews motion-fade">
        <div class="reviews__summary">
          <RatingStar class="reviews__score" :value="scoreLabel" />
          <span>평점 · 리뷰 {{ store.score.reviewCount }}</span>
        </div>
        <div class="reviews__sorts" role="group" aria-label="리뷰 정렬">
          <button
            v-for="item in SORTS"
            :key="item.value"
            type="button"
            class="chip"
            :class="{ 'chip--on': reviewSort === item.value }"
            :aria-pressed="reviewSort === item.value"
            @click="reviews.changeSort(item.value)"
          >
            {{ item.label }}
          </button>
        </div>
        <LoadingState v-if="reviewsLoading">
          <SkeletonBlock v-for="n in 3" :key="n" variant="rect" height="var(--size-detail-map-preview)" />
        </LoadingState>
        <ErrorState v-else-if="reviewsError" :message="reviewsError" @retry="reviews.reload" />
        <EmptyState v-else-if="!reviewItems.length" message="첫 리뷰를 남겨 보세요" />
        <template v-else>
          <div v-equal-rows class="reviews__list">
            <ReviewCard
              v-for="review in reviewItems"
              :key="review.reviewId"
              :review="review"
              :notice="followFailed?.memberId === review.reviewer.memberId ? followFailed.message : undefined"
            >
              <template v-if="!isMine(review)" #action>
                <FollowButton
                  :nickname="review.reviewer.nickname"
                  :on="following.has(review.reviewer.memberId)"
                  :busy="followBusy.has(review.reviewer.memberId)"
                  @click="toggleFollow(review.reviewer.memberId)"
                />
              </template>
            </ReviewCard>
          </div>
          <ErrorState v-if="reviewsMoreError" :message="reviewsMoreError" @retry="reviews.loadMore" />
          <button
            v-else-if="reviewsHasNext"
            type="button"
            class="store-detail__more"
            :disabled="reviewsLoadingMore"
            @click="reviews.loadMore"
          >
            {{ reviewsLoadingMore ? '불러오는 중' : '리뷰 더 보기' }}
          </button>
        </template>
      </section>

      <section v-else-if="tab === 'map'" class="panel panel--plain panel--map motion-fade">
        <StoreLocation
          :name="store.name"
          :lat="store.lat"
          :lng="store.lng"
          :address="address"
          :kakao-place-url="store.kakaoPlaceUrl"
          large
        />
      </section>

      <section v-else class="panel panel--plain motion-fade">
        <StoreInfoList :rows="rows" divided />
        <p class="store-detail__source">주소·카테고리·전화·영업 상태는 공공데이터 음식점 정보 기준이에요.</p>
      </section>

      <StorePhotosDialog v-if="allPhotosOpen" :store-id="storeId" @close="allPhotosOpen = false" />
      <LocationVerifyDialog :open="verifying" :store="store" @close="verifying = false" @verified="goToWrite" />
    </div>
  </div>
</template>

<style scoped>
/* 값은 와이어프레임 `가게 상세 · 웹`/`가게 상세 · 모바일 웹` 보드 기준 (docs/design/tokens.md) */
.store-detail {
  letter-spacing: var(--letter-spacing-tight);
  word-break: keep-all;
}

/* 뒤로 버튼은 모바일 보드에만 있다 (웹은 사이드바·헤더가 있다) */
.store-detail__back {
  display: none;
}

.store-detail__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-9);
  padding-top: var(--space-8);
  padding-bottom: var(--space-10);
}

.store-detail__message,
.store-detail__loading {
  padding-top: var(--space-9);
}

.store-detail__more {
  display: block;
  height: var(--control-height-field);
  margin: var(--space-5) auto 0;
  padding: 0 var(--space-7);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.store-detail__source {
  margin: var(--space-4) 0 0;
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

/* 저장·리뷰 쓰기 */
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  flex: none;
  align-items: center;
  gap: var(--space-4);
}

.actions__save {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  width: var(--control-height-cta);
  height: var(--control-height-cta);
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text);
  font-size: var(--font-size-small);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.actions__save--on {
  color: var(--color-brand);
}

.actions__save.actions__save--on svg {
  fill: currentcolor;
}

.actions__error {
  width: 100%;
  margin: 0;
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.actions__save svg {
  width: var(--icon-size-tabbar);
  height: var(--icon-size-tabbar);
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linejoin: round;
}

.actions__write {
  height: var(--control-height-cta);
  padding: 0 var(--space-8);
  border: 0;
  border-radius: var(--radius-pill);
  background: var(--color-brand);
  color: var(--color-text-inverse);
  font-size: var(--font-size-title-sm);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.actions__plus {
  display: none;
}

.actions__write:hover {
  filter: var(--filter-hover);
}

.tabs {
  --sliding-line-color: var(--color-text);

  display: flex;
  border-bottom: 1px solid var(--color-border);
}

.tabs__item {
  flex: 1;
  height: var(--size-filter-tab-height);
  border: 0;
  background: transparent;
  font-size: var(--font-size-title-sm);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-sub);
  cursor: pointer;
}

.tabs__item--on {
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
}

.home {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-7);
  border-radius: var(--radius-md);
  background: var(--color-surface-mute);
}

.panel--plain {
  gap: 0;
  padding: 0;
  background: transparent;
}

.panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.panel__title {
  margin: 0;
  font-size: var(--font-size-title);
}

.panel__link {
  padding: var(--space-3) 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-body);
  color: var(--color-text-sub);
  cursor: pointer;
}

.home__review-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: var(--space-5);
}

.reviews {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.reviews__summary {
  display: flex;
  align-items: center;
  gap: var(--space-5);
  padding: var(--space-7);
  border-radius: var(--radius-lg);
  background: var(--color-surface-mute);
  font-size: var(--font-size-body);
  color: var(--color-text-sub);
}

.reviews__score {
  font-size: var(--font-size-display);
  color: var(--color-text);
}

.reviews__sorts {
  display: flex;
  gap: var(--space-3);
}

.reviews__list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start; /* 같은 줄의 높이는 v-equal-rows가 맞춘다 */
  gap: var(--space-4);
}

.chip {
  height: var(--size-filter-pill-height);
  padding: 0 var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  font-size: var(--font-size-body);
  cursor: pointer;
}

.chip--on {
  border-color: var(--color-text);
  background: var(--color-text);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-inverse);
}

/* 모바일: 회색 바탕에 흰 카드, 사진이 맨 위, 저장·리뷰 쓰기는 하단 바 위에 떠 있다 */
@media (max-width: 767px) {
  .store-detail {
    position: relative;
    display: flow-root; /* 안쪽 요소의 위 여백이 화면 밖으로 겹쳐 나가지 않게 한다 */
    min-height: 100dvh;
    /* 하단 바 뒤까지 회색이 이어지게 한다 (AppLayout이 하단 바만큼 아래 여백을 둔다) */
    margin-bottom: calc(-1 * var(--tabbar-height));
    padding-bottom: calc(var(--tabbar-height) + var(--control-height-cta) + var(--space-8));
    background: var(--color-surface-sub);
  }

  .store-detail__back {
    position: absolute;
    top: var(--space-3);
    left: var(--space-3);
    z-index: 1;
    display: grid;
    place-items: center;
    width: var(--size-icon-button);
    height: var(--size-icon-button);
    padding: 0;
    border: 0;
    border-radius: var(--radius-full);
    background: var(--color-tabbar-bg);
    cursor: pointer;
  }

  .store-detail__back svg {
    width: var(--icon-size-rail);
    height: var(--icon-size-rail);
    fill: none;
    stroke: currentcolor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .store-detail__body {
    gap: var(--space-4);
    width: 100%;
    max-width: none;
    padding: 0;
  }

  .store-detail__message,
  .store-detail__loading {
    padding-top: calc(var(--size-icon-button) + var(--space-7));
  }

  /* 스켈레톤이 회색 바탕과 같은 색이라 흰 카드 위에 올린다 */
  .store-detail__loading {
    margin-top: calc(var(--size-icon-button) + var(--space-5));
    padding: var(--space-5);
    border-radius: var(--radius-xl);
    background: var(--color-surface);
  }

  .store-detail__gallery {
    order: -1;
  }

  /* 사진이 없으면 뒤로 버튼 자리를 비운다 */
  .store-detail__summary:not(:has(~ .store-detail__gallery)) {
    margin-top: calc(var(--size-icon-button) + var(--space-5));
  }

  .actions {
    position: fixed;
    right: 0;
    bottom: calc(var(--tabbar-height) + var(--space-3));
    left: 0;
    z-index: 5;
    gap: var(--space-3);
    padding: 0 var(--space-6);
    pointer-events: none; /* 버튼 옆 빈 곳은 뒤 내용을 누를 수 있다 */
  }

  .actions > * {
    pointer-events: auto;
  }

  .actions__error {
    width: auto;
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    box-shadow: var(--shadow-fab);
  }

  .actions__save {
    width: var(--control-height-field);
    height: var(--control-height-field);
    border-radius: var(--radius-full);
    background: var(--color-surface);
    box-shadow: var(--shadow-fab);
  }

  .actions__save-label {
    display: none;
  }

  .actions__write {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    height: var(--control-height-field);
    padding: 0 var(--space-6);
    box-shadow: var(--shadow-fab);
  }

  .actions__plus {
    display: block;
    width: var(--icon-size-rail);
    height: var(--icon-size-rail);
    fill: none;
    stroke: currentcolor;
    stroke-width: 2.2;
    stroke-linecap: round;
  }

  .tabs {
    margin: 0 var(--space-4);
    padding: var(--space-2);
    gap: var(--space-2);
    border-bottom: 0;
    border-radius: var(--radius-xl);
    background: var(--color-surface);
  }

  .tabs__item {
    height: var(--size-filter-pill-height);
    border-radius: var(--radius-full);
    font-size: var(--font-size-body-lg);
  }

  .home {
    gap: var(--space-4);
  }

  .home__info {
    order: 1;
  }

  .panel {
    margin: 0 var(--space-4);
    padding: var(--space-6) var(--space-5);
    border-radius: var(--radius-xl);
    background: var(--color-surface);
  }

  .panel--map {
    margin: 0;
    padding: 0 0 var(--space-5);
    border-radius: 0;
  }

  .home__map-prefix {
    display: none;
  }

  .panel__title {
    font-size: var(--font-size-title-sm);
  }

  .panel__link {
    font-size: var(--font-size-body-sm);
  }

  .home__review-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-3);
  }

  .reviews {
    gap: var(--space-4);
    margin: 0 var(--space-4);
    padding: var(--space-5);
    border-radius: var(--radius-xl);
    background: var(--color-surface);
  }

  .reviews__summary {
    padding: var(--space-5);
    border-radius: var(--radius-md);
  }

  .reviews__sorts {
    gap: var(--space-2);
  }

  .reviews__list {
    grid-template-columns: minmax(0, 1fr);
  }

  .chip {
    padding: 0 var(--space-4);
    font-size: var(--font-size-body-sm);
  }
}
</style>
