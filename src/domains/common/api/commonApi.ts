// API-COMMON-001 카테고리 트리, API-COMMON-002 지역 트리
// 거의 바뀌지 않아 앱 실행 동안 캐시한다 (명세 비고). 실패하면 캐시하지 않아 다시 시도할 수 있다.
import { api } from '@/shared/api'

import type { CategoryNode, RegionNode } from '../types/common'

let categoriesCache: Promise<CategoryNode[]> | null = null
let regionsCache: Promise<RegionNode[]> | null = null

export function fetchCategories(): Promise<CategoryNode[]> {
  categoriesCache ??= api
    .get<{ items: CategoryNode[] }>('/api/categories')
    .then((data) => data.items)
    .catch((error) => {
      categoriesCache = null
      throw error
    })
  return categoriesCache
}

export function fetchRegions(): Promise<RegionNode[]> {
  regionsCache ??= api
    .get<{ items: RegionNode[] }>('/api/regions')
    .then((data) => data.items)
    .catch((error) => {
      regionsCache = null
      throw error
    })
  return regionsCache
}
