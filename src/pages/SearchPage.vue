<script setup lang="ts">
// S02 검색 (FUNC-STORE-005, FUNC-STORE-016). 디자인 기준: 와이어프레임 `검색 · 웹`/`검색 · 모바일 웹`
// 쓰는 API: API-STORE-002, API-STORE-010, API-STORE-011, API-STORE-012, API-STORE-013
// 웹의 입력창은 상단 헤더(WebHeader)에 있다.
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter, type RouteLocationRaw } from 'vue-router'

import { useAuthStore } from '@/domains/auth'
import { fetchCategories } from '@/domains/common'
import {
  deleteAllSearchHistories,
  deleteSearchHistory,
  fetchRecentViews,
  fetchSearchHistories,
  fetchStoreSuggestions,
} from '@/domains/store'
import { ApiError } from '@/shared/api'
import InfoDialog from '@/shared/components/InfoDialog.vue'
import { searchInput, searchResultLocation } from '@/shared/components/layout/headerSearch'
import SearchField from '@/shared/components/layout/SearchField.vue'
import { EmptyState, ErrorState, LoadingState } from '@/shared/components/state'
import { storeAreaLabel } from '@/shared/utils/regionName'

import { parseFilter } from './explore/exploreFilter'
import { findSpecialtyId } from './home/homeView'
import { useDragScroll } from './home/useDragScroll'
import {
  clearGuestKeywords,
  type GuestStore,
  loadGuestKeywords,
  loadGuestStores,
  removeGuestKeyword,
} from './search/guestHistory'
import { splitByKeyword } from './search/highlight'
import { useLoad } from './useLoad'

interface RecentKeyword {
  keyword: string
  /** 비회원 기록에는 없다 */
  historyId?: number
}

const DEBOUNCE_MS = 300

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const isMember = computed(() => auth.member !== null)

// 검색 결과(S03)에서 돌아오면 쓰던 검색어로 시작한다.
searchInput.value = parseFilter(route.query).keyword
const keyword = computed(() => searchInput.value.trim())
const resultLocation = computed(() => searchResultLocation(keyword.value))

// 미리보기 (API-STORE-002)
const suggestions = useLoad(() => fetchStoreSuggestions(keyword.value))
let timer: ReturnType<typeof setTimeout> | undefined
watch(
  keyword,
  (value, before) => {
    clearTimeout(timer)
    if (!before) {
      suggestions.data.value = null
      suggestions.error.value = ''
    }
    if (value) timer = setTimeout(suggestions.load, DEBOUNCE_MS)
  },
  { immediate: true },
)

// 바로가기. 라멘은 특화 카테고리 ID를 알아야 갈 수 있다.
const categories = useLoad(fetchCategories)
const shortcuts = computed(() => {
  const ramenId = findSpecialtyId(categories.data.value ?? [], '라멘')
  const cards: { title: string; sub: string; mark: string; color: string; to: RouteLocationRaw }[] = [
    {
      title: '이번 주 신규 Top 100',
      sub: '새로 랭킹에 오른 곳',
      mark: 'N',
      color: 'var(--color-brand)',
      to: { name: 'ranking' },
    },
  ]
  if (ramenId !== null) {
    cards.push({
      title: '라멘 Top 10',
      sub: '특화 카테고리 랭킹',
      mark: '10',
      color: 'var(--color-text)',
      to: { name: 'explore', query: { specialtyId: ramenId } },
    })
  }
  cards.push({
    title: '내 주변 맛집',
    sub: '현재 위치 기준',
    mark: '근',
    color: 'var(--color-success)',
    to: { name: 'explore', query: { near: 500 } },
  })
  return cards
})

// 최근 기록: 회원은 서버, 비회원은 이 브라우저
const recentKeywords = useLoad<RecentKeyword[]>(async () =>
  isMember.value ? (await fetchSearchHistories()).items : loadGuestKeywords().map((saved) => ({ keyword: saved })),
)
const recentStores = useLoad<GuestStore[]>(async () =>
  isMember.value
    ? (await fetchRecentViews()).items.map(({ storeId, name, status }) => ({
        storeId,
        name,
        closed: status === 'CLOSED',
      }))
    : loadGuestStores(),
)
const deleteError = ref('')
const confirmOpen = ref(false)
const deletingAll = ref(false)

function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : '알 수 없는 오류가 발생했습니다.'
}

function dropKeyword(target: RecentKeyword) {
  recentKeywords.data.value = recentKeywords.data.value?.filter((item) => item.keyword !== target.keyword) ?? null
}

async function removeKeyword(target: RecentKeyword) {
  deleteError.value = ''
  if (target.historyId === undefined) {
    removeGuestKeyword(target.keyword)
    return dropKeyword(target)
  }
  try {
    await deleteSearchHistory(target.historyId)
    dropKeyword(target)
  } catch (error) {
    // 다른 기기에서 이미 지운 기록이다
    if (error instanceof ApiError && error.code === 'HISTORY_NOT_FOUND') dropKeyword(target)
    else deleteError.value = messageOf(error)
  }
}

async function removeAllKeywords() {
  deleteError.value = ''
  deletingAll.value = true
  try {
    if (isMember.value) await deleteAllSearchHistories()
    else clearGuestKeywords()
    recentKeywords.data.value = []
  } catch (error) {
    deleteError.value = messageOf(error)
  } finally {
    deletingAll.value = false
    confirmOpen.value = false
  }
}

const storeRow = useTemplateRef<HTMLElement>('storeRow')
const { dragging, onPointerDown, onPointerMove, onPointerEnd, onClick } = useDragScroll(storeRow)

function goBack() {
  if (window.history.state?.back) router.back()
  else router.push({ name: 'home' })
}

watch(
  isMember,
  () => {
    recentKeywords.load()
    recentStores.load()
  },
  { immediate: true },
)
onMounted(categories.load)
onBeforeUnmount(() => {
  clearTimeout(timer)
  searchInput.value = ''
})
</script>

<template>
  <div class="search-page">
    <div class="search-page__bar">
      <button type="button" class="search-page__back" aria-label="뒤로" @click="goBack">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
      </button>
      <SearchField />
    </div>

    <div class="search-page__container page-container">
      <section v-if="keyword" class="panel panel--preview" aria-label="검색 미리보기">
        <ErrorState v-if="suggestions.error.value" :message="suggestions.error.value" @retry="suggestions.load" />
        <LoadingState v-else-if="!suggestions.data.value" class="preview__loading" />
        <EmptyState v-else-if="!suggestions.data.value.items.length" inline message="일치하는 가게가 없어요." />
        <template v-else>
          <RouterLink
            v-for="store in suggestions.data.value.items"
            :key="store.storeId"
            :to="{ name: 'store-detail', params: { storeId: store.storeId } }"
            class="preview__row"
          >
            <span class="preview__name">
              <template v-for="(part, index) in splitByKeyword(store.name, keyword)" :key="index">
                <b v-if="part.match">{{ part.text }}</b>
                <template v-else>{{ part.text }}</template>
              </template>
            </span>
            <span class="preview__meta">
              {{ store.categoryName }} · {{ storeAreaLabel(store.regionName, store.areaName, true) }}
            </span>
          </RouterLink>
        </template>
        <RouterLink v-if="resultLocation" :to="resultLocation" class="preview__all">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <span>‘{{ keyword }}’ 검색 결과 전체 보기</span>
        </RouterLink>
      </section>

      <div v-else class="panel">
        <nav class="shortcuts" aria-label="바로가기">
          <RouterLink v-for="card in shortcuts" :key="card.title" :to="card.to" class="shortcut">
            <span class="shortcut__text">
              <span class="shortcut__title">{{ card.title }}</span>
              <span class="shortcut__sub">{{ card.sub }}</span>
            </span>
            <span class="shortcut__mark" :style="{ background: card.color }" aria-hidden="true">{{ card.mark }}</span>
          </RouterLink>
        </nav>

        <section
          v-if="recentKeywords.error.value || recentKeywords.data.value?.length"
          class="recent"
          aria-labelledby="recent-keywords"
        >
          <div class="recent__head">
            <h2 id="recent-keywords" class="recent__title">최근 검색어</h2>
            <button
              v-if="recentKeywords.data.value?.length"
              type="button"
              class="recent__clear"
              @click="confirmOpen = true"
            >
              전체 삭제
            </button>
          </div>
          <ErrorState
            v-if="recentKeywords.error.value"
            :message="recentKeywords.error.value"
            @retry="recentKeywords.load"
          />
          <ul v-else class="recent__chips recent__chips--wrap">
            <li v-for="item in recentKeywords.data.value" :key="item.keyword" class="chip chip--keyword">
              <RouterLink :to="{ name: 'explore', query: { keyword: item.keyword } }" class="chip__link">
                {{ item.keyword }}
              </RouterLink>
              <button
                type="button"
                class="chip__remove"
                :aria-label="`${item.keyword} 삭제`"
                @click="removeKeyword(item)"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </li>
          </ul>
          <p v-if="deleteError" class="recent__error" role="alert">{{ deleteError }}</p>
        </section>

        <section
          v-if="recentStores.error.value || recentStores.data.value?.length"
          class="recent"
          aria-labelledby="recent-stores"
        >
          <div class="recent__head">
            <h2 id="recent-stores" class="recent__title">최근 본 가게</h2>
          </div>
          <ErrorState v-if="recentStores.error.value" :message="recentStores.error.value" @retry="recentStores.load" />
          <ul
            v-else
            ref="storeRow"
            class="recent__chips"
            :class="{ 'recent__chips--dragging': dragging }"
            @pointerdown="onPointerDown"
            @pointermove="onPointerMove"
            @pointerup="onPointerEnd"
            @pointercancel="onPointerEnd"
            @click.capture="onClick"
          >
            <li v-for="store in recentStores.data.value" :key="store.storeId" class="chip">
              <RouterLink
                :to="{ name: 'store-detail', params: { storeId: store.storeId } }"
                class="chip__link"
                draggable="false"
              >
                {{ store.name }}
                <span v-if="store.closed" class="chip__closed">폐업</span>
              </RouterLink>
            </li>
          </ul>
        </section>
      </div>
    </div>

    <InfoDialog :open="confirmOpen" title="최근 검색어 전체 삭제" @close="confirmOpen = false">
      <p class="confirm__message">최근 검색어를 모두 삭제할까요?</p>
      <div class="confirm__actions">
        <button type="button" class="confirm__button" @click="confirmOpen = false">취소</button>
        <button
          type="button"
          class="confirm__button confirm__button--primary"
          :disabled="deletingAll"
          @click="removeAllKeywords"
        >
          삭제
        </button>
      </div>
    </InfoDialog>
  </div>
</template>

<style scoped>
.search-page {
  /* 헤더(입력창 높이 + 위아래 여백)를 뺀 나머지를 옅은 회색으로 채운다 */
  min-height: calc(100vh - var(--control-height-field) - 2 * var(--space-5));
  padding: var(--space-4) 0 var(--space-9);
  background: var(--color-surface-mute);
  letter-spacing: var(--letter-spacing-tight);
}

.search-page svg {
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.search-page__bar {
  display: none;
}

.panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-7);
  max-width: var(--size-search-panel);
  padding: var(--space-7);
  border-radius: var(--radius-xl);
  background: var(--color-surface);
  box-shadow: var(--shadow-popover);
}

/* 바로가기 */
.shortcuts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-4);
}

.shortcut {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-5);
  border-radius: var(--radius-md);
  background: var(--color-surface-mute);
  color: var(--color-text);
  text-decoration: none;
}

.shortcut:hover {
  background: var(--color-surface-sub);
}

.shortcut__text {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.shortcut__title {
  font-size: var(--font-size-title-sm);
  font-weight: var(--font-weight-bold);
}

.shortcut__sub {
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.shortcut__mark {
  display: grid;
  place-items: center;
  width: var(--control-height-button);
  height: var(--control-height-button);
  flex: none;
  border-radius: var(--radius-full);
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-inverse);
}

/* 최근 검색어·최근 본 가게 */
.recent {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
}

.recent__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.recent__title {
  margin: 0;
  font-size: var(--font-size-title);
}

.recent__clear {
  padding: var(--space-3) var(--space-1);
  border: 0;
  background: transparent;
  font-size: var(--font-size-body);
  color: var(--color-text-sub);
  cursor: pointer;
}

.recent__chips {
  display: flex;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  overflow-x: auto;
  scrollbar-width: none;
  list-style: none;
}

.recent__chips--wrap {
  flex-wrap: wrap;
}

.recent__chips--dragging {
  cursor: grabbing;
  user-select: none;
}

.recent__error {
  margin: 0;
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.chip {
  display: flex;
  align-items: center;
  flex: none;
  max-width: 100%;
  height: var(--size-icon-button);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
}

.chip__link {
  display: block;
  padding: var(--space-3) var(--space-6);
  overflow: hidden;
  font-size: var(--font-size-body-lg);
  color: var(--color-text);
  text-decoration: none;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chip--keyword .chip__link {
  padding-right: var(--space-1);
}

.chip__closed {
  margin-left: var(--space-1);
  font-size: var(--font-size-small);
  color: var(--color-text-mute);
}

.chip__remove {
  display: grid;
  place-items: center;
  height: 100%;
  padding: 0 var(--space-4) 0 var(--space-2);
  border: 0;
  background: transparent;
  color: var(--color-text-mute);
  cursor: pointer;
}

.chip__remove svg {
  width: var(--icon-size-search);
  height: var(--icon-size-search);
}

/* 미리보기 */
.panel--preview {
  gap: 0;
}

.preview__loading {
  padding: var(--space-4) var(--space-3);
}

.preview__row {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-4) var(--space-3);
  border-radius: var(--radius-md);
  color: var(--color-text);
  text-decoration: none;
}

.preview__row:hover {
  background: var(--color-surface-mute);
}

.preview__name {
  font-size: var(--font-size-title-sm);
}

.preview__meta {
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.preview__all {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-top: var(--space-3);
  padding: var(--space-5) var(--space-3) 0;
  border-top: 1px solid var(--color-border-sub);
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-bold);
  color: var(--color-brand);
  text-decoration: none;
  overflow-wrap: anywhere;
}

.preview__all svg {
  width: var(--icon-size-search);
  height: var(--icon-size-search);
  flex: none;
}

/* 전체 삭제 확인 */
.confirm__message {
  margin: 0;
  font-size: var(--font-size-title-sm);
  text-align: center;
}

.confirm__actions {
  display: flex;
  gap: var(--space-3);
}

.confirm__button {
  flex: 1;
  height: var(--control-height-field);
  border: 0;
  border-radius: var(--radius-md);
  background: var(--color-surface-sub);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.confirm__button--primary {
  background: var(--color-text);
  color: var(--color-text-inverse);
}

@media (max-width: 767px) {
  .search-page {
    min-height: 100dvh;
    /* 하단 바 뒤까지 회색이 이어지게 한다 (AppLayout이 하단 바만큼 아래 여백을 둔다) */
    margin-bottom: calc(-1 * var(--tabbar-height));
    padding: 0 0 calc(var(--tabbar-height) + var(--space-7));
    background: var(--color-surface-sub);
  }

  .search-page__bar {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    padding: var(--space-4) var(--space-5) var(--space-4) var(--space-1);
  }

  .search-page__back {
    display: grid;
    place-items: center;
    width: var(--size-icon-button);
    height: var(--size-icon-button);
    flex: none;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }

  .search-page__back svg {
    width: var(--icon-size-rail);
    height: var(--icon-size-rail);
  }

  .search-page__container {
    width: 100%;
  }

  .panel {
    gap: var(--space-5);
    max-width: none;
    padding: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }

  .shortcuts {
    display: flex;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-5) var(--space-1);
    overflow-x: auto;
    scrollbar-width: none;
  }

  .shortcut {
    flex: none;
    min-width: var(--size-shortcut-width);
    padding: var(--space-4);
    border-radius: var(--radius-xl);
    background: var(--color-surface);
    box-shadow: var(--shadow-card);
    white-space: nowrap;
  }

  .shortcut__title {
    font-size: var(--font-size-body-lg);
  }

  .shortcut__sub {
    font-size: var(--font-size-small);
  }

  .shortcut__mark {
    width: var(--size-avatar-sm);
    height: var(--size-avatar-sm);
    font-size: var(--font-size-body);
  }

  .recent {
    margin: 0 var(--space-4);
    padding: var(--space-6) var(--space-5);
    border-radius: var(--radius-section);
    background: var(--color-surface);
  }

  .recent__chips {
    flex-wrap: nowrap;
    margin: 0 calc(-1 * var(--space-5));
    padding: 0 var(--space-5);
  }

  .chip {
    border: 0;
    background: var(--color-surface-sub);
  }

  .panel--preview {
    gap: 0;
    padding: 0 var(--space-5);
  }

  .preview__row {
    padding: var(--space-4) 0;
    border-bottom: 1px solid var(--color-border-sub);
    border-radius: 0;
  }

  .preview__all {
    margin-top: 0;
    padding: var(--space-5) 0;
    border-top: 0;
  }
}
</style>
