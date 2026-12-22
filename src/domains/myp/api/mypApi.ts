import { api } from '@/shared/api'

import type { RatingStats } from '../types/myp'

// API-MYP-012 내 평균 평점과 별점 분포
export function fetchRatingStats(): Promise<RatingStats> {
  return api.get<RatingStats>('/api/me/rating-stats')
}
