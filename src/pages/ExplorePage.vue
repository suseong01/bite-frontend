<script setup lang="ts">
// S03 탐색·검색 결과 (FUNC-STORE-004, FUNC-STORE-006, FUNC-STORE-007, FUNC-STORE-011)
// 디자인 기준: 와이어프레임 `검색 결과 · 웹`/`검색 결과 · 모바일 웹`
// 쓰는 API: API-STORE-001, API-STORE-003, API-STORE-004, API-COMMON-001, API-COMMON-002
// 목록 응답에는 좌표가 없고 지도 API는 검색어를 받지 않는다. 그래서 핀은 검색 결과가 아니라 지금 보이는 범위의 가게다.
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useAuthStore } from '@/domains/auth'
import { fetchCategories, fetchRegions } from '@/domains/common'
import { fetchMapStores, fetchNearbyStores, fetchStores, scoreText, StoreResultCard } from '@/domains/store'
import { ApiError } from '@/shared/api'
import MapPin from '@/shared/components/MapPin.vue'
import MapStackList from '@/shared/components/MapStackList.vue'
import KakaoMap, { type MapBounds } from '@/shared/components/KakaoMap.vue'
import RatingStar from '@/shared/components/RatingStar.vue'
import PhotoCredit from '@/shared/components/PhotoCredit.vue'
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from '@/shared/components/state'
import { vDragScroll } from '@/shared/utils/dragScroll'
import { hasTourPhoto } from '@/shared/utils/photoSource'
import type { PageResponse, StoreCard } from '@/shared/types'
import { currentPosition, grantedPosition, LocationError, type Position } from '@/shared/utils/geolocation'
import { useSheetDrag } from '@/shared/utils/sheetDrag'

import {
  type ExploreFilter,
  nextRadius,
  parseFilter,
  RADIUS_OPTIONS,
  radiusLabel,
  toListRequest,
  toQuery,
} from './explore/exploreFilter'
import FilterDialog from './explore/FilterDialog.vue'
import { AWARD_LABEL, FILTER_TITLE, type FilterKind, selectedLabel, sortLabel } from './explore/filterOptions'
import { saveGuestKeyword } from './search/guestHistory'
import { useLoad } from './useLoad'
import { usePagedList } from './usePagedList'

const SEOUL_CITY_HALL: Position = { lat: 37.5663, lng: 126.9779 }
const DEFAULT_LEVEL = 4
// 반경 전체가 화면에 들어오는 카카오 확대 단계
const RADIUS_LEVEL = { 500: 4, 1000: 5, 3000: 6 } as const
const RESETTABLE_CODES = ['INVALID_INPUT', 'INVALID_SORT']
const SHEETS = [
  { key: 'low', label: '목록 펼치기' },
  { key: 'mid', label: '목록 크게 보기' },
  { key: 'full', label: '목록 접기' },
] as const
const SHEET_TOPS = ['--size-sheet-top-low', '--size-sheet-top-mid', '--size-sheet-top-full']

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const filter = computed(() => parseFilter(route.query))
const regions = useLoad(fetchRegions)
const categories = useLoad(fetchCategories)
const regionRoot = computed(() => regions.data.value?.[0] ?? null)
const categoryList = computed(() => categories.data.value ?? [])

function loadOptions() {
  if (!regions.data.value) regions.load()
  if (!categories.data.value) categories.load()
}

// 필터는 주소에만 둔다. 뒤로 가기가 필터 단계마다 멈추지 않게 replace를 쓴다.
function applyFilter(patch: Partial<ExploreFilter>) {
  router.replace({ name: 'explore', query: toQuery({ ...filter.value, ...patch }) })
}
function resetFilter() {
  router.replace({ name: 'explore', query: filter.value.keyword ? { keyword: filter.value.keyword } : {} })
}

const openFilter = ref<FilterKind | null>(null)
const filterChips = computed(() => {
  const kinds: FilterKind[] = filter.value.near ? ['category'] : ['sort', 'region', 'category', 'rating', 'reviews']
  return kinds.map((kind) => {
    const selected = selectedLabel(kind, filter.value, regionRoot.value, categoryList.value)
    return {
      kind,
      label: kind === 'sort' ? `${selected} ▾` : (selected ?? FILTER_TITLE[kind]),
      on: kind !== 'sort' && selected !== null,
    }
  })
})

// 목록 (API-STORE-001, 내 주변은 API-STORE-004)
const position = ref<Position | null>(null)
/** distanceM은 내 주변 목록에만 있다 */
type StoreListItem = StoreCard & { distanceM?: number }
const fetchPage = async (page: number, size: number): Promise<PageResponse<StoreListItem>> => {
  const { near, categoryId } = filter.value
  if (!near) return fetchStores({ ...toListRequest(filter.value), page, size })
  position.value ??= await currentPosition()
  return fetchNearbyStores({ ...position.value, radius: near, categoryId: categoryId ?? undefined, page, size })
}
const list = usePagedList(fetchPage, (store) => store.storeId)
const { items, totalCount, hasNext, loading, loadingMore, error, moreError } = list
const locationFailed = computed(() => error.value instanceof LocationError)
const canReset = computed(() => error.value instanceof ApiError && RESETTABLE_CODES.includes(error.value.code))
const widerRadius = computed(() => (filter.value.near ? nextRadius(filter.value.near) : null))

function messageOf(cause: unknown): string {
  return cause instanceof ApiError ? cause.message : '알 수 없는 오류가 발생했습니다.'
}

watch(
  () => JSON.stringify(toQuery(filter.value)),
  () => {
    // 다른 화면으로 나가면서 주소가 바뀐 경우
    if (route.name !== 'explore') return
    const { keyword, near } = filter.value
    // FUNC-STORE-016 회원의 검색어는 서버가 목록 조회 때 저장한다
    if (keyword && !near && !auth.member) saveGuestKeyword(keyword)
    list.reload()
  },
  { immediate: true },
)

// 지도 (API-STORE-003)
const center = ref<Position>(SEOUL_CITY_HALL)
const level = computed(() => (filter.value.near ? RADIUS_LEVEL[filter.value.near] : DEFAULT_LEVEL))
const bounds = ref<MapBounds | null>(null)
const pins = useLoad(async () => {
  if (!bounds.value) return null
  return fetchMapStores({ ...bounds.value, categoryId: filter.value.categoryId ?? undefined })
})
// 처음 열 때와 화면이 지도를 옮긴 때는 핀을 바로 찾고, 사용자가 옮긴 때는 "현재 지도에서 재검색"을 기다린다.
let searchOnIdle = true

function onMapIdle(next: MapBounds) {
  bounds.value = next
  if (!searchOnIdle) return
  searchOnIdle = false
  searchPins()
}
function searchPins() {
  selectedId.value = null
  stackIds.value = []
  pins.load()
}

const markers = computed(() =>
  (pins.data.value?.items ?? []).map((store) => ({
    id: store.storeId,
    lat: store.lat,
    lng: store.lng,
    label: `${store.name} 평점 ${scoreText(store.weightedScore)}`,
  })),
)
const pinStores = computed(() => new Map(pins.data.value?.items.map((store) => [store.storeId, store])))
const selectedId = ref<number | null>(null)
const selectedStore = computed(() => pinStores.value.get(selectedId.value ?? -1) ?? null)
const selectedCategory = computed(
  () => categoryList.value.find((category) => category.categoryId === selectedStore.value?.categoryId)?.name,
)
// 같은 자리에 겹친 가게들. 핀이 포개져 고를 수 없어서 목록으로 보여 준다
const stackIds = ref<(number | string)[]>([])
const stackStores = computed(() =>
  stackIds.value.flatMap((id) => {
    const store = pinStores.value.get(Number(id))
    if (!store) return []
    const category = categoryList.value.find((item) => item.categoryId === store.categoryId)?.name
    return [{ storeId: store.storeId, name: store.name, score: scoreText(store.weightedScore), category }]
  }),
)
const mapNotice = computed(() => {
  if (pins.error.value) return pins.error.value
  if (pins.loading.value || !pins.data.value) return ''
  if (pins.data.value.truncated) return '지도를 확대해 보세요'
  return pins.data.value.items.length ? '' : '이 지역에 가게가 없어요'
})

// 리뷰가 없어 평점이 없는 가게는 이름만 보여 준다
function pinLabel(id: number): string {
  const store = pinStores.value.get(id)
  if (!store) return ''
  return store.weightedScore === null ? store.name : `${store.name} ★${scoreText(store.weightedScore)}`
}

function onStackClick(ids: (number | string)[]) {
  selectedId.value = null
  stackIds.value = ids
}
function onPinClick(id: number | string) {
  stackIds.value = []
  selectedId.value = selectedId.value === id ? null : Number(id)
}

function moveMap(to: Position) {
  searchOnIdle = true
  center.value = { ...to }
}

watch([position, () => filter.value.near], ([found, near]) => {
  if (found && near) moveMap(found)
})
watch(
  () => filter.value.categoryId,
  () => {
    if (route.name === 'explore' && bounds.value) searchPins()
  },
)

// 웹은 목록 패널을 접고, 모바일은 시트를 3단계로 올린다.
const panelOpen = ref(true)
const sheet = ref(1)
const root = useTemplateRef<HTMLElement>('root')
const { top: sheetTop, handlers: sheetHandlers, onClick: onSheetClick } = useSheetDrag(root, sheet, SHEET_TOPS)
function showList() {
  panelOpen.value = true
  sheet.value = 2
}

onMounted(async () => {
  loadOptions()
  if (filter.value.near) return
  const granted = await grantedPosition()
  if (granted && !filter.value.near) moveMap(granted)
})
</script>

<template>
  <div
    ref="root"
    class="explore"
    :class="[
      `explore--sheet-${SHEETS[sheet]!.key}`,
      { 'explore--panel-closed': !panelOpen, 'explore--dragging': sheetTop !== null },
    ]"
    :style="{ '--sheet-top': sheetTop === null ? undefined : `${sheetTop}px` }"
  >
    <div class="explore__head">
      <div class="search-bar">
        <RouterLink
          :to="{ name: 'search', query: filter.keyword ? { keyword: filter.keyword } : {} }"
          class="search-bar__link"
        >
          <svg class="search-bar__icon search-bar__icon--web" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <svg class="search-bar__icon search-bar__icon--mobile" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
          <span v-if="filter.keyword" class="search-bar__text">{{ filter.keyword }}</span>
          <span v-else class="search-bar__text search-bar__text--empty">가게 이름으로 검색</span>
        </RouterLink>
        <button
          v-if="filter.keyword"
          type="button"
          class="search-bar__clear"
          aria-label="검색어 지우기"
          @click="applyFilter({ keyword: '' })"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>

      <div v-drag-scroll class="filters" role="group" aria-label="필터">
        <template v-if="filter.near">
          <button type="button" class="chip chip--on" aria-label="내 주변 해제" @click="applyFilter({ near: null })">
            내 주변 ✕
          </button>
          <button
            v-for="radius in RADIUS_OPTIONS"
            :key="radius"
            type="button"
            class="chip"
            :class="{ 'chip--on': filter.near === radius }"
            :aria-pressed="filter.near === radius"
            @click="applyFilter({ near: radius })"
          >
            {{ radiusLabel(radius) }}
          </button>
        </template>
        <button
          v-if="filter.award"
          type="button"
          class="chip chip--on"
          :aria-label="`${AWARD_LABEL[filter.award]} 해제`"
          @click="applyFilter({ award: null })"
        >
          {{ AWARD_LABEL[filter.award] }} ✕
        </button>
        <button
          v-for="chip in filterChips"
          :key="chip.kind"
          type="button"
          class="chip"
          :class="{ 'chip--on': chip.on }"
          aria-haspopup="dialog"
          @click="openFilter = chip.kind"
        >
          {{ chip.label }}
        </button>
      </div>
    </div>

    <section class="explore__list" aria-label="검색 결과 목록">
      <button
        type="button"
        class="explore__grip"
        :aria-label="SHEETS[sheet]!.label"
        v-on="sheetHandlers"
        @click.capture="onSheetClick"
        @click="sheet = (sheet + 1) % SHEETS.length"
      >
        <span aria-hidden="true" />
      </button>
      <p v-if="!loading && !error" class="explore__count" role="status" v-on="sheetHandlers">
        검색 결과 {{ totalCount.toLocaleString() }}곳 · {{ filter.near ? '가까운순' : sortLabel(filter.sort) }}
      </p>

      <div class="explore__results">
        <LoadingState v-if="loading" class="explore__state">
          <SkeletonBlock v-for="n in 5" :key="n" variant="rect" height="var(--size-result-photo-height)" />
        </LoadingState>
        <div v-else-if="locationFailed" class="explore__state">
          <EmptyState message="위치를 켜거나 지역을 골라 주세요" />
          <button type="button" class="action" @click="openFilter = 'region'">지역 선택</button>
        </div>
        <div v-else-if="error" class="explore__state">
          <ErrorState :message="messageOf(error)" @retry="list.reload" />
          <button v-if="canReset" type="button" class="action" @click="resetFilter">필터 초기화</button>
        </div>
        <div v-else-if="!items.length && filter.near" class="explore__state">
          <EmptyState message="반경을 넓혀 보세요" />
          <button v-if="widerRadius" type="button" class="action" @click="applyFilter({ near: widerRadius })">
            {{ radiusLabel(widerRadius) }}로 넓히기
          </button>
        </div>
        <div v-else-if="!items.length" class="explore__state">
          <EmptyState message="조건에 맞는 가게가 없어요" />
          <button type="button" class="action" @click="resetFilter">필터 초기화</button>
        </div>
        <template v-else>
          <StoreResultCard
            v-for="store in items"
            :key="store.storeId"
            :store="store"
            :distance-m="store.distanceM"
            :selected="store.storeId === selectedId"
          />
          <ErrorState
            v-if="moreError"
            class="explore__more-error"
            :message="messageOf(moreError)"
            @retry="list.loadMore"
          />
          <button v-else-if="hasNext" type="button" class="action" :disabled="loadingMore" @click="list.loadMore">
            {{ loadingMore ? '불러오는 중' : '더 보기' }}
          </button>
          <PhotoCredit v-if="hasTourPhoto(items)" class="explore__credit" some />
        </template>
      </div>
    </section>

    <div class="explore__map" aria-label="지도">
      <KakaoMap
        class="explore__canvas"
        explorable
        pin-tip
        stacked
        :center="center"
        :level="level"
        :markers="markers"
        :selected-id="selectedId"
        @idle="onMapIdle"
        @pin-click="onPinClick"
        @stack-click="onStackClick"
      >
        <template #pin="{ marker }">
          <MapPin :selected="marker.id === selectedId">{{ pinLabel(Number(marker.id)) }}</MapPin>
        </template>
        <template #error-action>
          <button type="button" class="action" @click="showList">목록 보기</button>
        </template>
      </KakaoMap>

      <div class="overlay">
        <button
          v-if="bounds"
          type="button"
          class="overlay__research"
          :disabled="pins.loading.value"
          @click="searchPins"
        >
          현재 지도에서 재검색
        </button>
        <p v-if="mapNotice" class="overlay__notice" role="status">{{ mapNotice }}</p>
      </div>

      <MapStackList v-if="stackStores.length" class="map-stack-card" :stores="stackStores" @close="stackIds = []" />
      <RouterLink
        v-if="selectedStore"
        :to="{ name: 'store-detail', params: { storeId: selectedStore.storeId } }"
        class="summary"
      >
        <span class="summary__name">{{ selectedStore.name }}</span>
        <span class="summary__meta">
          <RatingStar class="summary__score" :value="scoreText(selectedStore.weightedScore)" />
          {{ selectedCategory }}
        </span>
      </RouterLink>

      <button
        type="button"
        class="explore__handle"
        :aria-label="panelOpen ? '목록 접기' : '목록 펼치기'"
        @click="panelOpen = !panelOpen"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path :d="panelOpen ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'" />
        </svg>
      </button>
    </div>

    <FilterDialog
      :kind="openFilter"
      :filter="filter"
      :region-root="regionRoot"
      :categories="categoryList"
      :error="regions.error.value || categories.error.value"
      @pick="applyFilter(openFilter === 'region' ? { ...$event, near: null } : $event)"
      @retry="loadOptions"
      @close="openFilter = null"
    />
  </div>
</template>

<style scoped>
.explore {
  position: relative; /* 목록 안의 숨은 글자(RatingStar)가 틀 밖으로 나가 페이지가 길어지지 않게 한다 */
  display: grid;
  grid-template: auto minmax(0, 1fr) / var(--size-result-panel) minmax(0, 1fr);
  height: 100vh;
  overflow: hidden;
  letter-spacing: var(--letter-spacing-tight);
}

.explore svg {
  fill: none;
  stroke: currentcolor;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* 검색바와 필터 */
.explore__head {
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5) var(--space-5) var(--space-4);
  border-right: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border-sub);
}

.search-bar {
  display: flex;
  align-items: center;
  height: var(--control-height-field);
  border: 2px solid var(--color-brand);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.search-bar__link {
  flex: 1;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
  height: 100%;
  padding: 0 var(--space-4);
  color: var(--color-text);
  text-decoration: none;
}

.search-bar__icon {
  width: var(--font-size-title);
  height: var(--font-size-title);
  flex: none;
}

.search-bar__icon--web {
  color: var(--color-brand);
}

.search-bar__icon--mobile {
  display: none;
}

.search-bar__text {
  overflow: hidden;
  font-size: var(--font-size-title-sm);
  font-weight: var(--font-weight-bold);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.search-bar__text--empty {
  font-weight: var(--font-weight-medium);
  color: var(--color-text-mute);
}

.search-bar__clear {
  display: grid;
  place-items: center;
  width: var(--size-icon-button);
  height: 100%;
  flex: none;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-sub);
  cursor: pointer;
}

.search-bar__clear svg {
  width: var(--icon-size-search);
  height: var(--icon-size-search);
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.chip {
  flex: none;
  height: var(--size-filter-pill-height);
  padding: 0 var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  font-size: var(--font-size-body-sm);
  color: var(--color-text);
  white-space: nowrap;
  cursor: pointer;
}

.chip--on {
  border-color: var(--color-text);
  background: var(--color-text);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-inverse);
}

/* 결과 목록 */
.explore__list {
  grid-area: 2 / 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-right: 1px solid var(--color-border);
  background: var(--color-surface);
}

.explore__grip {
  display: none;
}

.explore__count {
  margin: 0;
  padding: var(--space-4) var(--space-5) var(--space-1);
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.explore__results {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.explore__state,
.explore__more-error {
  margin: var(--space-5);
}

.action {
  display: block;
  height: var(--control-height-button);
  margin: var(--space-5) auto;
  padding: 0 var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  cursor: pointer;
}

.explore--panel-closed {
  grid-template-columns: 0 minmax(0, 1fr);
}

.explore--panel-closed .explore__head,
.explore--panel-closed .explore__list {
  display: none;
}

/* 지도 */
.explore__map {
  grid-area: 1 / 2 / 3 / 3;
  position: relative;
  min-width: 0;
  overflow: hidden;
}

.explore__canvas {
  --map-pin-size: var(--size-explore-pin);
  --map-pin-size-selected: var(--size-explore-pin-selected);

  width: 100%;
  height: 100%;
}

.explore__canvas .action {
  margin: 0 auto;
}

.explore__handle {
  position: absolute;
  top: 50%;
  left: 0;
  display: grid;
  place-items: center;
  width: var(--size-panel-handle-width);
  height: var(--size-panel-handle-height);
  padding: 0;
  border: 1px solid var(--color-border);
  border-left: 0;
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
  background: var(--color-surface);
  color: var(--color-text-sub);
  transform: translateY(-50%);
  cursor: pointer;
}

.explore__handle svg {
  width: var(--icon-size-search);
  height: var(--icon-size-search);
}

/* 지도 위 버튼. 빈 곳은 지도를 끌 수 있게 눌림을 넘긴다 */
.overlay {
  position: absolute;
  top: var(--space-5);
  right: var(--space-5);
  left: var(--space-5);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-5);
  pointer-events: none;
}

.overlay button {
  pointer-events: auto;
}

.overlay__research {
  height: var(--control-height-button);
  padding: 0 var(--space-5);
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-text);
  box-shadow: var(--shadow-float);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-inverse);
  cursor: pointer;
}

.overlay__notice {
  margin: 0;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  box-shadow: var(--shadow-float);
  font-size: var(--font-size-body-sm);
}

.summary,
.map-stack-card {
  position: absolute;
  bottom: var(--space-7);
  left: 50%;
  width: calc(100% - 2 * var(--space-5));
  max-width: var(--size-dialog-width);
  transform: translateX(-50%);
}

.summary {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-popover);
  color: var(--color-text);
  text-decoration: none;
}

.summary__name {
  font-size: var(--font-size-title);
  font-weight: var(--font-weight-bold);
}

.summary__meta {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: var(--font-size-body);
  color: var(--color-text-sub);
}

.summary__score {
  color: var(--color-text);
}

.explore__credit {
  padding: var(--space-4) var(--space-5);
}

/* 모바일: 지도가 바탕이고 검색바·필터는 위에, 목록은 아래 시트에 놓인다 */
@media (max-width: 767px) {
  .explore {
    display: block;
    height: 100dvh;
    /* 하단 바 뒤까지 화면을 채운다 (AppLayout이 하단 바만큼 아래 여백을 둔다) */
    margin-bottom: calc(-1 * var(--tabbar-height));
  }

  .explore--sheet-low {
    --sheet-top: var(--size-sheet-top-low);
  }

  .explore--sheet-mid {
    --sheet-top: var(--size-sheet-top-mid);
  }

  .explore--sheet-full {
    --sheet-top: var(--size-sheet-top-full);
  }

  .explore__head,
  .explore--panel-closed .explore__head {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    z-index: 2;
    display: flex;
    gap: var(--space-3);
    padding: var(--space-4) var(--space-4) 0;
    border: 0;
    pointer-events: none;
  }

  .search-bar,
  .filters {
    pointer-events: auto;
  }

  .search-bar {
    border: 0;
    box-shadow: var(--shadow-float);
  }

  .search-bar__icon {
    width: var(--icon-size-rail);
    height: var(--icon-size-rail);
  }

  .search-bar__icon--web {
    display: none;
  }

  .search-bar__icon--mobile {
    display: block;
  }

  .search-bar__text {
    font-size: var(--font-size-body-lg);
  }

  .filters {
    flex-wrap: nowrap;
    margin: 0 calc(-1 * var(--space-4));
    padding: 0 var(--space-4) var(--space-1);
    overflow-x: auto;
    scrollbar-width: none;
  }

  .chip {
    border: 0;
    box-shadow: var(--shadow-float);
  }

  .explore__list,
  .explore--panel-closed .explore__list {
    position: absolute;
    top: var(--sheet-top);
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 1;
    display: flex;
    border: 0;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    box-shadow: var(--shadow-popover);
    transition: top var(--duration-move) var(--ease-out);
  }

  .explore__grip {
    display: grid;
    place-items: center;
    flex: none;
    height: var(--size-icon-button);
    padding: 0;
    border: 0;
    background: transparent;
    cursor: grab;
  }

  /* 손잡이와 결과 수 줄을 끌어 시트를 옮긴다 (shared/utils/sheetDrag.ts) */
  .explore__grip,
  .explore__count {
    touch-action: none;
    user-select: none;
  }

  .explore--dragging .explore__list {
    transition: none;
  }

  .explore__grip span {
    width: var(--control-height-button);
    height: var(--space-1);
    border-radius: var(--radius-full);
    background: var(--color-border);
  }

  .explore__count {
    padding: 0 var(--space-5) var(--space-3);
    border-bottom: 1px solid var(--color-border-sub);
  }

  .explore__results {
    padding-bottom: calc(var(--tabbar-height) + var(--space-4));
  }

  /* 시트가 가장 낮을 때까지만 지도를 그려, 지도 중심이 시트에 덜 가린다 */
  .explore__map {
    position: absolute;
    inset: 0;
    bottom: auto;
    height: calc(var(--size-sheet-top-low) + var(--radius-lg));
  }

  .explore__handle {
    display: none;
  }

  /* 검색바와 필터 아래 */
  .overlay {
    top: calc(var(--control-height-field) + var(--size-filter-pill-height) + var(--space-8));
    gap: var(--space-3);
  }

  .overlay__research {
    height: var(--size-filter-pill-height);
    font-size: var(--font-size-body-sm);
  }

  /* 시트 바로 위 */
  .summary,
  .map-stack-card {
    position: fixed;
    bottom: calc(100% - var(--sheet-top) + var(--space-4));
  }

  .explore--sheet-full .summary,
  .explore--sheet-full .map-stack-card {
    display: none;
  }
}

@media (max-width: 767px) and (prefers-reduced-motion: reduce) {
  .explore__list {
    transition: none;
  }
}
</style>
