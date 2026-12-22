import { describe, expect, it } from 'vitest'

import type { CategoryNode, RegionNode } from '@/domains/common'
import type { RankingResponse } from '@/domains/ranking'

import {
  areaGroupsOf,
  buildTitle,
  hasMore,
  PREVIEW_COUNT,
  mergeRankings,
  rankingRequests,
  visibleItems,
  type RankingFilter,
} from './rankingFilter'

const root: RegionNode = {
  regionId: 1,
  name: '전국',
  level: 'COUNTRY',
  children: [
    {
      regionId: 2,
      name: '서울특별시',
      level: 'SIDO',
      children: [
        { regionId: 10, name: '마포구', level: 'SIGUNGU', children: [] },
        { regionId: 11, name: '강남구', level: 'SIGUNGU', children: [] },
      ],
    },
    { regionId: 30, name: '부산광역시', level: 'SIDO', children: [] },
    { regionId: 40, name: '대구광역시', level: 'SIDO', children: [] },
    { regionId: 50, name: '대전광역시', level: 'SIDO', children: [] },
    { regionId: 60, name: '경기도', level: 'SIDO', children: [] },
  ],
}
const categories: CategoryNode[] = [{ categoryId: 3, name: '일식', children: [{ categoryId: 21, name: '라멘' }] }]
const base: RankingFilter = { sidoId: 1, area: null, categoryId: 0, limit: 100 }

const hongdae = '홍대/망원/신촌'

describe('rankingRequests', () => {
  it('기본은 전국·전체 하나다', () => {
    expect(rankingRequests(base, root)).toEqual([{ regionId: 1, categoryId: 0, limit: 100 }])
  })

  it('동네 묶음을 고르면 속한 구마다 요청한다', () => {
    const filter = { ...base, sidoId: 2, area: '강남/서초', categoryId: 3 }
    expect(rankingRequests(filter, root)).toEqual([{ regionId: 11, categoryId: 3, limit: 100 }])
    expect(rankingRequests({ ...filter, area: hongdae }, root)[0]?.regionId).toBe(10)
  })
})

describe('areaGroupsOf', () => {
  it('묶음이 있는 시도에서만 돌려준다', () => {
    expect(areaGroupsOf(root, 2).length).toBeGreaterThan(0)
    expect(areaGroupsOf(root, 60)).toEqual([])
    expect(areaGroupsOf(root, 1)).toEqual([])
  })

  it('한 구는 한 묶음에만 있다', () => {
    for (const id of [2, 30, 40, 50]) {
      const names = areaGroupsOf(root, id).flatMap((group) => group.guNames)
      expect(new Set(names).size).toBe(names.length)
    }
  })
})

describe('mergeRankings', () => {
  const response = (...stores: [number, number, number][]) =>
    ({
      items: stores.map(([storeId, weightedScore, reviewCount]) => ({
        rank: 1,
        rankChange: 2,
        isNew: true,
        store: { storeId, weightedScore, reviewCount },
      })),
    }) as unknown as RankingResponse

  it('평점·리뷰 수·가게 ID 순으로 합치고 순위를 다시 매긴다', () => {
    const merged = mergeRankings([response([1, 4.1, 10], [2, 4.0, 10]), response([3, 4.5, 10], [4, 4.1, 20])], 3)
    expect(merged.items.map((item) => [item.rank, item.store.storeId])).toEqual([
      [1, 3],
      [2, 4],
      [3, 1],
    ])
    expect(merged.items[0]).toMatchObject({ rankChange: null, isNew: false })
  })

  it('응답이 하나면 그대로 둔다', () => {
    const one = response([1, 4.1, 10])
    expect(mergeRankings([one], 10)).toBe(one)
  })
})

describe('buildTitle', () => {
  it('전국·전체', () => {
    expect(buildTitle(base, root, categories)).toBe('전국 맛집 Top 100')
  })
  it('전국에서 분야를 고르면 지역을 뺀다', () => {
    expect(buildTitle({ ...base, categoryId: 3 }, root, categories)).toBe('일식 Top 100')
  })
  it('서울 동네 + 분야', () => {
    expect(buildTitle({ ...base, sidoId: 2, area: hongdae, categoryId: 3, limit: 10 }, root, categories)).toBe(
      '서울 홍대/망원/신촌 일식 Top 10',
    )
  })
})

describe('더 보기', () => {
  const items = Array.from({ length: 10 }, (_, i) => i)
  it('처음에는 6개만 보인다', () => {
    expect(visibleItems(items, false)).toHaveLength(PREVIEW_COUNT)
    expect(hasMore(items, false)).toBe(true)
  })
  it('펼치면 전부 보이고 버튼은 사라진다', () => {
    expect(visibleItems(items, true)).toHaveLength(10)
    expect(hasMore(items, true)).toBe(false)
  })
  it('6개 이하면 버튼이 없다', () => {
    expect(hasMore([1, 2, 3], false)).toBe(false)
  })
})
