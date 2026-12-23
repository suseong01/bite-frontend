import { describe, expect, it, vi } from 'vitest'

import { ApiError } from '@/shared/api'

import { useStoreWishes, type StoreWishesDeps } from './storeWishes'

const page = (ids: [number, number][], hasNext = false) => ({
  items: ids.map(([storeId, wishId]) => ({ storeId, wishId })),
  page: 0,
  size: 50,
  totalCount: ids.length,
  hasNext,
})

function setup(overrides: Partial<StoreWishesDeps> = {}) {
  const deps: StoreWishesDeps = {
    fetchPage: vi.fn().mockResolvedValue(page([[1, 11]])),
    loggedIn: () => true,
    requireLogin: vi.fn(),
    save: vi.fn().mockResolvedValue({ wishId: 22 }),
    remove: vi.fn().mockResolvedValue(null),
    refetch: vi.fn().mockResolvedValue({ wished: true, wishId: 33 }),
    ...overrides,
  }
  return { deps, list: useStoreWishes(deps) }
}

describe('useStoreWishes', () => {
  it('저장 목록을 끝까지 받아 저장한 가게를 표시한다', async () => {
    const fetchPage = vi
      .fn()
      .mockResolvedValueOnce(page([[1, 11]], true))
      .mockResolvedValueOnce(page([[2, 12]]))
    const { list } = setup({ fetchPage })
    await list.load()
    expect([...list.wishes.value]).toEqual([
      [1, 11],
      [2, 12],
    ])
  })

  it('누르면 저장하고 저장한 가게는 해제한다', async () => {
    const { deps, list } = setup()
    await list.load()
    await list.toggle(2)
    expect(list.wishes.value.get(2)).toBe(22)
    await list.toggle(1)
    expect(deps.remove).toHaveBeenCalledWith(11)
    expect(list.wishes.value.has(1)).toBe(false)
  })

  it('목록을 받는 동안 누른 결과를 지키고, 로그아웃 뒤 도착한 목록은 버린다', async () => {
    const waiting: ((value: ReturnType<typeof page>) => void)[] = []
    const { list } = setup({ fetchPage: () => new Promise((resolve) => waiting.push(resolve)) })
    const loading = list.load()
    await list.toggle(2)
    waiting[0]!(page([[1, 11]]))
    await loading
    expect([...list.wishes.value.keys()]).toEqual([1, 2])

    const late = list.load()
    list.clear()
    waiting[1]!(page([[1, 11]]))
    await late
    expect(list.wishes.value.size).toBe(0)
  })

  it('비로그인이면 로그인을 열고, 실패하면 그 가게에 이유를 남긴다', async () => {
    const guest = setup({ loggedIn: () => false })
    await guest.list.toggle(2)
    expect(guest.deps.requireLogin).toHaveBeenCalled()
    expect(guest.deps.save).not.toHaveBeenCalled()

    const closed = setup({ save: vi.fn().mockRejectedValue(new ApiError('STORE_CLOSED', '폐업한 가게입니다.')) })
    await closed.list.toggle(2)
    expect(closed.list.failed.value).toEqual({ storeId: 2, message: '폐업한 가게입니다.' })
  })
})
