<script setup lang="ts">
// 저장 화면 (FUNC-MYP-002, FUNC-MYP-003, FUNC-MYP-012)
// 디자인 기준: 와이어프레임 `저장 · 웹`/`저장 · 모바일 웹`
// 쓰는 API: API-MYP-002, 003, 004, 013, 014, 018, API-COMMON-001
// "전체 저장" 지도(`/saved/all`)는 SavedListPage가 맡는다.
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'

import { useAuthStore } from '@/domains/auth'
import { fetchCategories } from '@/domains/common'
import { fetchWishes, fetchWishLists, type WishItem, WishListCard, type WishSort, WishStoreCard } from '@/domains/myp'
import { ApiError } from '@/shared/api'
import PhotoCredit from '@/shared/components/PhotoCredit.vue'
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from '@/shared/components/state'
import { vDragScroll } from '@/shared/utils/dragScroll'
import { hasTourPhoto } from '@/shared/utils/photoSource'

import WishManager from './saved/WishManager.vue'
import { isAuthCode } from './useAction'
import { useLoad } from './useLoad'
import { usePagedList } from './usePagedList'

const SORTS: { value: WishSort; label: string }[] = [
  { value: 'createdAt,desc', label: '최근 저장순' },
  { value: 'weightedScore,desc', label: '평점순' },
]

const auth = useAuthStore()
const lists = useLoad(fetchWishLists)
const categories = useLoad(fetchCategories)

const categoryId = ref<number | null>(null)
const sort = ref<WishSort>('createdAt,desc')
const wishes = usePagedList<WishItem>(
  (page, size) => fetchWishes({ page, size, sort: sort.value, categoryId: categoryId.value ?? undefined }),
  (wish) => wish.wishId,
)
const { items, totalCount, hasNext, loading, loadingMore, error, moreError } = wishes

// 앱이 로그인 복구를 마친 뒤 화면을 띄우므로, 회원 정보가 없으면 API 응답을 기다리지 않고 바로 안내한다
const loginRequired = computed(
  () =>
    !auth.member ||
    isAuthCode(lists.errorCode.value) ||
    (error.value instanceof ApiError && isAuthCode(error.value.code)),
)

function messageOf(cause: unknown): string {
  return cause instanceof ApiError ? cause.message : '알 수 없는 오류가 발생했습니다.'
}

function loadAll() {
  void lists.load()
  void wishes.reload()
  if (!categories.data.value) void categories.load()
}

// 저장한 가게가 바뀌면 목록의 개수·사진도 달라진다 (해제하면 담긴 목록에서도 빠진다)
function refresh() {
  void lists.load()
  void wishes.reload({ keep: true })
}

watch([categoryId, sort], () => void wishes.reload())
// 이 화면 위의 팝업에서 로그인하거나 로그아웃하면 다시 불러온다
watch(() => Boolean(auth.member), loadAll)

const manager = useTemplateRef('manager')

onMounted(loadAll)
</script>

<template>
  <div class="saved">
    <div class="page-container saved__inner">
      <EmptyState
        v-if="loginRequired"
        class="saved__login"
        message="로그인이 필요해요"
        action-label="로그인"
        :action-to="{ query: { auth: 'login' } }"
      />
      <template v-else>
        <section class="saved__lists" aria-labelledby="saved-lists">
          <div class="saved__head">
            <h1 id="saved-lists" class="saved__title">나의 저장목록</h1>
            <span v-if="lists.data.value" class="saved__count">목록 {{ lists.data.value.items.length }}개</span>
          </div>
          <ErrorState v-if="lists.error.value" :message="lists.error.value" @retry="lists.load" />
          <LoadingState v-else-if="!lists.data.value">
            <SkeletonBlock class="saved__lists-skeleton" variant="rect" height="var(--size-rank-photo)" />
          </LoadingState>
          <div v-else class="saved__grid">
            <WishListCard
              name="전체 저장"
              :store-count="lists.data.value.totalWishCount"
              :thumbnails="lists.data.value.totalThumbnails"
              :to="{ name: 'saved-all' }"
            />
            <WishListCard
              v-for="list in lists.data.value.items"
              :key="list.listId"
              :name="list.name"
              :store-count="list.storeCount"
              :thumbnails="list.thumbnails"
              :to="{ name: 'saved-list', params: { listId: list.listId } }"
            />
            <button type="button" class="saved__new" @click="manager?.openCreate()">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v8M8 12h8" />
              </svg>
              <span>새 목록<span class="saved__new-suffix"> 만들기</span></span>
            </button>
          </div>
        </section>

        <section class="saved__stores" aria-labelledby="saved-stores">
          <div class="saved__stores-head">
            <h2 id="saved-stores" class="saved__section-title">
              내가 저장한 가게
              <span v-if="!loading && !error" class="saved__total">{{ totalCount.toLocaleString() }}</span>
            </h2>
            <div class="saved__sorts" role="group" aria-label="정렬">
              <button
                v-for="option in SORTS"
                :key="option.value"
                type="button"
                class="saved__sort"
                :class="{ 'saved__sort--on': sort === option.value }"
                :aria-pressed="sort === option.value"
                @click="sort = option.value"
              >
                {{ option.label }}
              </button>
            </div>
          </div>
          <div v-drag-scroll class="saved__chips" role="group" aria-label="음식 카테고리">
            <button
              type="button"
              class="chip"
              :class="{ 'chip--on': categoryId === null }"
              :aria-pressed="categoryId === null"
              @click="categoryId = null"
            >
              전체
            </button>
            <button
              v-for="category in categories.data.value ?? []"
              :key="category.categoryId"
              type="button"
              class="chip"
              :class="{ 'chip--on': categoryId === category.categoryId }"
              :aria-pressed="categoryId === category.categoryId"
              @click="categoryId = category.categoryId"
            >
              {{ category.name }}
            </button>
          </div>

          <LoadingState v-if="loading">
            <SkeletonBlock v-for="n in 3" :key="n" variant="rect" height="var(--size-saved-thumb)" />
          </LoadingState>
          <ErrorState v-else-if="error" :message="messageOf(error)" @retry="wishes.reload()" />
          <EmptyState
            v-else-if="!items.length"
            :message="categoryId === null ? '아직 저장한 가게가 없어요' : '조건에 맞는 가게가 없어요'"
          />
          <template v-else>
            <ul class="saved__list">
              <li v-for="wish in items" :key="wish.wishId">
                <WishStoreCard :wish="wish" @memo="manager?.manage(wish, 'memo')" @manage="manager?.manage(wish)" />
              </li>
            </ul>
            <ErrorState v-if="moreError" :message="messageOf(moreError)" @retry="wishes.loadMore" />
            <button
              v-else-if="hasNext"
              type="button"
              class="saved__more"
              :disabled="loadingMore"
              @click="wishes.loadMore"
            >
              {{ loadingMore ? '불러오는 중' : '더 보기' }}
            </button>
            <PhotoCredit v-if="hasTourPhoto(items)" some />
          </template>
        </section>
      </template>
    </div>

    <WishManager
      ref="manager"
      :lists="lists.data.value?.items ?? null"
      :lists-loading="lists.loading.value"
      :lists-error="lists.error.value"
      @changed="refresh"
      @list-created="lists.load"
      @retry-lists="lists.load"
    />
  </div>
</template>

<style scoped>
/* 값은 와이어프레임 `저장 · 웹`/`저장 · 모바일 웹` 보드 기준 (docs/design/tokens.md) */
.saved {
  letter-spacing: var(--letter-spacing-tight);
  word-break: keep-all;
}

.saved__inner {
  display: flex;
  flex-direction: column;
  gap: var(--space-10);
  padding-top: var(--space-8);
  padding-bottom: var(--space-10);
}

.saved__lists {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.saved__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
}

.saved__title {
  margin: 0;
  font-size: var(--font-size-saved-title);
  line-height: var(--line-height-page-title);
}

.saved__count {
  font-size: var(--font-size-body);
  color: var(--color-text-sub);
}

.saved__grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  align-items: start;
  gap: var(--space-7);
}

.saved__new {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  aspect-ratio: 1 / 1;
  padding: 0;
  border: 2px dashed var(--color-border-dashed);
  border-radius: var(--radius-md);
  background: var(--color-surface-mute);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-sub);
  cursor: pointer;
}

.saved__new svg {
  width: var(--space-8);
  height: var(--space-8);
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
}

.saved__stores {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.saved__stores-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  column-gap: var(--space-4);
}

.saved__section-title {
  margin: 0;
  font-size: var(--font-size-saved-section);
}

.saved__total {
  font-weight: var(--font-weight-medium);
  color: var(--color-text-sub);
}

.saved__sorts {
  display: flex;
  gap: var(--space-4);
}

.saved__sort {
  padding: var(--space-2) 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-body-sm);
  color: var(--color-text-mute);
  cursor: pointer;
}

.saved__sort--on {
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
}

.saved__chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.chip {
  flex: none;
  height: var(--size-filter-pill-height);
  padding: 0 var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  font-size: var(--font-size-body-sm);
  white-space: nowrap;
  cursor: pointer;
}

.chip--on {
  border-color: var(--color-text);
  background: var(--color-text);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-inverse);
}

.saved__list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: var(--space-8);
  margin: 0;
  padding: 0;
  list-style: none;
}

.saved__list li {
  min-width: 0;
  border-bottom: 1px solid var(--color-border-sub);
}

.saved__more {
  align-self: center;
  height: var(--control-height-button);
  padding: 0 var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

/* 모바일: 회색 바탕에 저장한 가게만 흰 카드 */
@media (max-width: 767px) {
  .saved {
    /* 하단 바 뒤까지 회색이 이어지게 한다 (AppLayout이 하단 바만큼 아래 여백을 둔다) */
    min-height: 100dvh;
    margin-bottom: calc(-1 * var(--tabbar-height));
    padding-bottom: var(--tabbar-height);
    background: var(--color-surface-sub);
  }

  .saved__inner {
    gap: var(--space-4);
    width: 100%;
    max-width: none;
    padding: var(--space-4) var(--space-4) var(--space-8);
  }

  .saved__lists {
    gap: var(--space-4);
    padding: var(--space-4) var(--space-1) var(--space-3);
  }

  .saved__head {
    align-items: center;
  }

  /* 회색 바탕에서는 스켈레톤 기본 색이 안 보인다 */
  .saved__lists .saved__lists-skeleton {
    background: var(--color-surface);
  }

  .saved__title {
    line-height: 1.3;
  }

  .saved__count {
    font-size: var(--font-size-body-sm);
  }

  .saved__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-4);
  }

  .saved__new {
    gap: var(--space-2);
    background: var(--color-surface-sub);
    font-size: var(--font-size-small);
  }

  .saved__new-suffix {
    display: none;
  }

  .saved__stores,
  .saved__login {
    gap: var(--space-4);
    padding: var(--space-6) var(--space-5);
    border-radius: var(--radius-section);
    background: var(--color-surface);
  }

  .saved__chips {
    flex-wrap: nowrap;
    margin: 0 calc(-1 * var(--space-5));
    padding: 0 var(--space-5);
    overflow-x: auto;
    scrollbar-width: none;
  }

  .chip {
    height: var(--size-chip-height);
    padding: 0 var(--space-4);
  }

  .saved__list {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
