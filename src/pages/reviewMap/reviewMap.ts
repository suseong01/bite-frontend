// S13 내 리뷰 지도의 필터·지도 계산 (FUNC-MYP-006, 009, 010, FUNC-REVIEW-009). 화면이 쓰는 순수 로직.
import type { LocationQuery, LocationQueryRaw } from 'vue-router'

import type { MyReviewSort } from '@/domains/review'
import type { MapBounds } from '@/shared/components/KakaoMap.vue'

export interface LatLng {
  lat: number
  lng: number
}

/** 이 단계까지 확대하면 지역 묶음 대신 가게별 핀을 보여 준다 (카카오 단계는 작을수록 확대) */
export const PIN_LEVEL = 7
/** 목록에서 "지도에서 보기"를 누르면 여기까지 확대한다 */
export const FOCUS_LEVEL = 4
export const MIN_LEVEL = 1
export const MAX_LEVEL = 14
/** 전국이 한 화면에 들어오는 중심과 단계 */
export const KOREA = { center: { lat: 35.9, lng: 127.8 }, level: 13 }

const FIRST_YEAR = 2000
const METERS_PER_LAT = 111_000

export interface ReviewFilter {
  year: number | null
  categoryId: number | null
  sort: MyReviewSort
  /** MY의 별점 분포에서 넘어온 구간. 목록에만 적용된다 */
  rating: { min: number; max: number } | null
}

const DEFAULT_SORT: MyReviewSort = 'createdAt,desc'
export const SORT_OPTIONS: { value: MyReviewSort; label: string }[] = [
  { value: DEFAULT_SORT, label: '최신순' },
  { value: 'rating,desc', label: '별점순' },
]

/** 작성 연도는 한국 시간 기준이다 */
export function currentYear(now: Date): number {
  return Number(new Intl.DateTimeFormat('en', { timeZone: 'Asia/Seoul', year: 'numeric' }).format(now))
}

function numberIn(value: unknown, pattern: RegExp, min: number, max: number): number | null {
  if (typeof value !== 'string' || !pattern.test(value)) return null
  const number = Number(value)
  return number >= min && number <= max ? number : null
}

/** 주소의 잘못된 값은 없는 것으로 본다 */
export function parseReviewFilter(query: LocationQuery, thisYear: number): ReviewFilter {
  const min = numberIn(query.ratingMin, /^\d(\.\d)?$/, 1, 5)
  const max = numberIn(query.ratingMax, /^\d(\.\d)?$/, 1, 5)
  return {
    year: numberIn(query.year, /^\d{4}$/, FIRST_YEAR, thisYear),
    categoryId: numberIn(query.categoryId, /^\d+$/, 1, Number.MAX_SAFE_INTEGER),
    sort: SORT_OPTIONS.find((option) => option.value === query.sort)?.value ?? DEFAULT_SORT,
    rating: min !== null && max !== null && min <= max ? { min, max } : null,
  }
}

export function toReviewQuery(filter: ReviewFilter): LocationQueryRaw {
  return {
    ...(filter.year && { year: String(filter.year) }),
    ...(filter.categoryId && { categoryId: String(filter.categoryId) }),
    ...(filter.sort !== DEFAULT_SORT && { sort: filter.sort }),
    ...(filter.rating && { ratingMin: filter.rating.min.toFixed(1), ratingMax: filter.rating.max.toFixed(1) }),
  }
}

export function boundsOf(points: LatLng[]): MapBounds {
  const lats = points.map((point) => point.lat)
  const lngs = points.map((point) => point.lng)
  return { swLat: Math.min(...lats), swLng: Math.min(...lngs), neLat: Math.max(...lats), neLng: Math.max(...lngs) }
}

/** 점들이 모두 들어오는 중심과 확대 단계. 카카오 지도는 3단계에서 1px이 1m이고 한 단계마다 두 배가 된다 */
export function fitView(points: LatLng[], size: { width: number; height: number }, minLevel: number) {
  const box = boundsOf(points)
  const center = { lat: (box.swLat + box.neLat) / 2, lng: (box.swLng + box.neLng) / 2 }
  const height = (box.neLat - box.swLat) * METERS_PER_LAT
  const width = (box.neLng - box.swLng) * METERS_PER_LAT * Math.cos((center.lat * Math.PI) / 180)
  let level = minLevel
  while (level < MAX_LEVEL && Math.max(width / size.width, height / size.height) > 2 ** (level - 3)) level += 1
  return { center, level }
}

export function overlaps(a: MapBounds, b: MapBounds): boolean {
  return a.swLat <= b.neLat && a.neLat >= b.swLat && a.swLng <= b.neLng && a.neLng >= b.swLng
}

export function contains(bounds: MapBounds, { lat, lng }: LatLng): boolean {
  return overlaps(bounds, { swLat: lat, swLng: lng, neLat: lat, neLng: lng })
}

/** 말풍선이 지도 밖으로 잘리지 않게 펼칠 방향 */
export function popupPlacement({ lat, lng }: LatLng, bounds: MapBounds) {
  const x = (lng - bounds.swLng) / (bounds.neLng - bounds.swLng)
  const y = (bounds.neLat - lat) / (bounds.neLat - bounds.swLat)
  return {
    vertical: y < 0.5 ? 'below' : 'above',
    horizontal: x < 0.35 ? 'start' : x > 0.65 ? 'end' : 'center',
  } as const
}
