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
  store: StoreCard
}

export interface RankingResponse {
  rankingDate: string | null
  calculatedAt: string | null
  region: { regionId: number; name: string }
  category: { categoryId: number; name: string }
  items: RankingItem[]
}
