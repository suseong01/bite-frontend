import type { StoreCard } from '@/shared/types'

// API-RANKING-001
export interface RankingRequest {
  regionId?: number
  categoryId?: number
  limit?: 10 | 100
}

export interface RankingItem {
  rank: number
  rankChange: number | null
  isNew: boolean
  // thumbnailUrls는 이 API만 더 담는다(최신 공개 리뷰 사진 최대 5장, 없으면 [])
  store: StoreCard & { thumbnailUrls: string[] }
}

export interface RankingResponse {
  rankingDate: string | null
  calculatedAt: string | null
  region: { regionId: number; name: string }
  category: { categoryId: number; name: string }
  items: RankingItem[]
}

// API-RANKING-002
export interface TrendItem {
  rank: number
  rankChange: number | null
  isNew: boolean
  newReviewCount: number
  store: StoreCard
}

export interface TrendResponse {
  rankingDate: string | null
  region: { regionId: number; name: string }
  items: TrendItem[]
  keywords: { rank: number; type: 'MENU' | 'THEME'; keyword: string; themeId: number | null; reviewCount: number }[]
}
