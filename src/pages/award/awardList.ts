// FUNC-AWARD-002 BITE 100 화면의 흐름: 연도 → 지역·분야 카드 → 선정 가게 명단("더 보기"는 다음 페이지를 이어 붙인다).
import { ref, shallowRef } from 'vue'

import type { AwardGroup, AwardSelectionItem } from '@/domains/award'
import type { CategoryNode, RegionNode } from '@/domains/common'
import { ApiError } from '@/shared/api'
import type { PageResponse } from '@/shared/types'
import { shortRegionName, sortByCitySize } from '@/shared/utils/regionName'

export const AWARD_PAGE_SIZE = 20
const OVERALL_CATEGORY_ID = 0

export interface AwardCard {
  regionId: number
  categoryId: number
  label: string
  badgeLabel: string
  /** 지역 카드(종합)는 뱃지가 어두운 색이다 */
  dark: boolean
  count: number
}

export interface AwardFetchers {
  fetchYears: () => Promise<number[]>
  fetchRegions: () => Promise<RegionNode[]>
  fetchCategories: () => Promise<CategoryNode[]>
  fetchGroups: (params: { year: number }) => Promise<AwardGroup[]>
  fetchSelections: (params: {
    year: number
    regionId: number
    categoryId: number
    page: number
    size: number
  }) => Promise<PageResponse<AwardSelectionItem>>
}

// 특화 카테고리 ID. 한 특화가 여러 기본 카테고리에 나올 수 있어 중복을 없앤다 (API-COMMON-001).
export function specialtyIdsOf(categories: CategoryNode[]): Set<number> {
  return new Set(categories.flatMap((category) => category.children.map((child) => child.categoryId)))
}

// 화면의 두 줄. 음식 분야 = 전국 × 특화 카테고리, 지역 = 시도 × 전체. 그 밖의 조합은 보여 주지 않는다.
export function splitGroups(
  groups: AwardGroup[],
  country: RegionNode,
  specialtyIds: ReadonlySet<number>,
): { foods: AwardCard[]; areas: AwardCard[] } {
  const sidoIds = new Set(country.children.map((sido) => sido.regionId))
  const foods = groups
    .filter((g) => g.region.regionId === country.regionId && specialtyIds.has(g.category.categoryId))
    .map((g) => ({
      regionId: g.region.regionId,
      categoryId: g.category.categoryId,
      label: g.category.name,
      badgeLabel: g.category.name,
      dark: false,
      count: g.count,
    }))
  const sidoGroups = groups.filter(
    (g) => sidoIds.has(g.region.regionId) && g.category.categoryId === OVERALL_CATEGORY_ID,
  )
  const areas = sortByCitySize(sidoGroups, (g) => g.region.name).map((g) => ({
    regionId: g.region.regionId,
    categoryId: g.category.categoryId,
    label: `${shortRegionName(g.region.name)} 지역`,
    badgeLabel: shortRegionName(g.region.name),
    dark: true,
    count: g.count,
  }))
  return { foods, areas }
}

// 그사이 명단이 바뀌면 다음 페이지에 앞에서 본 가게가 다시 올 수 있다.
export function appendSelections(current: AwardSelectionItem[], next: AwardSelectionItem[]): AwardSelectionItem[] {
  const seen = new Set(current.map((item) => item.store.storeId))
  return [...current, ...next.filter((item) => !seen.has(item.store.storeId))]
}

function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : '알 수 없는 오류가 발생했습니다.'
}

export function useAwardBoard(fetchers: AwardFetchers) {
  const years = ref<number[]>([])
  const year = ref<number | null>(null)
  const foods = ref<AwardCard[]>([])
  const areas = ref<AwardCard[]>([])
  const selected = shallowRef<AwardCard | null>(null)
  const loading = ref(true)
  const error = ref('')
  const items = ref<AwardSelectionItem[]>([])
  const listLoading = ref(false)
  const listError = ref('')
  const hasNext = ref(false)
  const loadingMore = ref(false)
  const moreError = ref('')
  let country: RegionNode | null = null
  let specialtyIds = new Set<number>()
  let page = 0
  // 연도나 카드를 빠르게 바꾸면 응답이 뒤바뀔 수 있어 마지막 요청만 반영한다.
  let boardSeq = 0
  let listSeq = 0

  function clearList() {
    listSeq += 1
    items.value = []
    listLoading.value = false
    listError.value = ''
    hasNext.value = false
    loadingMore.value = false
    moreError.value = ''
  }

  function query(card: AwardCard, selectedYear: number, nextPage: number) {
    return {
      year: selectedYear,
      regionId: card.regionId,
      categoryId: card.categoryId,
      page: nextPage,
      size: AWARD_PAGE_SIZE,
    }
  }

  async function loadList() {
    clearList()
    const card = selected.value
    if (!card || year.value === null) return
    const current = listSeq
    listLoading.value = true
    try {
      const data = await fetchers.fetchSelections(query(card, year.value, 0))
      if (current !== listSeq) return
      page = 0
      items.value = data.items
      hasNext.value = data.hasNext
    } catch (cause) {
      if (current === listSeq) listError.value = messageOf(cause)
    } finally {
      if (current === listSeq) listLoading.value = false
    }
  }

  async function loadMore() {
    const card = selected.value
    if (!card || year.value === null || listLoading.value || loadingMore.value || !hasNext.value) return
    const current = listSeq
    loadingMore.value = true
    moreError.value = ''
    try {
      const data = await fetchers.fetchSelections(query(card, year.value, page + 1))
      if (current !== listSeq) return
      page += 1
      items.value = appendSelections(items.value, data.items)
      hasNext.value = data.hasNext
    } catch (cause) {
      if (current === listSeq) moreError.value = messageOf(cause)
    } finally {
      if (current === listSeq) loadingMore.value = false
    }
  }

  // 연도 하나의 카드와 첫 카드의 명단을 불러온다. year가 없으면 연도 목록부터 받는다.
  async function loadBoard() {
    const current = ++boardSeq
    loading.value = true
    error.value = ''
    foods.value = []
    areas.value = []
    selected.value = null
    clearList()
    try {
      if (year.value === null) {
        const [fetchedYears, regions, categories] = await Promise.all([
          fetchers.fetchYears(),
          fetchers.fetchRegions(),
          fetchers.fetchCategories(),
        ])
        if (current !== boardSeq) return
        country = regions[0] ?? null
        if (!country) {
          error.value = '지역 정보를 불러오지 못했습니다.'
          return
        }
        specialtyIds = specialtyIdsOf(categories)
        years.value = fetchedYears
        year.value = fetchedYears[0] ?? null
      }
      if (year.value === null || !country) return
      const groups = await fetchers.fetchGroups({ year: year.value })
      if (current !== boardSeq) return
      const rows = splitGroups(groups, country, specialtyIds)
      foods.value = rows.foods
      areas.value = rows.areas
      // 화면이 카드를 ===로 비교하므로 목록에 담긴 카드를 그대로 고른다
      selected.value = foods.value[0] ?? areas.value[0] ?? null
      void loadList()
    } catch (cause) {
      if (current === boardSeq) error.value = messageOf(cause)
    } finally {
      if (current === boardSeq) loading.value = false
    }
  }

  async function pickYear(next: number) {
    if (next === year.value) return
    year.value = next
    await loadBoard()
  }

  async function pickCard(card: AwardCard) {
    if (card === selected.value) return
    selected.value = card
    await loadList()
  }

  return {
    years,
    year,
    foods,
    areas,
    selected,
    loading,
    error,
    items,
    listLoading,
    listError,
    hasNext,
    loadingMore,
    moreError,
    loadBoard,
    loadList,
    loadMore,
    pickYear,
    pickCard,
  }
}
