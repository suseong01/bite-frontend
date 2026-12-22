import type { StoreCard } from '@/shared/types'

// API-AWARD-002. categoryId 0은 "전체"(종합), regionId 1은 전국이다.
export interface AwardGroup {
  region: { regionId: number; name: string }
  category: { categoryId: number; name: string }
  count: number
}

// API-AWARD-003
export interface AwardSelectionItem {
  consecutiveYears: number
  selectedAt: string
  store: StoreCard
}
