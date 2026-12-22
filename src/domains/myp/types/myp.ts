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
