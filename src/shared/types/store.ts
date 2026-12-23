// docs/apis/conventions.md "가게 카드(storeCard)". 가게 목록·랭킹·테마·선정 명단이 같이 쓴다.
export interface StoreBadges {
  ranking: { regionName: string; categoryName: string; rank: number } | null
  bite100: { year: number; regionName: string; categoryName: string; consecutiveYears: number }[]
  awards: { awardType: 'MICHELIN' | 'BLUE_RIBBON'; grade: string | null; awardYear: number }[]
}

/** 가게 사진의 출처. `TOUR_API`면 화면에 한국관광공사 출처를 표기한다 */
export type PhotoSource = 'REVIEW' | 'TOUR_API'

export interface StoreCard {
  storeId: number
  name: string
  categoryName: string
  specialtyName: string | null
  regionName: string
  areaName: string | null
  roadAddress: string | null
  thumbnailUrl: string | null
  thumbnailSource: PhotoSource | null
  weightedScore: number | null
  reviewCount: number
  status: 'OPEN' | 'SUSPENDED' | 'CLOSED'
  badges: StoreBadges
}
