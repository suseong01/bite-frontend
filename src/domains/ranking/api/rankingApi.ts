import { api } from '@/shared/api'

import type { RankingRequest, RankingResponse, TrendResponse } from '../types/ranking'

// API-RANKING-001 실시간 랭킹 Top10·Top100 조회
export function fetchRankings(params: RankingRequest = {}, signal?: AbortSignal) {
  return api.get<RankingResponse>('/api/rankings', { params, signal })
}

// API-RANKING-002 현재 트렌드 가게·인기 키워드 조회
export function fetchRankingTrend(params: { regionId?: number } = {}, signal?: AbortSignal) {
  return api.get<TrendResponse>('/api/rankings/trend', { params, signal })
}
