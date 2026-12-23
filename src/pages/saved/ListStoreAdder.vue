<script setup lang="ts">
// FUNC-MYP-012 저장목록 안에서 북마크한 가게를 골라 담는 창 (API-MYP-002·015·018·019).
// 와이어프레임에 없어 다른 저장 팝업의 모양을 따른다. 누르면 바로 담기고, 다시 누르면 빠진다.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import {
  addStoreToWishList,
  fetchWishes,
  fetchWishListDetail,
  removeStoreFromWishList,
  type WishItem,
} from '@/domains/myp'
import { ApiError } from '@/shared/api'
import InfoDialog from '@/shared/components/InfoDialog.vue'
import PhotoCredit from '@/shared/components/PhotoCredit.vue'
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from '@/shared/components/state'
import { hasTourPhoto } from '@/shared/utils/photoSource'
import { storeAreaLabel } from '@/shared/utils/regionName'

import { fetchAllPages } from '../fetchAllPages'
import { usePagedList } from '../usePagedList'
import { useListMembers } from './listMembers'

const SEARCH_DELAY_MS = 300

const props = defineProps<{ listId: number }>()
/** close의 changed: 담거나 뺀 가게가 있다. lost: 목록이 그사이 지워졌다 */
const emit = defineEmits<{ close: [changed: boolean]; lost: [] }>()

const { members, busy, loadError, error, lost, changed, load, toggle } = useListMembers({
  fetchIds: async () => {
    const stores = await fetchAllPages(
      async (page, size) => (await fetchWishListDetail(props.listId, { page, size })).stores,
    )
    return stores.map((store) => store.storeId)
  },
  add: (storeId) => addStoreToWishList(props.listId, storeId),
  remove: (storeId) => removeStoreFromWishList(props.listId, storeId),
})

const keyword = ref('')
const searched = ref('')
const wishes = usePagedList<WishItem>(
  (page, size) => fetchWishes({ page, size, keyword: searched.value || undefined }),
  (wish) => wish.storeId,
)
const { items, loading, hasNext, loadingMore, error: wishesError, moreError } = wishes

function messageOf(cause: unknown): string {
  return cause instanceof ApiError ? cause.message : '알 수 없는 오류가 발생했습니다.'
}

function metaOf(wish: WishItem): string {
  const status = wish.status === 'CLOSED' ? '폐업' : wish.status === 'SUSPENDED' ? '휴업 중' : ''
  return [wish.categoryName, storeAreaLabel(wish.regionName, wish.areaName, true), status].filter(Boolean).join(' · ')
}

function retry() {
  if (loadError.value) void load()
  if (wishesError.value) void wishes.reload()
}

let searchTimer: ReturnType<typeof setTimeout> | undefined
watch(keyword, (value) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => (searched.value = value.trim()), SEARCH_DELAY_MS)
})
watch(searched, () => void wishes.reload())
watch(lost, () => emit('lost'))

onMounted(() => {
  void load()
  void wishes.reload()
})
onBeforeUnmount(() => clearTimeout(searchTimer))
</script>

<template>
  <InfoDialog open title="가게 담기" @close="emit('close', changed)">
    <h2 class="wish-title">가게 담기</h2>
    <input
      v-model="keyword"
      type="search"
      class="wish-form__input"
      maxlength="50"
      aria-label="저장한 가게 검색"
      placeholder="저장한 가게 검색"
    />
    <p v-if="error" class="wish-error" role="alert">{{ error }}</p>
    <div class="adder">
      <ErrorState v-if="loadError || wishesError" :message="loadError || messageOf(wishesError)" @retry="retry" />
      <LoadingState v-else-if="loading || !members">
        <SkeletonBlock v-for="n in 4" :key="n" variant="rect" height="var(--size-list-store-thumb)" />
      </LoadingState>
      <EmptyState
        v-else-if="!items.length"
        inline
        :message="searched ? '조건에 맞는 가게가 없어요' : '아직 저장한 가게가 없어요'"
      />
      <template v-else>
        <ul class="adder__list">
          <li v-for="wish in items" :key="wish.storeId" class="adder__item">
            <span class="adder__thumb" aria-hidden="true">
              <img v-if="wish.thumbnailUrl" :src="wish.thumbnailUrl" alt="" loading="lazy" />
            </span>
            <span class="adder__text">
              <b class="adder__name">{{ wish.name }}</b>
              <span class="adder__meta">{{ metaOf(wish) }}</span>
            </span>
            <button
              type="button"
              class="adder__toggle"
              :class="{ 'adder__toggle--on': members.has(wish.storeId) }"
              :aria-label="`${wish.name} 담기`"
              :aria-pressed="members.has(wish.storeId)"
              :aria-busy="busy.has(wish.storeId)"
              @click="toggle(wish.storeId)"
            >
              {{ members.has(wish.storeId) ? '담김' : '담기' }}
            </button>
          </li>
        </ul>
        <ErrorState v-if="moreError" :message="messageOf(moreError)" @retry="wishes.loadMore" />
        <button v-else-if="hasNext" type="button" class="wish-button" :disabled="loadingMore" @click="wishes.loadMore">
          {{ loadingMore ? '불러오는 중' : '더 보기' }}
        </button>
        <PhotoCredit v-if="hasTourPhoto(items)" some />
      </template>
    </div>
  </InfoDialog>
</template>

<style scoped>
/* 검색해도 창 크기가 흔들리지 않게 높이를 고정한다 */
.adder {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  height: 50vh;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.adder__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.adder__item {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-border-sub);
}

.adder__thumb {
  flex: none;
  width: var(--size-popup-photo);
  height: var(--size-popup-photo);
  overflow: hidden;
  border-radius: var(--radius-sm);
  background: var(--color-surface-sub);
}

.adder__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.adder__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.adder__name,
.adder__meta {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.adder__name {
  font-size: var(--font-size-body-lg);
}

.adder__meta {
  font-size: var(--font-size-small);
  color: var(--color-text-sub);
}

.adder__toggle {
  flex: none;
  height: var(--size-filter-pill-height);
  padding: 0 var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  font-size: var(--font-size-body-sm);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.adder__toggle--on {
  border-color: var(--color-brand-soft);
  background: var(--color-brand-soft);
  color: var(--color-brand-gradient-end);
}
</style>
