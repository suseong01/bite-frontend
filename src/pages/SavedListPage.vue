<script setup lang="ts">
// 저장목록 지도 (FUNC-MYP-012)와 "전체 저장" 지도(`/saved/all`, FUNC-MYP-002·003)
// 디자인 기준: 와이어프레임 `저장목록 지도 · 웹`/`저장목록 지도 · 모바일 웹`
// 쓰는 API: 목록 API-MYP-015, 016, 017, 019 (+ 담기 창 002, 018) / 전체 저장 API-MYP-002, 014 (+ 관리 창 003, 004, 013, 018) / API-COMMON-001
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/domains/auth'
import { fetchCategories } from '@/domains/common'
import {
  deleteWishList,
  fetchWishes,
  fetchWishListDetail,
  fetchWishLists,
  ListStoreCard,
  listPatch,
  removeStoreFromWishList,
  updateWishList,
  type WishListCreateRequest,
  type WishListDetail,
  WishListFormDialog,
  type WishMapStore,
  type WishSort,
} from '@/domains/myp'
import { scoreText } from '@/domains/store'
import { ApiError } from '@/shared/api'
import ConfirmDialog from '@/shared/components/ConfirmDialog.vue'
import MapPin from '@/shared/components/MapPin.vue'
import MapStackList from '@/shared/components/MapStackList.vue'
import KakaoMap, { type MapPadding } from '@/shared/components/KakaoMap.vue'
import PhotoCredit from '@/shared/components/PhotoCredit.vue'
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from '@/shared/components/state'
import { vDragScroll } from '@/shared/utils/dragScroll'
import { hasTourPhoto } from '@/shared/utils/photoSource'
import { useSheetDrag } from '@/shared/utils/sheetDrag'

import ListStoreAdder from './saved/ListStoreAdder.vue'
import WishManager from './saved/WishManager.vue'
import { isAuthCode, useAction } from './useAction'
import { useLoad } from './useLoad'
import { usePagedList } from './usePagedList'

const SEOUL_CITY_HALL = { lat: 37.5663, lng: 126.9779 }
const SEARCH_DELAY_MS = 300
const SHEETS = [
  { key: 'low', label: '목록 펼치기' },
  { key: 'mid', label: '목록 크게 보기' },
  { key: 'full', label: '목록 접기' },
] as const
const SHEET_TOPS = ['--size-saved-sheet-top-low', '--size-saved-sheet-top-mid', '--size-saved-sheet-top-full']
// 핀 이름표가 잘리지 않게 두는 여백(px)
const PIN_MARGIN = 48
const SORTS: { value: WishSort; label: string }[] = [
  { value: 'createdAt,desc', label: '최근 저장순' },
  { value: 'weightedScore,desc', label: '평점순' },
]

/** all이면 "전체 저장", 아니면 listId의 저장 목록 */
const props = defineProps<{ listId?: string; all?: boolean }>()
const router = useRouter()
const auth = useAuthStore()
const categories = useLoad(fetchCategories)
// 전체 저장의 가게 수와 담기 창의 목록
const lists = useLoad(fetchWishLists)

const keyword = ref('')
const searched = ref('')
const categoryId = ref<number | null>(null)
const sort = ref<WishSort>('createdAt,desc')
const info = ref<Omit<WishListDetail, 'stores'> | null>(null)
/** 보는 중에 다른 곳에서 지워진 목록 */
const missing = ref(false)
const validId = computed(() => props.all || /^\d+$/.test(props.listId ?? ''))

async function fetchPage(page: number, size: number) {
  const id = props.listId
  const query = { page, size, categoryId: categoryId.value ?? undefined, keyword: searched.value || undefined }
  if (props.all) return fetchWishes({ ...query, sort: sort.value })
  const { stores: found, ...header } = await fetchWishListDetail(Number(id), query)
  if (id === props.listId) info.value = header
  return found
}
const stores = usePagedList<WishMapStore>(fetchPage, (store) => store.storeId)
const { items, hasNext, loading, loadingMore, error, moreError } = stores

const errorCode = computed(() => (error.value instanceof ApiError ? error.value.code : ''))
const notFound = computed(() => missing.value || !validId.value || errorCode.value === 'WISH_LIST_NOT_FOUND')
// 앱이 로그인 복구를 마친 뒤 화면을 띄우므로, 회원 정보가 없으면 API 응답을 기다리지 않고 바로 안내한다
const loginRequired = computed(() => !auth.member || isAuthCode(errorCode.value))
const header = computed(() =>
  props.all ? { name: '전체 저장', memo: null, storeCount: lists.data.value?.totalWishCount } : info.value,
)

function messageOf(cause: unknown): string {
  return cause instanceof ApiError ? cause.message : '알 수 없는 오류가 발생했습니다.'
}

const selectedId = ref<number | null>(null)
/** 가게 담기 창이 열려 있다 */
const adding = ref(false)
const sheet = ref(1)
const root = useTemplateRef<HTMLElement>('root')
const { top: sheetTop, handlers: sheetHandlers, onClick: onSheetClick } = useSheetDrag(root, sheet, SHEET_TOPS)

function load(options?: { keep?: boolean }) {
  if (validId.value) void stores.reload(options)
}

function loadLists() {
  if (props.all) void lists.load()
}

watch(
  [() => props.listId, () => props.all],
  () => {
    info.value = null
    missing.value = false
    adding.value = false
    selectedId.value = null
    loadLists()
    load()
  },
  { immediate: true },
)
watch([categoryId, searched, sort], () => {
  selectedId.value = null
  load()
})
// 이 화면 위의 팝업에서 로그인하거나 로그아웃하면 다시 불러온다
watch(
  () => Boolean(auth.member),
  () => {
    info.value = null
    loadLists()
    load()
  },
)

let searchTimer: ReturnType<typeof setTimeout> | undefined
watch(keyword, (value) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => (searched.value = value.trim()), SEARCH_DELAY_MS)
})

// 지도. 좌표가 없는 가게는 핀을 찍지 않는다.
const markers = computed(() =>
  items.value.flatMap(({ storeId, name, lat, lng }) =>
    lat === null || lng === null ? [] : [{ id: storeId, lat, lng, label: name }],
  ),
)

// 같은 자리에 겹친 가게들. 핀이 포개져 고를 수 없어서 목록으로 보여 준다
const stackIds = ref<(number | string)[]>([])
const stackStores = computed(() =>
  items.value
    .filter((store) => stackIds.value.includes(store.storeId))
    .map((store) => ({
      storeId: store.storeId,
      name: store.name,
      score: scoreText(store.weightedScore),
      category: store.categoryName,
    })),
)
watch(selectedId, (id) => {
  if (id !== null) stackIds.value = []
})
function onStackClick(ids: (number | string)[]) {
  selectedId.value = null
  stackIds.value = ids
  if (sheet.value === 2) sheet.value = 1
}

const head = useTemplateRef<HTMLElement>('head')
const panel = useTemplateRef<HTMLElement>('panel')
const mapArea = useTemplateRef<HTMLElement>('mapArea')

// 모바일은 검색바와 시트가 지도를 가린다. 웹은 목록이 지도 옆이라 가리지 않는다.
function fitPadding(): MapPadding {
  const padding = { top: PIN_MARGIN, right: PIN_MARGIN, bottom: PIN_MARGIN, left: PIN_MARGIN }
  const map = mapArea.value?.getBoundingClientRect()
  const list = panel.value?.getBoundingClientRect()
  const search = head.value?.getBoundingClientRect()
  if (!map || !list || !search || list.right <= map.left) return padding
  padding.top += search.bottom - map.top
  // 시트를 끝까지 올린 때에도 지도가 지나치게 축소되지 않게 제한한다.
  padding.bottom += Math.min(map.bottom - list.top, map.height * 0.55)
  return padding
}

async function onPinClick(id: number | string) {
  selectedId.value = Number(id)
  if (sheet.value === 0) sheet.value = 1
  await nextTick()
  // scrollIntoView는 화면 전체 틀까지 밀어 올리므로 목록만 스크롤한다
  const list = panel.value?.querySelector('.saved-list__stores')
  const card = list?.querySelector(`[data-store-id="${id}"]`)
  if (!list || !card) return
  const top = card.getBoundingClientRect().top - list.getBoundingClientRect().top
  const padding = parseFloat(getComputedStyle(list).paddingTop)
  list.scrollBy({ top: top - padding, behavior: 'smooth' })
}

function lostList(code: string | null) {
  if (code !== 'WISH_LIST_NOT_FOUND') return
  editOpen.value = false
  removing.value = null
  adding.value = false
  missing.value = true
}

// 전체 저장의 관리 창에서 메모·저장이 바뀌면 다시 불러온다
const manager = useTemplateRef('manager')

function refresh() {
  void lists.load()
  load({ keep: true })
}

// 북마크한 가게를 이 목록에 담는 창 (API-MYP-018)
function closeAdder(changed: boolean) {
  adding.value = false
  if (changed) load({ keep: true })
}

// 가게 빼기 (API-MYP-019)
const removing = ref<WishMapStore | null>(null)
const removal = useAction()

function askRemove(store: WishMapStore) {
  removal.reset()
  removing.value = store
}

async function remove() {
  const target = removing.value
  if (!target) return
  const code = await removal.run(() => removeStoreFromWishList(Number(props.listId), target.storeId))
  if (code !== null) return lostList(code)
  removing.value = null
  load({ keep: true })
}

// 목록 편집·삭제 (API-MYP-016, 017)
const editOpen = ref(false)
const editing = useAction()
const initial = computed(() => (info.value ? { name: info.value.name, memo: info.value.memo } : undefined))

function openEdit() {
  editing.reset()
  editOpen.value = true
}

async function save(values: WishListCreateRequest) {
  if (!initial.value) return
  const patch = listPatch(initial.value, values)
  if (!patch) {
    editOpen.value = false
    return
  }
  const code = await editing.run(async () => {
    const { name, memo, storeCount } = await updateWishList(Number(props.listId), patch)
    if (info.value) info.value = { ...info.value, name, memo, storeCount }
  })
  if (code !== null) return lostList(code)
  editOpen.value = false
}

async function destroy() {
  const code = await editing.run(() => deleteWishList(Number(props.listId)))
  if (code !== null) return lostList(code)
  void router.replace({ name: 'saved' })
}

onMounted(() => void categories.load())
onBeforeUnmount(() => clearTimeout(searchTimer))
</script>

<template>
  <div v-if="notFound" class="page-container saved-list-message">
    <EmptyState message="저장목록을 찾을 수 없어요" action-label="나의 저장목록으로" action-to="/saved" />
  </div>
  <div v-else-if="loginRequired" class="page-container saved-list-message">
    <EmptyState message="로그인이 필요해요" action-label="로그인" :action-to="{ query: { auth: 'login' } }" />
  </div>
  <div
    v-else
    ref="root"
    class="saved-list"
    :class="[`saved-list--sheet-${SHEETS[sheet]!.key}`, { 'saved-list--dragging': sheetTop !== null }]"
    :style="{ '--sheet-top': sheetTop === null ? undefined : `${sheetTop}px` }"
  >
    <div ref="head" class="saved-list__head">
      <div class="search">
        <RouterLink to="/saved" class="search__back" aria-label="뒤로">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        </RouterLink>
        <svg class="search__icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          v-model="keyword"
          type="search"
          class="search__input"
          maxlength="50"
          aria-label="목록 안에서 검색"
          placeholder="이 목록에서 가게 검색"
        />
      </div>
    </div>

    <section ref="panel" class="saved-list__panel" aria-label="저장목록">
      <button
        type="button"
        class="saved-list__grip"
        :aria-label="SHEETS[sheet]!.label"
        v-on="sheetHandlers"
        @click.capture="onSheetClick"
        @click="sheet = (sheet + 1) % SHEETS.length"
      >
        <span aria-hidden="true" />
      </button>

      <div class="saved-list__info">
        <RouterLink to="/saved" class="saved-list__back">‹ 나의 저장목록</RouterLink>
        <template v-if="header">
          <div class="saved-list__title-row">
            <h1 class="saved-list__title">{{ header.name }}</h1>
            <div v-if="!all" class="saved-list__tools">
              <button
                type="button"
                class="saved-list__edit saved-list__add"
                aria-label="가게 담기"
                aria-haspopup="dialog"
                title="가게 담기"
                @click="adding = true"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              </button>
              <button type="button" class="saved-list__edit" @click="openEdit">편집</button>
            </div>
          </div>
          <p v-if="header.memo" class="saved-list__memo">{{ header.memo }}</p>
          <span v-if="header.storeCount !== undefined" class="saved-list__count">가게 {{ header.storeCount }}곳</span>
        </template>
        <LoadingState v-else-if="loading" />
        <div v-if="all" class="saved-list__sorts" role="group" aria-label="정렬">
          <button
            v-for="option in SORTS"
            :key="option.value"
            type="button"
            class="saved-list__sort"
            :class="{ 'saved-list__sort--on': sort === option.value }"
            :aria-pressed="sort === option.value"
            @click="sort = option.value"
          >
            {{ option.label }}
          </button>
        </div>
        <div v-drag-scroll class="saved-list__chips" role="group" aria-label="음식 카테고리">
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
      </div>

      <div class="saved-list__stores">
        <LoadingState v-if="loading">
          <SkeletonBlock v-for="n in 3" :key="n" variant="rect" height="var(--size-list-store-thumb)" />
        </LoadingState>
        <ErrorState v-else-if="error" :message="messageOf(error)" @retry="load()" />
        <EmptyState
          v-else-if="!items.length"
          :message="
            categoryId !== null || searched
              ? '조건에 맞는 가게가 없어요'
              : all
                ? '아직 저장한 가게가 없어요'
                : '이 목록에 담은 가게가 없어요'
          "
        />
        <template v-else>
          <ListStoreCard
            v-for="store in items"
            :key="store.storeId"
            :data-store-id="store.storeId"
            :store="store"
            :selected="store.storeId === selectedId"
            :manageable="all"
            @select="selectedId = store.storeId"
            @remove="askRemove(store)"
            @manage="manager?.manage(store)"
          />
          <ErrorState v-if="moreError" :message="messageOf(moreError)" @retry="stores.loadMore" />
          <button
            v-else-if="hasNext"
            type="button"
            class="saved-list__more"
            :disabled="loadingMore"
            @click="stores.loadMore"
          >
            {{ loadingMore ? '불러오는 중' : '더 보기' }}
          </button>
          <PhotoCredit v-if="hasTourPhoto(items)" some />
        </template>
      </div>
    </section>

    <div ref="mapArea" class="saved-list__map" aria-label="지도">
      <KakaoMap
        class="saved-list__canvas"
        explorable
        pin-tip
        fit
        stacked
        :clustered="false"
        :center="SEOUL_CITY_HALL"
        :level="4"
        :markers="markers"
        :selected-id="selectedId"
        :fit-padding="fitPadding"
        @pin-click="onPinClick"
        @stack-click="onStackClick"
      >
        <template #pin="{ marker }">
          <MapPin :selected="marker.id === selectedId">{{ marker.label }}</MapPin>
        </template>
      </KakaoMap>
      <MapStackList v-if="stackStores.length" class="saved-list__stack" :stores="stackStores" @close="stackIds = []" />
    </div>

    <WishManager
      v-if="all"
      ref="manager"
      :lists="lists.data.value?.items ?? null"
      :lists-loading="lists.loading.value"
      :lists-error="lists.error.value"
      @changed="refresh"
      @list-created="lists.load"
      @retry-lists="lists.load"
    />
    <ListStoreAdder
      v-if="adding && !all"
      :list-id="Number(listId)"
      @close="closeAdder"
      @lost="lostList('WISH_LIST_NOT_FOUND')"
    />
    <WishListFormDialog
      :open="editOpen"
      title="목록 편집"
      deletable
      :initial="initial"
      :busy="editing.busy.value"
      :error="editing.error.value"
      @submit="save"
      @delete="destroy"
      @close="editOpen = false"
    />
    <ConfirmDialog
      :open="removing !== null"
      title="이 목록에서 뺄까요?"
      :description="removing?.name"
      confirm-label="빼기"
      :busy="removal.busy.value"
      :error="removal.error.value"
      @close="removing = null"
      @confirm="remove"
    />
  </div>
</template>

<style scoped>
/* 값은 와이어프레임 `저장목록 지도 · 웹`/`저장목록 지도 · 모바일 웹` 보드 기준 (docs/design/tokens.md) */
.saved-list-message {
  padding-top: var(--space-9);
}

.saved-list {
  position: relative; /* 목록 안의 숨은 글자(RatingStar)가 틀 밖으로 나가 페이지가 길어지지 않게 한다 */
  display: grid;
  grid-template: auto minmax(0, 1fr) / var(--size-saved-panel) minmax(0, 1fr);
  height: 100vh;
  /* hidden은 코드나 포커스 이동으로 스크롤될 수 있어 clip을 쓴다 */
  overflow: clip;
  letter-spacing: var(--letter-spacing-tight);
  word-break: keep-all;
}

.saved-list svg {
  fill: none;
  stroke: currentcolor;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.saved-list__head {
  grid-area: 1 / 1;
  padding: var(--space-5) var(--space-5) var(--space-4);
  border-right: 1px solid var(--color-border);
}

.search {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  height: var(--control-height-field);
  padding: 0 var(--space-4);
  border: 2px solid var(--color-brand);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.search__back {
  display: none;
}

.search__icon {
  flex: none;
  width: var(--font-size-title);
  height: var(--font-size-title);
  color: var(--color-brand);
}

.search__input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  font-size: var(--font-size-body-lg);
}

.search:focus-within {
  box-shadow: var(--shadow-float);
}

.saved-list__panel {
  grid-area: 2 / 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-right: 1px solid var(--color-border);
  background: var(--color-surface);
}

.saved-list__grip {
  display: none;
}

.saved-list__info {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: 0 var(--space-5) var(--space-5);
  border-bottom: 1px solid var(--color-border-sub);
}

.saved-list__back {
  align-self: flex-start;
  padding: var(--space-1) 0;
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
  text-decoration: none;
}

.saved-list__title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.saved-list__title {
  min-width: 0;
  margin: 0;
  font-size: var(--font-size-page-title);
  line-height: var(--line-height-page-title);
  overflow-wrap: anywhere;
}

.saved-list__edit {
  flex: none;
  height: var(--size-filter-pill-height);
  padding: 0 var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  font-size: var(--font-size-body-sm);
  cursor: pointer;
}

.saved-list__tools {
  display: flex;
  flex: none;
  gap: var(--space-2);
}

.saved-list__add {
  display: grid;
  place-items: center;
  width: var(--size-filter-pill-height);
  padding: 0;
}

.saved-list__add svg {
  width: var(--icon-size-search);
  height: var(--icon-size-search);
  fill: none;
  stroke: currentcolor;
  stroke-width: 2.4;
  stroke-linecap: round;
}

.saved-list__memo {
  margin: 0;
  font-size: var(--font-size-body);
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.saved-list__count {
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.saved-list__sorts {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-4);
}

.saved-list__sort {
  padding: var(--space-1) 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-body-sm);
  color: var(--color-text-mute);
  cursor: pointer;
}

.saved-list__sort--on {
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
}

.saved-list__chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-2);
}

.chip {
  flex: none;
  height: var(--size-filter-pill-height);
  padding: 0 var(--space-4);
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

.saved-list__stores {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-3);
  min-height: 0;
  padding: var(--space-4);
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--color-surface-mute);
}

.saved-list__more {
  flex: none;
  align-self: center;
  height: var(--control-height-button);
  padding: 0 var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.saved-list__map {
  grid-area: 1 / 2 / 3 / 3;
  position: relative;
  min-width: 0;
  overflow: hidden;
}

.saved-list__canvas {
  width: 100%;
  height: 100%;
}

.saved-list__stack {
  position: absolute;
  bottom: var(--space-7);
  left: 50%;
  width: calc(100% - 2 * var(--space-5));
  max-width: var(--size-dialog-width);
  transform: translateX(-50%);
}

/* 모바일: 지도가 바탕이고 검색바는 위에, 목록은 아래 시트에 놓인다 */
@media (max-width: 767px) {
  .saved-list {
    display: block;
    height: 100dvh;
    /* 하단 바 뒤까지 화면을 채운다 (AppLayout이 하단 바만큼 아래 여백을 둔다) */
    margin-bottom: calc(-1 * var(--tabbar-height));
  }

  .saved-list--sheet-low {
    --sheet-top: var(--size-saved-sheet-top-low);
  }

  .saved-list--sheet-mid {
    --sheet-top: var(--size-saved-sheet-top-mid);
  }

  .saved-list--sheet-full {
    --sheet-top: var(--size-saved-sheet-top-full);
  }

  .saved-list__head {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    z-index: 2;
    padding: var(--space-4) var(--space-4) 0;
    border: 0;
  }

  .search {
    gap: var(--space-2);
    padding: 0 var(--space-4) 0 var(--space-1);
    border: 0;
    box-shadow: var(--shadow-float);
  }

  /* 웹은 늘 파란 테두리라 모바일만 다른 검색창처럼 누를 때 두른다 */
  .search:focus-within {
    outline: 2px solid var(--color-brand);
  }

  .search__back {
    display: grid;
    flex: none;
    place-items: center;
    width: var(--size-icon-button);
    height: var(--size-icon-button);
    color: var(--color-text);
  }

  .search__back svg {
    width: var(--icon-size-rail);
    height: var(--icon-size-rail);
  }

  .search__icon,
  .saved-list__back {
    display: none;
  }

  .search__input {
    font-size: var(--font-size-title-sm);
  }

  .saved-list__panel {
    position: absolute;
    top: var(--sheet-top);
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 1;
    border: 0;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    box-shadow: var(--shadow-popover);
    transition: top var(--duration-move) var(--ease-out);
  }

  .saved-list__grip {
    display: grid;
    flex: none;
    place-items: center;
    height: var(--size-filter-pill-height);
    padding: 0;
    border: 0;
    background: transparent;
    cursor: grab;
    touch-action: none; /* 끌어서 시트를 옮긴다 (shared/utils/sheetDrag.ts) */
  }

  .saved-list--dragging .saved-list__panel {
    transition: none;
  }

  .saved-list__grip span {
    width: var(--control-height-button);
    height: var(--space-1);
    border-radius: var(--radius-full);
    background: var(--color-border);
  }

  .saved-list__info {
    padding: 0 var(--space-5) var(--space-3);
  }

  .saved-list__title {
    font-size: var(--font-size-heading);
    line-height: 1.3;
  }

  .saved-list__edit {
    height: var(--space-8);
    font-size: var(--font-size-small);
  }

  .saved-list__add {
    width: var(--space-8);
  }

  .saved-list__memo {
    font-size: var(--font-size-body-sm);
    line-height: 1.5;
  }

  .saved-list__count {
    font-size: var(--font-size-small);
  }

  .saved-list__chips {
    flex-wrap: nowrap;
    margin: 0 calc(-1 * var(--space-5));
    padding: 0 var(--space-5);
    overflow-x: auto;
    scrollbar-width: none;
  }

  .chip {
    height: var(--size-chip-height);
    font-size: var(--font-size-small);
  }

  .saved-list__stores {
    padding: var(--space-3) var(--space-4) calc(var(--tabbar-height) + var(--space-4));
  }

  .saved-list__map {
    position: absolute;
    inset: 0;
  }

  /* 시트 바로 위 */
  .saved-list__stack {
    bottom: calc(100% - var(--sheet-top) + var(--space-4));
  }
}

@media (max-width: 767px) and (prefers-reduced-motion: reduce) {
  .saved-list__panel {
    transition: none;
  }
}
</style>
