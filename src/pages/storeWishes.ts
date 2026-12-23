// FUNC-MYP-001·002 가게 목록(S05 랭킹, S06 BITE 100)의 저장 버튼.
// 목록 응답에는 저장 여부가 없어 내 저장 목록(API-MYP-002)과 가게 ID로 맞춘다.
import { ref, shallowRef } from 'vue'

import type { PageResponse } from '@/shared/types'

import { fetchAllPages } from './fetchAllPages'
import { useWishToggle, type WishToggleDeps } from './storeDetail/wishToggle'

export interface StoreWishesDeps extends Omit<WishToggleDeps, 'current' | 'update'> {
  fetchPage: (page: number, size: number) => Promise<PageResponse<{ storeId: number; wishId: number }>>
}

export function useStoreWishes(deps: StoreWishesDeps) {
  /** storeId → wishId */
  const wishes = shallowRef<ReadonlyMap<number, number>>(new Map())
  /** 마지막으로 실패한 가게와 이유 */
  const failed = ref<{ storeId: number; message: string } | null>(null)
  const busy = new Set<number>()
  // 목록을 받는 동안 누른 결과가 늦게 온 목록에 덮이지 않게 따로 적어 둔다
  let changed = new Map<number, number | null>()
  let seq = 0

  function apply(map: Map<number, number>, storeId: number, wishId: number | null) {
    if (wishId === null) map.delete(storeId)
    else map.set(storeId, wishId)
  }

  // 실패해도 알리지 않는다. 저장한 가게를 다시 눌러도 WISH_ALREADY_EXISTS로 상태가 맞춰진다
  async function load() {
    const current = ++seq
    changed = new Map()
    const items = await fetchAllPages(deps.fetchPage).catch(() => null)
    if (current !== seq || !items) return
    const loaded = new Map(items.map((item) => [item.storeId, item.wishId]))
    changed.forEach((wishId, storeId) => apply(loaded, storeId, wishId))
    wishes.value = loaded
  }

  /** 로그아웃 */
  function clear() {
    seq += 1
    changed = new Map()
    wishes.value = new Map()
    failed.value = null
  }

  async function toggle(storeId: number) {
    if (busy.has(storeId)) return
    busy.add(storeId)
    failed.value = null
    const wishId = wishes.value.get(storeId) ?? null
    const wish = useWishToggle({
      ...deps,
      current: () => ({ storeId, my: { wished: wishId !== null, wishId } }),
      update: (id, state) => {
        changed.set(id, state.wishId)
        const next = new Map(wishes.value)
        apply(next, id, state.wishId)
        wishes.value = next
      },
    })
    await wish.toggle()
    if (wish.error.value) failed.value = { storeId, message: wish.error.value }
    busy.delete(storeId)
  }

  return { wishes, failed, load, clear, toggle }
}
