import { describe, expect, it, vi } from 'vitest'

import { ApiError } from '@/shared/api'

import { useWishToggle, type WishState, type WishToggleDeps } from './wishToggle'

function setup(my: WishState | null, overrides: Partial<WishToggleDeps> = {}) {
  const store = { storeId: 1, my }
  const deps: WishToggleDeps = {
    current: () => store,
    loggedIn: () => true,
    requireLogin: vi.fn(),
    update: vi.fn((_, state) => (store.my = state)),
    save: vi.fn().mockResolvedValue({ wishId: 7 }),
    remove: vi.fn().mockResolvedValue(null),
    refetch: vi.fn().mockResolvedValue({ wished: true, wishId: 9 }),
    ...overrides,
  }
  return { store, deps, wish: useWishToggle(deps) }
}

describe('useWishToggle', () => {
  it('저장하면 저장됨으로 바꾸고 메모를 받는다', async () => {
    const { store, wish } = setup({ wished: false, wishId: null })
    await wish.toggle()
    expect(store.my).toEqual({ wished: true, wishId: 7 })
    expect(wish.memoFor.value).toBe(7)
  })

  it('저장한 가게를 다시 누르면 해제한다', async () => {
    const { store, deps, wish } = setup({ wished: true, wishId: 7 })
    await wish.toggle()
    expect(deps.remove).toHaveBeenCalledWith(7)
    expect(store.my).toEqual({ wished: false, wishId: null })
    expect(wish.memoFor.value).toBeNull()
  })

  it('비로그인이면 저장하지 않고 로그인을 연다', async () => {
    const { deps, wish } = setup(null, { loggedIn: () => false })
    await wish.toggle()
    expect(deps.requireLogin).toHaveBeenCalled()
    expect(deps.save).not.toHaveBeenCalled()
  })

  it('이미 저장한 가게면 상세를 다시 불러 wishId를 맞춘다', async () => {
    const save = vi.fn().mockRejectedValue(new ApiError('WISH_ALREADY_EXISTS', '이미 저장한 가게입니다.'))
    const { store, wish } = setup({ wished: false, wishId: null }, { save })
    await wish.toggle()
    expect(store.my).toEqual({ wished: true, wishId: 9 })
    expect(wish.error.value).toBe('')
  })

  it('이미 해제됐으면 해제 상태로 바꾸고, 다른 오류는 message를 보여 준다', async () => {
    const remove = vi.fn().mockRejectedValue(new ApiError('WISH_NOT_FOUND', ''))
    const gone = setup({ wished: true, wishId: 7 }, { remove })
    await gone.wish.toggle()
    expect(gone.store.my).toEqual({ wished: false, wishId: null })

    const save = vi.fn().mockRejectedValue(new ApiError('STORE_CLOSED', '폐업한 가게입니다.'))
    const closed = setup({ wished: false, wishId: null }, { save })
    await closed.wish.toggle()
    expect(closed.wish.error.value).toBe('폐업한 가게입니다.')
  })
})
