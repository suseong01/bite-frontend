<script setup lang="ts">
// S13 내 리뷰 지도 (FUNC-MYP-006, 008, 009, 010, FUNC-REVIEW-004, 009)
// 디자인 기준: 와이어프레임 `내 리뷰 지도 · 웹`/`내 리뷰 지도 · 모바일 웹`
// 쓰는 API: API-MYP-009, 010, 011, API-REVIEW-006, 009, API-COMMON-001
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useAuthStore } from '@/domains/auth'
import { fetchCategories } from '@/domains/common'
import { fetchReviewMapSummary, type ReviewMapFilter } from '@/domains/myp'
import { deleteReview, fetchMyReviews, MyReviewCard, type MyReviewItem, vEqualRows } from '@/domains/review'
import { ApiError } from '@/shared/api'
import InfoDialog from '@/shared/components/InfoDialog.vue'
import RatingStar from '@/shared/components/RatingStar.vue'
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from '@/shared/components/state'
import { vDragScroll } from '@/shared/utils/dragScroll'

import { currentYear, parseReviewFilter, type ReviewFilter, SORT_OPTIONS, toReviewQuery } from './reviewMap/reviewMap'
import ReviewMapPanel from './reviewMap/ReviewMapPanel.vue'
import { useLoad } from './useLoad'
import { usePagedList } from './usePagedList'

const RESETTABLE_CODES = ['INVALID_INPUT', 'INVALID_SORT']

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const map = useTemplateRef<InstanceType<typeof ReviewMapPanel>>('map')

const thisYear = currentYear(new Date())
const yearOptions = [null, thisYear, thisYear - 1]
const categories = useLoad(fetchCategories)
const categoryList = computed(() => categories.data.value ?? [])

// 필터는 주소에만 둔다. 뒤로 가기가 필터 단계마다 멈추지 않게 replace를 쓴다.
const filter = computed(() => parseReviewFilter(route.query, thisYear))
function applyFilter(patch: Partial<ReviewFilter>) {
  void router.replace({ name: 'reviews', query: toReviewQuery({ ...filter.value, ...patch }) })
}

// 지도·요약과 함께 쓰는 필터. 값이 같으면 같은 객체를 유지해 정렬만 바꿀 때 지도를 다시 부르지 않는다.
const mapFilter = computed<ReviewMapFilter>((previous) => {
  const next = { year: filter.value.year ?? undefined, categoryId: filter.value.categoryId ?? undefined }
  return previous?.year === next.year && previous?.categoryId === next.categoryId ? (previous ?? next) : next
})
const regionId = computed(() => map.value?.regionId ?? null)

const summary = useLoad(() => fetchReviewMapSummary({ ...mapFilter.value, regionId: regionId.value ?? undefined }))
const list = usePagedList(
  (page, size) => {
    const { rating, sort } = filter.value
    return fetchMyReviews({ ...mapFilter.value, ratingMin: rating?.min, ratingMax: rating?.max, sort, page, size })
  },
  (review) => review.reviewId,
)
const { items, totalCount, hasNext, loading, loadingMore, error, moreError } = list

const errorCode = computed(() => (error.value instanceof ApiError ? error.value.code : ''))
// 재발급까지 실패하면 UNAUTHORIZED·TOKEN_EXPIRED가 그대로 온다
const loginRequired = computed(() => ['UNAUTHORIZED', 'TOKEN_EXPIRED'].includes(errorCode.value))
const filtered = computed(() => Boolean(filter.value.year || filter.value.categoryId || filter.value.rating))

function messageOf(cause: unknown): string {
  return cause instanceof ApiError ? cause.message : '알 수 없는 오류가 발생했습니다.'
}

watch(
  () => JSON.stringify(toReviewQuery(filter.value)),
  () => {
    // 다른 화면으로 나가면서 주소가 바뀐 경우
    if (route.name === 'reviews') void list.reload()
  },
)
watch([mapFilter, regionId], () => {
  if (route.name === 'reviews') void summary.load()
})
// 이 화면 위의 팝업에서 로그인하면 다시 불러온다. 지도는 다시 그려지면서 스스로 불러온다.
watch(
  () => auth.member,
  (member) => {
    if (!member || !loginRequired.value) return
    void list.reload()
    void summary.load()
  },
)

// 삭제 (API-REVIEW-006)
const removing = ref<MyReviewItem | null>(null)
const removeBusy = ref(false)
const removeError = ref('')

function askRemove(review: MyReviewItem) {
  removeError.value = ''
  removing.value = review
}

async function confirmRemove() {
  const target = removing.value
  if (!target || removeBusy.value) return
  removeBusy.value = true
  removeError.value = ''
  try {
    await deleteReview(target.reviewId)
  } catch (cause) {
    // 이미 지운 리뷰는 삭제된 것으로 본다 (FUNC-REVIEW-004)
    if (!(cause instanceof ApiError && cause.code === 'REVIEW_NOT_FOUND')) {
      removeError.value = messageOf(cause)
      return
    }
  } finally {
    removeBusy.value = false
  }
  removing.value = null
  void list.reload()
  void summary.load()
  map.value?.reload()
}

onMounted(() => {
  void categories.load()
  void list.reload()
  void summary.load()
})
</script>

<template>
  <div class="reviews">
    <EmptyState
      v-if="loginRequired"
      message="로그인이 필요해요"
      action-label="로그인"
      action-to="/reviews?auth=login"
    />
    <div v-else class="reviews__inner">
      <h1 class="reviews__title">내 리뷰 지도</h1>
      <p v-if="summary.data.value && !summary.error.value" class="reviews__summary" role="status">
        <RatingStar :value="summary.data.value.avgRating?.toFixed(2) ?? '-'" />
        리뷰 {{ summary.data.value.reviewCount.toLocaleString() }}개
      </p>

      <ReviewMapPanel ref="map" class="reviews__map" :filter="mapFilter" :categories="categoryList" />

      <div v-drag-scroll class="filters">
        <div class="filters__group" role="group" aria-label="작성 연도">
          <button
            v-for="year in yearOptions"
            :key="year ?? 0"
            type="button"
            class="chip"
            :aria-pressed="filter.year === year"
            @click="applyFilter({ year })"
          >
            {{ year ?? '전체' }}
          </button>
        </div>
        <template v-if="categoryList.length">
          <span class="filters__divider" aria-hidden="true" />
          <div class="filters__group" role="group" aria-label="음식 종류">
            <button
              v-for="{ categoryId, name } in categoryList"
              :key="categoryId"
              type="button"
              class="chip"
              :aria-pressed="filter.categoryId === categoryId"
              @click="applyFilter({ categoryId: filter.categoryId === categoryId ? null : categoryId })"
            >
              {{ name }}
            </button>
          </div>
        </template>
        <span class="filters__divider" aria-hidden="true" />
        <div class="filters__group" role="group" aria-label="정렬">
          <button
            v-for="option in SORT_OPTIONS"
            :key="option.value"
            type="button"
            class="chip"
            :aria-pressed="filter.sort === option.value"
            @click="applyFilter({ sort: option.value })"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <section class="reviews__list" aria-labelledby="my-reviews">
        <h2 id="my-reviews" class="reviews__subtitle">
          내가 쓴 리뷰
          <span v-if="!loading && !error" class="reviews__count">{{ totalCount.toLocaleString() }}</span>
        </h2>
        <button
          v-if="filter.rating"
          type="button"
          class="chip reviews__rating"
          aria-pressed="true"
          aria-label="별점 구간 해제"
          @click="applyFilter({ rating: null })"
        >
          별점 {{ filter.rating.min.toFixed(1) }}~{{ filter.rating.max.toFixed(1) }} ✕
        </button>

        <LoadingState v-if="loading" class="reviews__grid">
          <SkeletonBlock v-for="n in 4" :key="n" variant="rect" height="var(--size-review-skeleton)" />
        </LoadingState>
        <template v-else-if="error">
          <ErrorState :message="messageOf(error)" @retry="list.reload" />
          <button
            v-if="RESETTABLE_CODES.includes(errorCode)"
            type="button"
            class="more"
            @click="router.replace({ name: 'reviews' })"
          >
            필터 초기화
          </button>
        </template>
        <EmptyState v-else-if="!items.length && !filtered" message="첫 리뷰를 남겨 보세요" />
        <template v-else-if="!items.length">
          <EmptyState message="조건에 맞는 리뷰가 없어요" />
          <button type="button" class="more" @click="router.replace({ name: 'reviews' })">필터 초기화</button>
        </template>
        <template v-else>
          <ul v-equal-rows class="reviews__grid">
            <li v-for="review in items" :key="review.reviewId">
              <MyReviewCard
                :review="review"
                :selected="review.store.storeId === map?.selectedStoreId"
                @locate="map?.focusOn(review)"
                @remove="askRemove(review)"
              />
            </li>
          </ul>
          <ErrorState v-if="moreError" :message="messageOf(moreError)" @retry="list.loadMore" />
          <button v-else-if="hasNext" type="button" class="more" :disabled="loadingMore" @click="list.loadMore">
            {{ loadingMore ? '불러오는 중' : '더 보기' }}
          </button>
        </template>
      </section>
    </div>

    <InfoDialog :open="removing !== null" title="리뷰 삭제" @close="removing = null">
      <h2 class="remove__title">리뷰를 삭제할까요?</h2>
      <p class="remove__text">삭제하면 되돌릴 수 없어요.</p>
      <p v-if="removeError" class="remove__text" role="alert">{{ removeError }}</p>
      <button type="button" class="remove__button" :disabled="removeBusy" @click="confirmRemove">삭제</button>
    </InfoDialog>
  </div>
</template>

<style scoped>
.reviews {
  letter-spacing: var(--letter-spacing-tight);
  word-break: keep-all;
}

.reviews__inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-8) var(--space-4);
  width: calc(100% - 2 * var(--page-gutter));
  max-width: var(--container-content);
  margin: 0 auto;
  padding: var(--space-8) 0 var(--space-home-bottom);
}

.reviews__inner > * {
  grid-column: 1 / -1;
}

.reviews__inner > .reviews__title {
  grid-area: 1 / 1;
  margin: 0;
  font-size: var(--font-size-page-title);
  line-height: var(--line-height-page-title);
}

.reviews__inner > .reviews__summary {
  grid-area: 1 / 2;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin: 0;
  font-size: var(--font-size-heading);
}

.filters,
.filters__group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.filters {
  gap: var(--space-3);
}

.filters__group {
  gap: var(--space-2);
}

.filters__divider {
  width: 1px;
  height: var(--space-6);
  background: var(--color-border);
}

.chip {
  flex: none;
  height: var(--size-chip-height);
  padding: 0 var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  font-size: var(--font-size-body-sm);
  font-weight: var(--font-weight-medium);
  white-space: nowrap;
  cursor: pointer;
}

.chip[aria-pressed='true'] {
  border-color: var(--color-text);
  background: var(--color-text);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-inverse);
}

.reviews__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.reviews__subtitle {
  margin: 0;
  font-size: var(--font-size-heading);
}

.reviews__count {
  font-weight: var(--font-weight-medium);
  color: var(--color-text-sub);
}

.reviews__rating {
  align-self: flex-start;
}

.reviews__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start; /* 같은 줄의 높이는 v-equal-rows가 맞춘다 */
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* 카드가 칸 높이를 채운다 */
.reviews__grid > li {
  display: grid;
  min-width: 0;
}

.more {
  align-self: center;
  height: var(--control-height-button);
  padding: 0 var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.remove__title {
  margin: 0;
  font-size: var(--font-size-title);
}

.remove__text {
  margin: 0;
  color: var(--color-text-sub);
}

.remove__button {
  height: var(--control-height-field);
  border: 0;
  border-radius: var(--radius-md);
  background: var(--color-text);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-inverse);
  cursor: pointer;
}

.remove__button:disabled {
  opacity: 0.5;
  cursor: default;
}

/* 모바일: 지도가 맨 위에 가로로 꽉 차고 제목은 숨긴다 */
@media (max-width: 767px) {
  .reviews {
    /* 하단 바 뒤까지 회색이 이어지게 한다 (AppLayout이 하단 바만큼 아래 여백을 둔다) */
    min-height: 100dvh;
    margin-bottom: calc(-1 * var(--tabbar-height));
    padding-bottom: var(--tabbar-height);
    background: var(--color-surface-sub);
  }

  .reviews__inner {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--space-4);
    padding: 0 0 var(--space-7);
  }

  .reviews__inner > .reviews__title {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  .reviews__inner > .reviews__summary {
    order: 1;
    font-size: var(--font-size-title);
  }

  .reviews__map,
  .filters {
    margin: 0 calc(-1 * var(--page-gutter));
  }

  .filters {
    order: 2;
    flex-wrap: nowrap;
    padding: 0 var(--page-gutter);
    overflow-x: auto;
    scrollbar-width: none;
  }

  .filters__group,
  .filters__divider {
    flex: none;
  }

  .filters__group {
    flex-wrap: nowrap;
  }

  .reviews__list {
    order: 3;
  }

  .reviews__subtitle {
    font-size: var(--font-size-title);
  }

  .reviews__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
