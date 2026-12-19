// docs/apis/conventions.md "응답"
export interface ApiResponse<T> {
  success: boolean
  code: string | null
  message: string | null
  data: T
}

// docs/apis/conventions.md "페이지 응답"
export interface PageResponse<T> {
  items: T[]
  page: number
  size: number
  totalCount: number
  hasNext: boolean
}
