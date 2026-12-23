import type { PageResponse, StoreCard } from '@/shared/types'

// API-MYP-012
export interface RatingBucket {
  from: number
  to: number
  count: number
}

export interface RatingStats {
  myAvg: number | null
  biteAvg: number | null
  diff: number | null
  reviewCount: number
  distribution: RatingBucket[]
  calculatedAt: string | null
}

// API-MYP-001
export interface WishSaveResponse {
  wishId: number
  storeId: number
  reason: string | null
  createdAt: string
}

// API-MYP-002
export type WishSort = 'createdAt,desc' | 'weightedScore,desc'

export interface WishesRequest {
  categoryId?: number
  keyword?: string
  sort?: WishSort
  page?: number
  size?: number
}

export interface WishItem extends StoreCard {
  lat: number | null
  lng: number | null
  wishId: number
  reason: string | null
  wishedAt: string
}

// API-MYP-003
export interface WishMemoResponse {
  wishId: number
  reason: string | null
}

// API-MYP-013, 016
export interface WishList {
  listId: number
  name: string
  memo: string | null
  storeCount: number
  createdAt: string
  updatedAt: string
}

export interface WishListCreateRequest {
  name: string
  memo: string | null
}

export type WishListUpdateRequest = Partial<WishListCreateRequest>

// API-MYP-014
export interface WishListSummary extends WishList {
  thumbnails: string[]
}

export interface WishListsResponse {
  totalWishCount: number
  totalThumbnails: string[]
  items: WishListSummary[]
}

// API-MYP-015
export interface WishListStore {
  storeId: number
  name: string
  categoryName: string
  regionName: string
  areaName: string | null
  roadAddress: string | null
  lat: number | null
  lng: number | null
  weightedScore: number | null
  thumbnailUrl: string | null
  thumbnailSource: StoreCard['thumbnailSource']
  status: StoreCard['status']
  wishId: number
  reason: string | null
  addedAt: string
}

export interface WishListDetailRequest {
  categoryId?: number
  keyword?: string
  page?: number
  size?: number
}

export interface WishListDetail {
  listId: number
  name: string
  memo: string | null
  storeCount: number
  stores: PageResponse<WishListStore>
}

/** 지도 화면의 가게 카드가 쓰는 값. 목록 상세(API-MYP-015)와 전체 저장(API-MYP-002)이 같이 채운다 */
export type WishMapStore = Pick<
  WishListStore,
  | 'storeId'
  | 'name'
  | 'categoryName'
  | 'regionName'
  | 'areaName'
  | 'lat'
  | 'lng'
  | 'weightedScore'
  | 'thumbnailUrl'
  | 'thumbnailSource'
  | 'status'
  | 'wishId'
  | 'reason'
>

/** 관리 창(메모·목록 담기·저장 해제)이 쓰는 값 */
export type ManagedWish = Pick<WishItem, 'wishId' | 'storeId' | 'name' | 'reason'>

// API-MYP-009, 010, 011 공통 필터
export interface ReviewMapFilter {
  year?: number
  categoryId?: number
}

// API-MYP-009
export interface ReviewMapCluster {
  regionId: number
  regionName: string
  lat: number
  lng: number
  storeCount: number
  avgRating: number
  stores: { storeId: number; name: string; myRating: number }[]
}

// API-MYP-010. 지역과 화면 범위 중 하나만 보낸다
export type ReviewMapPinsRequest = ReviewMapFilter &
  ({ regionId: number } | { swLat: number; swLng: number; neLat: number; neLng: number })

export interface ReviewMapPin {
  storeId: number
  reviewId: number
  name: string
  lat: number
  lng: number
  categoryId: number
  status: 'OPEN' | 'SUSPENDED' | 'CLOSED'
  myRating: number
  createdAt: string
  thumbnailUrl: string | null
  contentPreview: string | null
}

export interface ReviewMapPins {
  items: ReviewMapPin[]
  /** 500개를 넘어 잘렸는지 */
  truncated: boolean
}

// API-MYP-011
export interface ReviewMapSummary {
  avgRating: number | null
  reviewCount: number
}
