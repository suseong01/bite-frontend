// 상단 검색바가 화면과 나눠 쓰는 값.
import { ref } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

// 검색바에 보여 줄 글자. 비어 있으면 기본 안내 문구를 쓴다.
// 가게 상세는 검색바에 가게 이름이 들어간다 (docs/design/README.md "공통 내비게이션").
export const headerSearchText = ref('')

// 검색(S02)에서 입력 중인 검색어. 웹은 헤더, 모바일은 화면 위쪽 입력창이 같은 값을 쓴다.
export const searchInput = ref('')

/** API-STORE-001 keyword의 최대 길이 */
export const KEYWORD_MAX = 100

/** 검색 결과(S03) 주소. 빈 검색어면 null */
export function searchResultLocation(text: string): RouteLocationRaw | null {
  const keyword = text.trim()
  return keyword ? { name: 'explore', query: { keyword } } : null
}
