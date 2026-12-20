import { describe, expect, it } from 'vitest'

import type { CategoryNode, RegionNode } from '@/domains/common'

import {
  buildTitle,
  hasGuChips,
  hasMore,
  PREVIEW_COUNT,
  requestParams,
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
      children: [{ regionId: 10, name: '마포구', level: 'SIGUNGU', children: [] }],
    },
    { regionId: 30, name: '부산광역시', level: 'SIDO', children: [] },
  ],
}
const categories: CategoryNode[] = [{ categoryId: 3, name: '일식', children: [{ categoryId: 21, name: '라멘' }] }]
const base: RankingFilter = { sidoId: 1, guId: null, categoryId: 0, specialtyId: null, limit: 100 }

describe('requestParams', () => {
  it('구와 특화 카테고리가 있으면 그것을 우선한다', () => {
    expect(requestParams({ ...base, sidoId: 2, guId: 10, categoryId: 3, specialtyId: 21 })).toEqual({
      regionId: 10,
      categoryId: 21,
      limit: 100,
    })
  })

  it('기본은 전국·전체다', () => {
    expect(requestParams(base)).toEqual({ regionId: 1, categoryId: 0, limit: 100 })
  })
})

describe('hasGuChips', () => {
  it('서울에서만 true', () => {
    expect(hasGuChips(root, 2)).toBe(true)
    expect(hasGuChips(root, 30)).toBe(false)
    expect(hasGuChips(root, 1)).toBe(false)
  })
})

describe('buildTitle', () => {
  it('전국·전체', () => {
    expect(buildTitle(base, root, categories)).toBe('전국 맛집 Top 100')
  })
  it('전국에서 분야를 고르면 지역을 뺀다', () => {
    expect(buildTitle({ ...base, categoryId: 3 }, root, categories)).toBe('일식 Top 100')
  })
  it('서울 구 + 특화', () => {
    expect(
      buildTitle({ ...base, sidoId: 2, guId: 10, categoryId: 3, specialtyId: 21, limit: 10 }, root, categories),
    ).toBe('서울 마포구 라멘 Top 10')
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
