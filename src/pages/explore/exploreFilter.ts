// S03 필터 ↔ 주소(URL) ↔ API 요청 변환 (FUNC-STORE-004, FUNC-STORE-007)
import type { LocationQuery, LocationQueryRaw } from 'vue-router'

import type { NearbyRadius, StoreListRequest } from '@/domains/store'
import { KEYWORD_MAX } from '@/shared/components/layout/headerSearch'

export type StoreSort = NonNullable<StoreListRequest['sort']>
export type Award = NonNullable<StoreListRequest['award']>

export interface ExploreFilter {
  keyword: string
  regionId: number | null
  categoryId: number | null
  specialtyId: number | null
  ratingMin: number | null
  ratingMax: number | null
  minReviews: number | null
  award: Award | null
  sort: StoreSort
  /** 내 주변 반경(m). 있으면 내 주변 목록이고, 음식 종류(기본 카테고리) 말고는 거를 수 없다 */
  near: NearbyRadius | null
}

export const DEFAULT_SORT: StoreSort = 'weightedScore,desc'
export const RADIUS_OPTIONS: NearbyRadius[] = [500, 1000, 3000]
const AWARDS: Award[] = ['MICHELIN', 'BLUE_RIBBON']
const SORTS = ['weightedScore', 'reviewCount', 'createdAt'].flatMap((field) => [`${field},desc`, `${field},asc`])

function textOf(query: LocationQuery, key: string): string {
  const value = query[key]
  return ((Array.isArray(value) ? value[0] : value) ?? '').trim()
}

// 주소를 손으로 고쳐 형식이 틀린 값은 없는 것으로 본다. 없는 지역 같은 값은 서버가 INVALID_INPUT으로 알려 준다.
function numberOf(query: LocationQuery, key: string, pattern: RegExp): number | null {
  const text = textOf(query, key)
  return pattern.test(text) ? Number(text) : null
}

const ID = /^[1-9]\d{0,9}$/
const RATING = /^([1-4](\.\d)?|5(\.0)?)$/

export function parseFilter(query: LocationQuery): ExploreFilter {
  const award = textOf(query, 'award')
  const sort = textOf(query, 'sort')
  const near = numberOf(query, 'near', ID)
  return {
    keyword: textOf(query, 'keyword').slice(0, KEYWORD_MAX),
    regionId: numberOf(query, 'regionId', ID),
    categoryId: numberOf(query, 'categoryId', ID),
    specialtyId: numberOf(query, 'specialtyId', ID),
    ratingMin: numberOf(query, 'ratingMin', RATING),
    ratingMax: numberOf(query, 'ratingMax', RATING),
    minReviews: numberOf(query, 'minReviews', ID),
    award: AWARDS.find((value) => value === award) ?? null,
    sort: SORTS.includes(sort) ? (sort as StoreSort) : DEFAULT_SORT,
    near: RADIUS_OPTIONS.find((value) => value === near) ?? null,
  }
}

/** 기본값은 주소에 넣지 않는다 */
export function toQuery(filter: ExploreFilter): LocationQueryRaw {
  if (filter.near) {
    return { near: filter.near, ...(filter.categoryId && { categoryId: filter.categoryId }) }
  }
  const { sort, near: _, ...rest } = filter
  const set = Object.entries(rest).filter(([, value]) => value !== null && value !== '')
  return { ...Object.fromEntries(set), ...(sort !== DEFAULT_SORT && { sort }) }
}

export function toListRequest(filter: ExploreFilter): StoreListRequest {
  return {
    keyword: filter.keyword || undefined,
    regionId: filter.regionId ?? undefined,
    categoryId: filter.categoryId ?? undefined,
    specialtyId: filter.specialtyId ?? undefined,
    ratingMin: filter.ratingMin ?? undefined,
    ratingMax: filter.ratingMax ?? undefined,
    minReviews: filter.minReviews ?? undefined,
    award: filter.award ?? undefined,
    sort: filter.sort,
  }
}

/** 결과가 없을 때 권할 다음 반경. 가장 넓으면 null */
export function nextRadius(radius: NearbyRadius): NearbyRadius | null {
  return RADIUS_OPTIONS[RADIUS_OPTIONS.indexOf(radius) + 1] ?? null
}

export function radiusLabel(radius: NearbyRadius): string {
  return radius < 1000 ? `${radius}m` : `${radius / 1000}km`
}
