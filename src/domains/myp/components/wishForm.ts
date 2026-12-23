// FUNC-MYP-001·002·012 입력 창의 값 검사. 서버가 다시 검사하므로 사용 편의용이다.
import type { WishListCreateRequest, WishListUpdateRequest } from '../types/myp'

export const MEMO_MAX = 200
export const LIST_NAME_MAX = 30

/** 앞뒤 공백을 빼고, 비었으면 null (메모 없음) */
export function memoValue(text: string): string | null {
  return text.trim() || null
}

export function listValues(name: string, memo: string): WishListCreateRequest {
  return { name: name.trim(), memo: memoValue(memo) }
}

/** API-MYP-016은 바뀐 항목만 보낸다. 바뀐 게 없으면 null (호출하지 않는다) */
export function listPatch(before: WishListCreateRequest, after: WishListCreateRequest): WishListUpdateRequest | null {
  const patch: WishListUpdateRequest = {}
  if (after.name !== before.name) patch.name = after.name
  if (after.memo !== before.memo) patch.memo = after.memo
  return Object.keys(patch).length ? patch : null
}
