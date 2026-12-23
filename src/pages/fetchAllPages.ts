// 페이지로 나뉜 목록을 끝까지 받는다. 가게 ID를 맞춰 볼 때처럼 전체가 필요한 곳에만 쓴다.
import type { PageResponse } from '@/shared/types'

const PAGE_SIZE = 50

export async function fetchAllPages<T>(
  fetchPage: (page: number, size: number) => Promise<Pick<PageResponse<T>, 'items' | 'hasNext'>>,
): Promise<T[]> {
  const items: T[] = []
  for (let page = 0, hasNext = true; hasNext; page += 1) {
    const data = await fetchPage(page, PAGE_SIZE)
    items.push(...data.items)
    hasNext = data.hasNext
  }
  return items
}
