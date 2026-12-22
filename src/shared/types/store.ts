// docs/apis/conventions.md "가게 카드(storeCard)". 가게 목록·랭킹·테마·선정 명단이 같이 쓴다.
export interface StoreBadges {
  ranking: { regionName: string; categoryName: string; rank: number } | null
  bite100: { year: number; regionName: string; categoryName: string; consecutiveYears: number }[]
  awards: { awardType: 'MICHELIN' | 'BLUE_RIBBON'; grade: string | null; awardYear: number }[]
}

export interface StoreCard {
  storeId: number
  name: string
  categoryName: string
  specialtyName: string | null
  regionName: string
  areaName: string | null
  roadAddress: string | null
  thumbnailUrl: string | null
  weightedScore: number | null
  reviewCount: number
  status: 'OPEN' | 'SUSPENDED' | 'CLOSED'
  badges: StoreBadges
}
