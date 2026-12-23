import { describe, expect, it } from 'vitest'

import type { CategoryNode, RegionNode } from '@/domains/common'

import { nextRadius, parseFilter, toListRequest, toQuery } from './exploreFilter'
import { filterGroups, selectedLabel } from './filterOptions'

const root: RegionNode = {
  regionId: 1,
  name: '전국',
  level: 'COUNTRY',
  children: [
    { regionId: 3, name: '부산광역시', level: 'SIDO', children: [] },
    {
      regionId: 2,
      name: '서울특별시',
      level: 'SIDO',
      children: [{ regionId: 20, name: '마포구', level: 'SIGUNGU', children: [] }],
    },
  ],
}
const categories: CategoryNode[] = [
  { categoryId: 2, name: '중식', children: [] },
  { categoryId: 3, name: '일식', children: [{ categoryId: 12, name: '라멘' }] },
]

describe('parseFilter / toQuery', () => {
  it('주소의 필터를 읽고 같은 주소로 되돌린다', () => {
    const query = { keyword: '라멘', regionId: '20', ratingMin: '4.5', sort: 'reviewCount,desc', award: 'MICHELIN' }
    const filter = parseFilter(query)
    expect(filter).toMatchObject({ keyword: '라멘', regionId: 20, ratingMin: 4.5, award: 'MICHELIN', near: null })
    expect(toQuery(filter)).toEqual({ ...query, regionId: 20, ratingMin: 4.5 })
  })

  it('형식이 틀린 값은 버리고 기본값은 주소에 넣지 않는다', () => {
    const filter = parseFilter({
      regionId: 'abc',
      ratingMin: '5.5',
      ratingMax: '4.25',
      minReviews: '-1',
      sort: 'name,desc',
      award: 'X',
      near: '700',
    })
    expect(toQuery(filter)).toEqual({})
    expect(toListRequest(filter).sort).toBe('weightedScore,desc')
  })

  it('검색어는 앞뒤 공백을 지우고 100자까지만 쓴다', () => {
    expect(parseFilter({ keyword: `  ${'가'.repeat(120)}` }).keyword).toHaveLength(100)
  })

  it('내 주변은 반경과 기본 카테고리만 남긴다', () => {
    const filter = parseFilter({ near: '500', categoryId: '3', keyword: '라멘', ratingMin: '4.0' })
    expect(toQuery(filter)).toEqual({ near: 500, categoryId: 3 })
  })

  it('다음 반경은 3km에서 끝난다', () => {
    expect(nextRadius(500)).toBe(1000)
    expect(nextRadius(3000)).toBeNull()
  })
})

describe('selectedLabel', () => {
  const label = (kind: Parameters<typeof selectedLabel>[0], query: Record<string, string>) =>
    selectedLabel(kind, parseFilter(query), root, categories)

  it('고른 값의 이름을 보여 준다', () => {
    expect(label('region', { regionId: '20' })).toBe('서울 마포구')
    expect(label('category', { categoryId: '3', specialtyId: '12' })).toBe('일식 · 라멘')
    expect(label('category', { specialtyId: '12' })).toBe('라멘')
    expect(label('rating', { ratingMin: '4.0' })).toBe('4.0 이상')
    expect(label('rating', { ratingMin: '3.0', ratingMax: '4.0' })).toBe('3.0~4.0')
  })

  it('고르지 않았으면 null이다', () => {
    expect(label('region', {})).toBeNull()
    expect(label('category', {})).toBeNull()
    expect(label('reviews', {})).toBeNull()
  })
})

describe('filterGroups', () => {
  it('시도는 큰 도시순이고, 시도를 고르면 구·군이 나온다', () => {
    const [sido, sigungu] = filterGroups('region', parseFilter({ regionId: '20' }), root, categories)
    expect(sido?.options.map((option) => option.label)).toEqual(['전국', '서울', '부산'])
    expect(sido?.options.find((option) => option.on)?.label).toBe('서울')
    expect(sigungu?.options.find((option) => option.on)?.label).toBe('마포구')
  })

  it('내 주변에서는 특화 카테고리를 고를 수 없다', () => {
    const groups = (query: Record<string, string>) => filterGroups('category', parseFilter(query), root, categories)
    expect(groups({ categoryId: '3' })).toHaveLength(2)
    expect(groups({ categoryId: '3', near: '500' })).toHaveLength(1)
  })
})
