import { api } from '@/shared/api'
import type { PageResponse } from '@/shared/types'

import type { AwardGroup, AwardSelectionItem } from '../types/award'

// API-AWARD-001 BITE 100 선정 연도 (최신순, 이력이 없으면 빈 배열)
export async function fetchAwardYears(): Promise<number[]> {
  const data = await api.get<{ items: number[] }>('/api/bite100/years')
  return data.items
}

// API-AWARD-002 BITE 100 지역·분야 목록
export async function fetchAwardGroups(params: {
  year: number
  regionId?: number
  categoryId?: number
}): Promise<AwardGroup[]> {
  const data = await api.get<{ year: number; items: AwardGroup[] }>('/api/bite100/groups', { params })
  return data.items
}

// API-AWARD-003 BITE 100 선정 가게 (가게 이름 가나다순)
export function fetchAwardSelections(params: {
  year: number
  regionId: number
  categoryId: number
  page: number
  size: number
}): Promise<PageResponse<AwardSelectionItem>> {
  return api.get<PageResponse<AwardSelectionItem>>('/api/bite100/selections', { params })
}
