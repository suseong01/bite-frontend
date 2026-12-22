// FUNC-RANKING-003 랭킹 화면의 필터 상태 → 요청 값·제목·목록 분리. 화면(RankingPage)이 쓰는 순수 로직.
import type { CategoryNode, RegionNode } from '@/domains/common'
import type { RankingResponse } from '@/domains/ranking'
import { shortRegionName } from '@/shared/utils/regionName'

import { AREA_GROUPS, type AreaGroup } from './areaGroups'

export const PREVIEW_COUNT = 6
export const ALL_CATEGORY_ID = 0
export interface RankingFilter {
  sidoId: number
  /** 고른 동네 묶음의 이름. null이면 시도 전체 */
  area: string | null
  categoryId: number
  limit: 10 | 100
}

function findSido(root: RegionNode, sidoId: number): RegionNode | undefined {
  return root.children.find((region) => region.regionId === sidoId)
}

/** 동네 묶음이 없는 지역(전국, 도 등)은 빈 배열이다 */
export function areaGroupsOf(root: RegionNode, sidoId: number): AreaGroup[] {
  return AREA_GROUPS[findSido(root, sidoId)?.name ?? ''] ?? []
}

/**
 * 화면이 보낼 랭킹 요청들. 동네 묶음을 고르면 속한 구마다 하나씩이고(mergeRankings로 합친다), 아니면 하나다.
 */
export function rankingRequests(filter: RankingFilter, root: RegionNode | null) {
  const request = (regionId: number) => ({
    regionId,
    categoryId: filter.categoryId,
    limit: filter.limit,
  })
  if (!filter.area || !root) return [request(filter.sidoId)]

  const group = areaGroupsOf(root, filter.sidoId).find((g) => g.label === filter.area)
  const gus = findSido(root, filter.sidoId)?.children.filter((gu) => group?.guNames.includes(gu.name)) ?? []
  return gus.length ? gus.map((gu) => request(gu.regionId)) : [request(filter.sidoId)]
}

/**
 * 구별 랭킹을 하나로 합친다. 정렬은 서버 랭킹과 같이 가중 평점 → 리뷰 수 → 가게 ID 내림차순이다.
 * 합친 순위에는 비교할 이전 순위가 없어 변동·NEW를 비운다.
 */
export function mergeRankings(responses: RankingResponse[], limit: number): RankingResponse {
  const [first] = responses
  if (responses.length === 1) return first!
  const items = responses
    .flatMap((response) => response.items)
    .sort(
      (a, b) =>
        (b.store.weightedScore ?? 0) - (a.store.weightedScore ?? 0) ||
        b.store.reviewCount - a.store.reviewCount ||
        b.store.storeId - a.store.storeId,
    )
    .slice(0, limit)
    .map((item, index) => ({ ...item, rank: index + 1, rankChange: null, isNew: false }))
  return { ...first!, items }
}

/** 예: "서울 홍대/망원/신촌 일식 Top 100", 전국이면서 분야를 골랐으면 "일식 Top 100" */
export function buildTitle(filter: RankingFilter, root: RegionNode, categories: CategoryNode[]): string {
  const sido = filter.sidoId === root.regionId ? root : root.children.find((r) => r.regionId === filter.sidoId)
  const category = categories.find((c) => c.categoryId === filter.categoryId)

  const sidoName = shortRegionName(sido?.name ?? root.name)
  const place = filter.area ? `${sidoName} ${filter.area}` : sidoName
  const what = category?.name ?? '맛집'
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
