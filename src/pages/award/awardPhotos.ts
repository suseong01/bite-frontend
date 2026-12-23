// S06 선정 가게의 사진 여러 장. API-AWARD-003은 대표 사진 1장만 주어 가게 사진(API-STORE-006)으로 채운다.
// 가게마다 요청이 하나라서 행이 화면에 가까워질 때만 부른다.
import { type ObjectDirective, onBeforeUnmount, reactive } from 'vue'

import type { StoreCard } from '@/shared/types'

export const MAX_PHOTOS = 5
const AHEAD = '200px'

export function useAwardPhotos(fetchUrls: (storeId: number, size: number) => Promise<string[]>) {
  const loaded = reactive(new Map<number, string[]>())
  const requested = new Set<number>()
  const waiting = new WeakMap<Element, StoreCard>()
  let observer: IntersectionObserver | undefined

  async function load(store: StoreCard) {
    // 리뷰 사진이 없는 가게(관광공사 사진이거나 사진 없음)는 부르지 않는다
    if (store.thumbnailSource !== 'REVIEW' || requested.has(store.storeId)) return
    requested.add(store.storeId)
    try {
      loaded.set(store.storeId, await fetchUrls(store.storeId, MAX_PHOTOS))
    } catch {
      // 못 불러오면 대표 사진 1장을 그대로 둔다. 다시 보일 때 한 번 더 부른다
      requested.delete(store.storeId)
    }
  }

  function photosOf(store: StoreCard): string[] {
    const urls = loaded.get(store.storeId)
    if (urls?.length) return urls
    return store.thumbnailUrl ? [store.thumbnailUrl] : []
  }

  const vLoadPhotos: ObjectDirective<HTMLElement, StoreCard> = {
    mounted(element, { value }) {
      observer ??= new IntersectionObserver(
        (entries) => {
          for (const { isIntersecting, target } of entries) {
            const store = waiting.get(target)
            if (isIntersecting && store) void load(store)
          }
        },
        { rootMargin: AHEAD },
      )
      waiting.set(element, value)
      observer.observe(element)
    },
    unmounted(element) {
      observer?.unobserve(element)
    },
  }

  onBeforeUnmount(() => observer?.disconnect())
  return { photosOf, load, vLoadPhotos }
}
