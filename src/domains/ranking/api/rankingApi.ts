// API-RANKING-001 실시간 랭킹 Top10·Top100 조회
import { api } from '@/shared/api'

import type { RankingRequest, RankingResponse } from '../types/ranking'

export function fetchRankings(params: RankingRequest = {}, signal?: AbortSignal) {
  return api.get<RankingResponse>('/api/rankings', { params, signal })
}
