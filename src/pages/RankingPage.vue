<script setup lang="ts">
// S05 랭킹 (FUNC-RANKING-003, FUNC-MYP-001, FUNC-MYP-002). 디자인 기준: 와이어프레임 `랭킹 · 웹`/`랭킹 · 모바일 웹`
// 쓰는 API: API-RANKING-001, API-COMMON-001, API-COMMON-002, API-MYP-001, API-MYP-002, API-MYP-004
import { computed, onMounted, reactive, ref, watch } from 'vue'

import { fetchCategories, fetchRegions, type CategoryNode, type RegionNode } from '@/domains/common'
import { fetchRankings, RankingRow, type RankingResponse } from '@/domains/ranking'
import { ApiError } from '@/shared/api'
import GuideDialog from '@/shared/components/GuideDialog.vue'
import RankingTabs from '@/shared/components/RankingTabs.vue'
import SlidingTabs from '@/shared/components/SlidingTabs.vue'
import PhotoCredit from '@/shared/components/PhotoCredit.vue'
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from '@/shared/components/state'
import { hasTourPhoto } from '@/shared/utils/photoSource'
import { shortRegionName, sortByCitySize } from '@/shared/utils/regionName'

import {
  ALL_CATEGORY_ID,
  areaGroupsOf,
  buildTitle,
  hasMore,
  mergeRankings,
  rankingRequests,
  visibleItems,
  type RankingFilter,
} from './ranking/rankingFilter'
import { RANKING_GUIDE } from './ranking/rankingGuide'
import { useMemberWishes } from './useMemberWishes'

const { wishes, failed: wishFailed, toggle: toggleWish } = useMemberWishes()
const root = ref<RegionNode | null>(null)
const categories = ref<CategoryNode[]>([])
const treeError = ref('')
const ranking = ref<RankingResponse | null>(null)
const rankingLoading = ref(true)
const rankingError = ref('')
const expanded = ref(false)
const guideOpen = ref(false)

const filter = reactive<RankingFilter>({
  sidoId: 1,
  area: null,
  categoryId: ALL_CATEGORY_ID,
  limit: 100,
})

const sidos = computed(() => sortByCitySize(root.value?.children ?? [], (sido) => sido.name))
const areaGroups = computed(() => (root.value ? areaGroupsOf(root.value, filter.sidoId) : []))
const title = computed(() => (root.value ? buildTitle(filter, root.value, categories.value) : ''))
const items = computed(() => ranking.value?.items ?? [])
// 필터가 아니라 받아 온 응답 기준이라 화면의 목록과 어긋나지 않는다.
const nationwide = computed(() => ranking.value?.region.regionId === root.value?.regionId)
// 지도(S03)에는 지역·음식 종류만 넘긴다. 동네 묶음은 여러 구라서 시도로 넘긴다.
const mapQuery = computed(() => ({
  ...(filter.sidoId !== root.value?.regionId && { regionId: filter.sidoId }),
  ...(filter.categoryId !== ALL_CATEGORY_ID && { categoryId: filter.categoryId }),
}))
const shown = computed(() => visibleItems(items.value, expanded.value))

function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : '알 수 없는 오류가 발생했습니다.'
}

async function loadTree() {
  treeError.value = ''
  try {
    const [regions, cats] = await Promise.all([fetchRegions(), fetchCategories()])
    root.value = regions[0] ?? null
    categories.value = cats
    if (root.value) filter.sidoId = root.value.regionId
    else treeError.value = '지역 정보를 불러오지 못했습니다.'
  } catch (error) {
    treeError.value = messageOf(error)
  }
}

// 필터를 빠르게 바꾸면 응답이 뒤바뀔 수 있어 마지막 요청만 반영한다.
let requestSeq = 0
async function loadRanking() {
  const seq = ++requestSeq
  rankingLoading.value = true
  rankingError.value = ''
  expanded.value = false
  try {
    const responses = await Promise.all(rankingRequests(filter, root.value).map((params) => fetchRankings(params)))
    if (seq === requestSeq) ranking.value = mergeRankings(responses, filter.limit)
  } catch (error) {
    if (seq === requestSeq) rankingError.value = messageOf(error)
  } finally {
    if (seq === requestSeq) rankingLoading.value = false
  }
}

function pickSido(id: number) {
  filter.sidoId = id
  filter.area = null
}
function pickCategory(id: number) {
  filter.categoryId = id
}

watch(() => rankingRequests(filter, root.value), loadRanking, { deep: true })
onMounted(async () => {
  await loadTree()
  await loadRanking()
})
</script>

<template>
  <section class="ranking-page">
    <header class="ranking-page__head">
      <div class="page-container inner--head">
        <RankingTabs current="ranking" />
        <h1 class="ranking-page__title">{{ title }}</h1>
        <button type="button" class="ranking-page__guide" aria-haspopup="dialog" @click="guideOpen = true">
          랭킹은 어떻게 정해지나요?
        </button>
      </div>
    </header>

    <div class="filters">
      <div class="page-container inner--filters">
        <ErrorState v-if="treeError" :message="treeError" @retry="loadTree" />
        <LoadingState v-else-if="!root">
          <SkeletonBlock height="var(--size-filter-tab-height)" />
          <SkeletonBlock height="var(--size-filter-tab-height)" />
        </LoadingState>
        <template v-else>
          <SlidingTabs :active="filter.sidoId" class="filter-row filter-row--region" aria-label="지역">
            <span class="filter-row__label">지역</span>
            <button
              type="button"
              class="tab"
              :class="{ 'tab--on': filter.sidoId === root.regionId }"
              :aria-pressed="filter.sidoId === root.regionId"
              @click="pickSido(root.regionId)"
            >
              {{ shortRegionName(root.name) }}
            </button>
            <button
              v-for="sido in sidos"
              :key="sido.regionId"
              type="button"
              class="tab"
              :class="{ 'tab--on': filter.sidoId === sido.regionId }"
              :aria-pressed="filter.sidoId === sido.regionId"
              @click="pickSido(sido.regionId)"
            >
              {{ shortRegionName(sido.name) }}
            </button>
          </SlidingTabs>
          <div
            v-if="areaGroups.length"
            class="filter-row filter-row--chips filter-row--area"
            role="group"
            aria-label="동네"
          >
            <span class="filter-row__label">동네</span>
            <button
              type="button"
              class="chip"
              :class="{ 'chip--on': filter.area === null }"
              :aria-pressed="filter.area === null"
              @click="filter.area = null"
            >
              전체
            </button>
            <button
              v-for="group in areaGroups"
              :key="group.label"
              type="button"
              class="chip"
              :class="{ 'chip--on': filter.area === group.label }"
              :aria-pressed="filter.area === group.label"
              @click="filter.area = group.label"
            >
              {{ group.label }}
            </button>
          </div>
          <SlidingTabs :active="filter.categoryId" class="filter-row filter-row--category" aria-label="음식 종류">
            <span class="filter-row__label">음식 종류</span>
            <button
              type="button"
              class="tab"
              :class="{ 'tab--on': filter.categoryId === ALL_CATEGORY_ID }"
              :aria-pressed="filter.categoryId === ALL_CATEGORY_ID"
              @click="pickCategory(ALL_CATEGORY_ID)"
            >
              전체
            </button>
            <button
              v-for="category in categories"
              :key="category.categoryId"
              type="button"
              class="tab"
              :class="{ 'tab--on': filter.categoryId === category.categoryId }"
              :aria-pressed="filter.categoryId === category.categoryId"
              @click="pickCategory(category.categoryId)"
            >
              {{ category.name }}
            </button>
          </SlidingTabs>
        </template>
      </div>
    </div>

    <main class="page-container inner--list">
      <div class="limit-chips" role="group" aria-label="순위 범위">
        <button
          v-for="n in [10, 100] as const"
          :key="n"
          type="button"
          class="chip chip--limit"
          :class="{ 'chip--on': filter.limit === n }"
          :aria-pressed="filter.limit === n"
          @click="filter.limit = n"
        >
          Top {{ n }}
        </button>
      </div>

      <LoadingState v-if="rankingLoading" class="ranking-page__state">
        <SkeletonBlock v-for="n in 6" :key="n" variant="rect" height="var(--size-store-photo-height)" />
      </LoadingState>
      <ErrorState v-else-if="rankingError" class="ranking-page__state" :message="rankingError" @retry="loadRanking" />
      <EmptyState v-else-if="!items.length" message="조건에 맞는 랭킹이 아직 없어요" />
      <template v-else>
        <ol class="ranking-page__rows motion-fade">
          <RankingRow
            v-for="item in shown"
            :key="item.store.storeId"
            :item="item"
            :nationwide="nationwide"
            :wished="wishes.has(item.store.storeId)"
            :wish-error="wishFailed?.storeId === item.store.storeId ? wishFailed.message : undefined"
            @wish="toggleWish(item.store.storeId)"
          />
        </ol>
        <button v-if="hasMore(items, expanded)" type="button" class="ranking-page__more" @click="expanded = true">
          7위부터 더 보기
        </button>
        <PhotoCredit v-if="hasTourPhoto(shown.map((item) => item.store))" class="ranking-page__credit" some />
      </template>
    </main>

    <RouterLink :to="{ name: 'explore', query: mapQuery }" class="ranking-page__map">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M9 4l-6 2v14l6-2 6 2 6-2V4l-6 2z" />
        <path d="M9 4v14M15 6v14" />
      </svg>
      지도로 보기
    </RouterLink>

    <GuideDialog
      :open="guideOpen"
      title="랭킹은 어떻게 정해지나요?"
      :sections="RANKING_GUIDE"
      @close="guideOpen = false"
    />
  </section>
</template>

<style scoped>
/* 값은 와이어프레임 `랭킹 · 웹`/`랭킹 · 모바일 웹` 보드 기준 (docs/design/tokens.md "랭킹 화면 크기") */
.ranking-page {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  letter-spacing: var(--letter-spacing-tight);
  word-break: keep-all;
}

/* 상단: 탭 + 제목 */
.inner--head {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding-top: var(--space-10);
  padding-bottom: calc(var(--space-8) + var(--space-3));
}

.ranking-page__title {
  margin: 0;
  font-size: var(--font-size-page-title);
  font-weight: var(--font-weight-bold);
  line-height: var(--line-height-page-title);
}

.ranking-page__guide {
  align-self: flex-start;
  padding: 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-body);
  color: var(--color-text-weak);
  text-decoration: underline;
  cursor: pointer;
}

/* 필터 띠 */
.filters {
  background: var(--color-surface);
}

.inner--filters {
  display: flex;
  flex-direction: column;
  border-bottom: 1px solid var(--color-border-sub);
}

.filter-row {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  overflow-x: auto;
  white-space: nowrap;
}

.filter-row--region {
  border-bottom: 1px solid var(--color-border-sub);
}

.filter-row--chips {
  flex-wrap: wrap;
  gap: var(--space-2);
  padding: var(--space-4) 0;
}

.filter-row--area {
  border-bottom: 1px solid var(--color-border-sub);
}

.filter-row__label {
  flex: none;
  width: var(--size-filter-label);
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

/* 웹: 동네 칩이 여러 줄이면 다음 줄도 첫 칩과 같은 위치에서 시작한다. 이름은 왼쪽 여백 자리에 놓는다 */
@media (min-width: 768px) {
  .filter-row--area {
    --area-indent: calc(var(--size-filter-label) + var(--space-2));

    padding-left: var(--area-indent);
  }

  .filter-row--area .filter-row__label {
    margin-left: calc(-1 * var(--area-indent));
  }
}

.tab {
  flex: none;
  height: var(--size-filter-tab-height);
  padding: 0 var(--space-4);
  border: 0;
  background: transparent;
  font-size: var(--font-size-filter-tab);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-sub);
  white-space: nowrap;
  cursor: pointer;
}

.tab--on {
  font-weight: var(--font-weight-bold);
  color: var(--color-brand);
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
  color: var(--color-text);
  white-space: nowrap;
  cursor: pointer;
}

/* 동네 칩은 누르기 쉽게 한 단계 크다 */
.filter-row--area .chip {
  height: var(--size-area-chip-height);
}

.chip--on {
  border-color: var(--color-text);
  background: var(--color-text);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-inverse);
}

/* 목록 */
.inner--list {
  flex: 1;
  padding-top: var(--space-8);
  padding-bottom: var(--space-9);
}

.limit-chips {
  display: flex;
  gap: var(--space-2);
  padding-bottom: var(--space-3);
}

.ranking-page__state {
  padding-top: var(--space-3);
}

.ranking-page__rows {
  margin: 0;
  padding: 0;
  list-style: none;
}

.ranking-page__more {
  display: block;
  height: var(--space-9);
  margin: var(--space-5) auto 0;
  padding: 0 var(--space-7);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  cursor: pointer;
}

/* 화면 아래에 떠 있는 버튼. 내용이 짧으면 목록 바로 아래에 놓인다 */
.ranking-page__map {
  position: sticky;
  bottom: var(--space-7);
  align-self: center;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  height: var(--control-height-field);
  margin-bottom: var(--space-7);
  padding: 0 var(--space-7);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  box-shadow: var(--shadow-fab);
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  text-decoration: none;
}

.ranking-page__map svg {
  fill: none;
  stroke: currentcolor;
  stroke-width: 1.8;
  stroke-linejoin: round;
}

/* 모바일: 회색 바탕, 좁은 여백. 필터 줄 순서(동네 칩이 위, 지역·음식 종류 탭이 아래)는 보드 그대로 */
@media (max-width: 767px) {
  .ranking-page {
    background: var(--color-surface-sub);
    /* 하단 바 뒤까지 회색이 이어지게 한다 (AppLayout이 하단 바만큼 아래 여백을 둔다) */
    min-height: calc(100dvh - var(--header-height-mobile));
    margin-bottom: calc(-1 * var(--tabbar-height));
    padding-bottom: var(--tabbar-height);
  }

  .inner--head {
    gap: var(--space-3);
    padding-top: var(--space-6);
    padding-bottom: var(--space-6);
  }

  .ranking-page__guide {
    font-size: var(--font-size-body-sm);
  }

  .filters {
    background: transparent;
  }

  .inner--filters,
  .inner--list {
    width: 100%;
    max-width: none;
  }

  .inner--filters {
    border-bottom: 0;
  }

  .filter-row {
    padding: var(--space-2) var(--space-3);
    border-bottom: 0;
  }

  .filter-row--region,
  .filter-row--area {
    border-bottom: 0;
  }

  .filter-row--region {
    order: 3;
  }

  .filter-row--category {
    order: 4;
  }

  .filter-row--area {
    order: 1;
  }

  .filter-row--chips {
    flex-wrap: nowrap;
    padding: var(--space-3) var(--space-5);
  }

  .filter-row__label {
    display: none;
  }

  /* 지역·음식 종류 탭은 알약형 버튼이고 선택하면 옅은 회색 배경이 된다 */
  .tab {
    height: var(--size-filter-pill-height);
    padding: 0 var(--space-4);
    border-radius: var(--radius-full);
    transition: background-color var(--duration-hover) var(--ease-out);
  }

  .tab--on {
    background: var(--color-surface-selected);
    color: var(--color-text);
  }

  .inner--list {
    padding: var(--space-4) 0 calc(var(--control-height-button) + var(--space-8));
  }

  .limit-chips {
    gap: var(--space-1);
    padding: 0 var(--space-5) var(--space-3);
  }

  .chip--limit {
    height: var(--space-8);
    padding: 0 var(--space-3);
    font-size: var(--font-size-small);
  }

  .ranking-page__state {
    padding: var(--space-3) var(--space-5) 0;
  }

  .ranking-page__more {
    height: var(--control-height-button);
    padding: 0 var(--space-6);
    font-size: var(--font-size-body);
  }

  /* 하단 바 위에 떠 있는다 */
  .ranking-page__map {
    position: fixed;
    bottom: calc(var(--tabbar-height) + var(--space-3));
    left: 50%;
    z-index: 1;
    margin-bottom: 0;
    transform: translateX(-50%);
    height: var(--control-height-button);
    padding: 0 var(--space-6);
    font-size: var(--font-size-body);
  }

  .ranking-page__credit {
    padding: 0 var(--space-4);
  }
}
</style>
