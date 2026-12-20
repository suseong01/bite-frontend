// API-COMMON-001
export interface CategoryNode {
  categoryId: number
  name: string
  children: { categoryId: number; name: string }[]
}

// API-COMMON-002
export interface RegionNode {
  regionId: number
  name: string
  level: 'COUNTRY' | 'SIDO' | 'SIGUNGU'
  children: RegionNode[]
}
