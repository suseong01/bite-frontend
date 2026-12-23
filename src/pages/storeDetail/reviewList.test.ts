import { describe, expect, it, vi } from 'vitest'

import type { StoreReviewItem } from '@/domains/review'
import { ApiError } from '@/shared/api'
import type { PageResponse } from '@/shared/types'

import { useReviewList } from './reviewList'

function review(reviewId: number): StoreReviewItem {
  return {
    reviewId,
    rating: 4.5,
    content: '',
    menus: [],
    photos: [],
    createdAt: '2026-12-06T16:10:02+09:00',
    reviewer: { memberId: 1, nickname: '면요정', profileImageUrl: null, expertCategories: [] },
    store: { storeId: 1, name: '가게' },
    weight: null,
    bookmarked: false,
    mine: false,
  }
}

function page(ids: number[], hasNext = false): PageResponse<StoreReviewItem> {
  return { items: ids.map(review), page: 0, size: 20, totalCount: ids.length, hasNext }
}

const idsOf = (items: StoreReviewItem[]) => items.map((item) => item.reviewId)

describe('useReviewList', () => {
  it('처음에는 최신순 첫 페이지를 받는다', async () => {
    const fetchPage = vi.fn().mockResolvedValue(page([1, 2]))
    const list = useReviewList(fetchPage)

    await list.reload()

    expect(fetchPage).toHaveBeenCalledWith({ sort: 'createdAt,desc', page: 0, size: 20 })
    expect(idsOf(list.items.value)).toEqual([1, 2])
  })

  it('더 보기는 다음 페이지를 겹치지 않게 이어 붙인다', async () => {
    const fetchPage = vi
      .fn()
      .mockResolvedValueOnce(page([1, 2], true))
      .mockResolvedValueOnce(page([2, 3]))
    const list = useReviewList(fetchPage)

    await list.reload()
    await list.loadMore()

    expect(fetchPage).toHaveBeenLastCalledWith({ sort: 'createdAt,desc', page: 1, size: 20 })
    expect(idsOf(list.items.value)).toEqual([1, 2, 3])
    expect(list.hasNext.value).toBe(false)
  })

  it('더 보기가 실패하면 받은 목록은 두고 같은 페이지를 다시 시도한다', async () => {
    const fetchPage = vi
      .fn()
      .mockResolvedValueOnce(page([1], true))
      .mockRejectedValueOnce(new ApiError('SERVICE_UNAVAILABLE', '잠시 후 다시 시도해주세요.'))
      .mockResolvedValueOnce(page([2]))
    const list = useReviewList(fetchPage)

    await list.reload()
    await list.loadMore()
    expect(list.moreError.value).toBe('잠시 후 다시 시도해주세요.')
    expect(idsOf(list.items.value)).toEqual([1])

    await list.loadMore()
    expect(fetchPage).toHaveBeenLastCalledWith({ sort: 'createdAt,desc', page: 1, size: 20 })
    expect(idsOf(list.items.value)).toEqual([1, 2])
  })

  it('정렬을 바꾼 뒤 늦게 도착한 이전 응답은 버린다', async () => {
    let resolveOld: (value: PageResponse<StoreReviewItem>) => void = () => {}
    const fetchPage = vi
      .fn()
      .mockReturnValueOnce(new Promise<PageResponse<StoreReviewItem>>((resolve) => (resolveOld = resolve)))
      .mockResolvedValueOnce(page([9]))
    const list = useReviewList(fetchPage)

    const first = list.reload()
    await list.changeSort('rating,desc')
    resolveOld(page([1]))
    await first

    expect(idsOf(list.items.value)).toEqual([9])
    expect(list.loading.value).toBe(false)
  })
})
