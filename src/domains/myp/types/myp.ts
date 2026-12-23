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
