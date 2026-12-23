import { describe, expect, it, vi } from 'vitest'

import type { StoreCard } from '@/shared/types'

import { useAwardPhotos } from './awardPhotos'

vi.mock('vue', async (original) => ({ ...(await original<typeof import('vue')>()), onBeforeUnmount: () => {} }))

const store = (over: Partial<StoreCard> = {}) =>
  ({ storeId: 1, thumbnailUrl: 'a', thumbnailSource: 'REVIEW', ...over }) as StoreCard

describe('useAwardPhotos', () => {
  it('불러오기 전에는 대표 사진 1장, 뒤에는 받은 사진을 보여 준다', async () => {
    const fetchUrls = vi.fn().mockResolvedValue(['a', 'b'])
    const { photosOf, load } = useAwardPhotos(fetchUrls)
    expect(photosOf(store())).toEqual(['a'])
    await load(store())
    await load(store())
    expect(photosOf(store())).toEqual(['a', 'b'])
    expect(fetchUrls).toHaveBeenCalledTimes(1)
  })

  it('리뷰 사진이 없는 가게는 부르지 않는다', async () => {
    const fetchUrls = vi.fn()
    const { photosOf, load } = useAwardPhotos(fetchUrls)
    await load(store({ thumbnailSource: 'TOUR_API' }))
    await load(store({ thumbnailSource: null, thumbnailUrl: null }))
    expect(fetchUrls).not.toHaveBeenCalled()
    expect(photosOf(store({ thumbnailUrl: null }))).toEqual([])
  })

  it('실패하면 대표 사진을 두고 다시 부를 수 있다', async () => {
    const fetchUrls = vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue(['a', 'b'])
    const { photosOf, load } = useAwardPhotos(fetchUrls)
    await load(store())
    expect(photosOf(store())).toEqual(['a'])
    await load(store())
    expect(photosOf(store())).toEqual(['a', 'b'])
  })
})
