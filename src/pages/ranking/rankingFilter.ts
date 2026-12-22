// FUNC-RANKING-003 랭킹 화면의 필터 상태 → 요청 값·제목·목록 분리. 화면(RankingPage)이 쓰는 순수 로직.
import type { CategoryNode, RegionNode } from '@/domains/common'
import { shortRegionName } from '@/shared/utils/regionName'

export const PREVIEW_COUNT = 6
export const ALL_CATEGORY_ID = 0
// 구 칩은 서울 시도에서만 보여 준다 (와이어프레임 기준). 넓히려면 이 판단만 바꾼다.
export const SEOUL_NAME = '서울특별시'

export interface RankingFilter {
  sidoId: number
  guId: number | null
  categoryId: number
  specialtyId: number | null
  limit: 10 | 100
}

export function findSeoul(root: RegionNode): RegionNode | undefined {
  return root.children.find((region) => region.level === 'SIDO' && region.name === SEOUL_NAME)
}

export function hasGuChips(root: RegionNode, sidoId: number): boolean {
  return findSeoul(root)?.regionId === sidoId
}

export function requestParams(filter: RankingFilter) {
  return {
    regionId: filter.guId ?? filter.sidoId,
    categoryId: filter.specialtyId ?? filter.categoryId,
    limit: filter.limit,
  }
}

/** 예: "서울특별시 마포구 일식 Top 100", 전국이면서 분야를 골랐으면 "일식 Top 100" */
export function buildTitle(filter: RankingFilter, root: RegionNode, categories: CategoryNode[]): string {
  const sido = filter.sidoId === root.regionId ? root : root.children.find((r) => r.regionId === filter.sidoId)
  const gu = filter.guId === null ? undefined : sido?.children.find((r) => r.regionId === filter.guId)
  const category = categories.find((c) => c.categoryId === filter.categoryId)
  const specialty = category?.children.find((c) => c.categoryId === filter.specialtyId)

  const sidoName = shortRegionName(sido?.name ?? root.name)
  const place = gu ? `${sidoName} ${gu.name}` : sidoName
  const what = specialty?.name ?? category?.name ?? '맛집'
  const isNation = filter.sidoId === root.regionId
  const head = isNation && what !== '맛집' ? what : `${place} ${what}`
  return `${head} Top ${filter.limit}`
}

export function visibleItems<T>(items: T[], expanded: boolean): T[] {
  return expanded ? items : items.slice(0, PREVIEW_COUNT)
}

export function hasMore(items: unknown[], expanded: boolean): boolean {
  return !expanded && items.length > PREVIEW_COUNT
}
