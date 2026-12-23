import { describe, expect, it } from 'vitest'

import {
  contains,
  currentYear,
  fitView,
  overlaps,
  parseReviewFilter,
  popupPlacement,
  type ReviewFilter,
  toReviewQuery,
} from './reviewMap'

const EMPTY: ReviewFilter = { year: null, categoryId: null, sort: 'createdAt,desc', rating: null }
const BOUNDS = { swLat: 37, swLng: 126, neLat: 38, neLng: 128 }

describe('parseReviewFilter', () => {
  it('MY 평점 막대가 넘긴 별점 구간을 읽는다', () => {
    expect(parseReviewFilter({ ratingMin: '3.5', ratingMax: '3.9' }, 2026).rating).toEqual({ min: 3.5, max: 3.9 })
  })

  it('잘못된 값은 버린다', () => {
    const query = { year: '2027', categoryId: 'x', sort: 'rating', ratingMin: '4.0', ratingMax: '3.0' }
    expect(parseReviewFilter(query, 2026)).toEqual(EMPTY)
    expect(parseReviewFilter({ year: ['2026', '2025'], ratingMin: '3.55', ratingMax: '5' }, 2026)).toEqual(EMPTY)
  })

  it('주소로 바꿨다가 다시 읽어도 같다', () => {
    const filter: ReviewFilter = { year: 2025, categoryId: 3, sort: 'rating,desc', rating: { min: 4, max: 4.4 } }
    expect(toReviewQuery(filter)).toEqual({
      year: '2025',
      categoryId: '3',
      sort: 'rating,desc',
      ratingMin: '4.0',
      ratingMax: '4.4',
    })
    expect(parseReviewFilter(toReviewQuery(filter) as Record<string, string>, 2026)).toEqual(filter)
    expect(toReviewQuery(EMPTY)).toEqual({})
  })
})

it('올해는 한국 시간으로 정한다', () => {
  expect(currentYear(new Date('2026-12-31T14:59:59Z'))).toBe(2026)
  expect(currentYear(new Date('2026-12-31T15:00:00Z'))).toBe(2027)
})

describe('fitView', () => {
  const size = { width: 1000, height: 600 }

  it('점이 하나면 가장 확대한 단계를 쓴다', () => {
    expect(fitView([{ lat: 37.5, lng: 127 }], size, 4)).toEqual({ center: { lat: 37.5, lng: 127 }, level: 4 })
  })

  it('점들이 모두 들어올 때까지 축소한다', () => {
    // 위도 0.1도 = 11.1km. 600px에 담으려면 1px이 18.5m 이상이어야 한다 (8단계 = 32m)
    const view = fitView(
      [
        { lat: 37.5, lng: 127 },
        { lat: 37.6, lng: 127 },
      ],
      size,
      4,
    )
    expect(view.level).toBe(8)
    expect(view.center.lat).toBeCloseTo(37.55)
  })
})

it('범위가 겹치는지, 점이 안에 있는지 본다', () => {
  expect(contains(BOUNDS, { lat: 37.5, lng: 127 })).toBe(true)
  expect(contains(BOUNDS, { lat: 36.9, lng: 127 })).toBe(false)
  expect(overlaps(BOUNDS, { swLat: 37.9, swLng: 127.9, neLat: 39, neLng: 129 })).toBe(true)
  expect(overlaps(BOUNDS, { swLat: 37, swLng: 128.1, neLat: 38, neLng: 129 })).toBe(false)
})

it('말풍선은 지도 안쪽으로 펼친다', () => {
  expect(popupPlacement({ lat: 37.9, lng: 126.1 }, BOUNDS)).toEqual({ vertical: 'below', horizontal: 'start' })
  expect(popupPlacement({ lat: 37.1, lng: 127.9 }, BOUNDS)).toEqual({ vertical: 'above', horizontal: 'end' })
  expect(popupPlacement({ lat: 37.1, lng: 127 }, BOUNDS)).toEqual({ vertical: 'above', horizontal: 'center' })
})
