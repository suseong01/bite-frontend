import { describe, expect, it, vi } from 'vitest'

import type { AwardGroup, AwardSelectionItem } from '@/domains/award'
import type { CategoryNode, RegionNode } from '@/domains/common'
import { ApiError } from '@/shared/api'
import type { PageResponse } from '@/shared/types'

import { appendSelections, specialtyIdsOf, splitGroups, useAwardBoard, type AwardFetchers } from './awardList'

const country: RegionNode = {
  regionId: 1,
  name: '전국',
  level: 'COUNTRY',
  children: [{ regionId: 2, name: '서울특별시', level: 'SIDO', children: [] }],
}

const ramen = { categoryId: 41, name: '라멘' }
const categories: CategoryNode[] = [
  { categoryId: 1, name: '한식', children: [ramen] },
  { categoryId: 3, name: '일식', children: [ramen] },
]

function group(regionId: number, regionName: string, categoryId: number, categoryName: string): AwardGroup {
  return { region: { regionId, name: regionName }, category: { categoryId, name: categoryName }, count: 100 }
}

const groups = [
  group(1, '전국', 0, '전체'),
  group(1, '전국', 3, '일식'),
  group(1, '전국', 41, '라멘'),
  group(2, '서울특별시', 0, '전체'),
  group(2, '서울특별시', 41, '라멘'),
  group(30, '마포구', 0, '전체'),
]

function selection(storeId: number): AwardSelectionItem {
  return { consecutiveYears: 1, selectedAt: '', store: { storeId } as AwardSelectionItem['store'] }
}

function pageOf(ids: number[], hasNext = false): PageResponse<AwardSelectionItem> {
  return { items: ids.map(selection), page: 0, size: 20, totalCount: ids.length, hasNext }
}

function fetchers(overrides: Partial<AwardFetchers> = {}): AwardFetchers {
  return {
    fetchYears: async () => [2026, 2025],
    fetchRegions: async () => [country],
    fetchCategories: async () => categories,
    fetchGroups: async () => groups,
    fetchSelections: async () => pageOf([1]),
    ...overrides,
  }
}

const ids = (items: AwardSelectionItem[]) => items.map((item) => item.store.storeId)
const settle = () => new Promise((resolve) => setTimeout(resolve))

describe('splitGroups', () => {
  it('음식 분야는 전국×특화 카테고리, 지역은 시도×전체만 남긴다', () => {
    const { foods, areas } = splitGroups(groups, country, specialtyIdsOf(categories))
    expect(foods.map((c) => c.label)).toEqual(['라멘'])
    expect(areas.map((c) => [c.label, c.badgeLabel])).toEqual([['서울 지역', '서울']])
  })
})

describe('appendSelections', () => {
  it('이미 본 가게는 다시 붙이지 않는다', () => {
    expect(ids(appendSelections([selection(1)], [selection(1), selection(2)]))).toEqual([1, 2])
  })
})

describe('useAwardBoard', () => {
  it('최신 연도의 첫 카드 명단을 불러온다', async () => {
    const fetchSelections = vi.fn(async () => pageOf([1]))
    const board = useAwardBoard(fetchers({ fetchSelections }))

    await board.loadBoard()
    await settle()

    expect(board.year.value).toBe(2026)
    expect(board.selected.value).toBe(board.foods.value[0])
    expect(fetchSelections).toHaveBeenCalledWith({ year: 2026, regionId: 1, categoryId: 41, page: 0, size: 20 })
    expect(ids(board.items.value)).toEqual([1])
  })

  it('선정 이력이 없으면 카드와 명단을 요청하지 않는다', async () => {
    const fetchGroups = vi.fn(async () => groups)
    const board = useAwardBoard(fetchers({ fetchYears: async () => [], fetchGroups }))

    await board.loadBoard()

    expect(board.year.value).toBeNull()
    expect(board.loading.value).toBe(false)
    expect(fetchGroups).not.toHaveBeenCalled()
  })

  it('더 보기는 다음 페이지를 이어 붙인다', async () => {
    const fetchSelections = vi.fn(async ({ page }: { page: number }) => (page ? pageOf([2]) : pageOf([1], true)))
    const board = useAwardBoard(fetchers({ fetchSelections }))
    await board.loadBoard()
    await settle()

    await board.loadMore()

    expect(ids(board.items.value)).toEqual([1, 2])
    expect(board.hasNext.value).toBe(false)
  })

  it('늦게 온 이전 카드의 응답은 버린다', async () => {
    let resolveFirst: (value: PageResponse<AwardSelectionItem>) => void = () => {}
    const fetchSelections = vi.fn(({ regionId }: { regionId: number }) =>
      regionId === 1
        ? new Promise<PageResponse<AwardSelectionItem>>((resolve) => (resolveFirst = resolve))
        : Promise.resolve(pageOf([2])),
    )
    const board = useAwardBoard(fetchers({ fetchSelections }))
    await board.loadBoard()

    await board.pickCard(board.areas.value[0]!)
    resolveFirst(pageOf([1]))
    await settle()

    expect(ids(board.items.value)).toEqual([2])
  })

  it('카드를 못 불러오면 message를 보여 주고, 다시 시도하면 같은 연도를 불러온다', async () => {
    const fetchGroups = vi
      .fn<AwardFetchers['fetchGroups']>()
      .mockRejectedValueOnce(new ApiError('INVALID_INPUT', '입력값이 올바르지 않습니다.', 400))
      .mockResolvedValueOnce(groups)
    const board = useAwardBoard(fetchers({ fetchGroups }))

    await board.loadBoard()
    expect(board.error.value).toBe('입력값이 올바르지 않습니다.')

    await board.loadBoard()
    expect(board.error.value).toBe('')
    expect(fetchGroups).toHaveBeenLastCalledWith({ year: 2026 })
  })
})
