import { describe, expect, it, vi } from 'vitest'

import type { PageResponse } from '@/shared/types'

import { usePagedList } from './usePagedList'

interface Item {
  id: number
}
const pageOf = (ids: number[], page: number, hasNext: boolean): PageResponse<Item> => ({
  items: ids.map((id) => ({ id })),
  page,
  size: 20,
  totalCount: 3,
  hasNext,
})

describe('usePagedList', () => {
  it('더 보기는 다음 페이지를 중복 없이 이어 붙인다', async () => {
    const fetchPage = vi
      .fn()
      .mockResolvedValueOnce(pageOf([1, 2], 0, true))
      .mockResolvedValueOnce(pageOf([2, 3], 1, false))
    const list = usePagedList<Item>(fetchPage, (item) => item.id)
    await list.reload()
    await list.loadMore()
    expect(fetchPage).toHaveBeenLastCalledWith(1, 20)
    expect(list.items.value.map((item) => item.id)).toEqual([1, 2, 3])
    expect(list.hasNext.value).toBe(false)
  })

  it('늦게 온 이전 조건의 응답은 버린다', async () => {
    let finishFirst!: (page: PageResponse<Item>) => void
    const fetchPage = vi
      .fn()
      .mockReturnValueOnce(new Promise((resolve) => (finishFirst = resolve)))
      .mockResolvedValueOnce(pageOf([9], 0, false))
    const list = usePagedList<Item>(fetchPage, (item) => item.id)
    const first = list.reload()
    await list.reload()
    finishFirst(pageOf([1], 0, true))
    await first
    expect(list.items.value.map((item) => item.id)).toEqual([9])
  })

  it('더 보기가 실패해도 받은 목록은 남는다', async () => {
    const failure = new Error('실패')
    const fetchPage = vi
      .fn()
      .mockResolvedValueOnce(pageOf([1], 0, true))
      .mockRejectedValueOnce(failure)
    const list = usePagedList<Item>(fetchPage, (item) => item.id)
    await list.reload()
    await list.loadMore()
    expect(list.items.value).toHaveLength(1)
    expect(list.moreError.value).toBe(failure)
    expect(list.error.value).toBeNull()
  })

  it('keep이면 지금 목록을 보여 둔 채 첫 페이지부터 다시 받는다', async () => {
    const fetchPage = vi
      .fn()
      .mockResolvedValueOnce(pageOf([1, 2], 0, false))
      .mockResolvedValueOnce(pageOf([2], 0, false))
    const list = usePagedList<Item>(fetchPage, (item) => item.id)
    await list.reload()
    const again = list.reload({ keep: true })
    expect(list.loading.value).toBe(false)
    expect(list.items.value).toHaveLength(2)
    await again
    expect(list.items.value.map((item) => item.id)).toEqual([2])
  })
})
