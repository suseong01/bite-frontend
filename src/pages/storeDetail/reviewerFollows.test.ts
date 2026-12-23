import { describe, expect, it, vi } from 'vitest'

import { ApiError } from '@/shared/api'

import { type ReviewerFollowsDeps, useReviewerFollows } from './reviewerFollows'

const page = (ids: number[], hasNext = false) => ({
  items: ids.map((memberId) => ({ memberId })),
  page: 0,
  size: 50,
  totalCount: ids.length,
  hasNext,
})

function setup(overrides: Partial<ReviewerFollowsDeps> = {}) {
  const deps: ReviewerFollowsDeps = {
    fetchPage: vi.fn().mockResolvedValue(page([7])),
    loggedIn: vi.fn().mockResolvedValue(true),
    requireLogin: vi.fn(),
    follow: vi.fn().mockResolvedValue(null),
    unfollow: vi.fn().mockResolvedValue(null),
    ...overrides,
  }
  return { deps, follows: useReviewerFollows(deps) }
}

describe('useReviewerFollows', () => {
  it('내 팔로잉을 끝까지 받아 표시한다', async () => {
    const fetchPage = vi
      .fn()
      .mockResolvedValueOnce(page([7], true))
      .mockResolvedValueOnce(page([8]))
    const { follows } = setup({ fetchPage })
    await follows.load(1)
    expect([...follows.following.value]).toEqual([7, 8])
    expect(fetchPage).toHaveBeenLastCalledWith(1, 1, 50)
  })

  it('누르면 팔로우하고, 팔로우한 사람은 해제한다', async () => {
    const { deps, follows } = setup()
    await follows.load(1)
    await follows.toggle(9)
    await follows.toggle(7)
    expect(deps.follow).toHaveBeenCalledWith(9)
    expect(deps.unfollow).toHaveBeenCalledWith(7)
    expect([...follows.following.value]).toEqual([9])
  })

  it('목록을 받는 동안 누른 결과를 지키고, 로그아웃 뒤 도착한 목록은 버린다', async () => {
    const waiting: ((value: ReturnType<typeof page>) => void)[] = []
    const { follows } = setup({ fetchPage: () => new Promise((resolve) => waiting.push(resolve)) })
    const loading = follows.load(1)
    await follows.toggle(9)
    waiting[0]!(page([7]))
    await loading
    expect([...follows.following.value]).toEqual([7, 9])

    const late = follows.load(1)
    follows.clear()
    waiting[1]!(page([7]))
    await late
    expect(follows.following.value.size).toBe(0)
  })

  it('비로그인이면 로그인을 열고, 실패하면 이유를 남긴다', async () => {
    const guest = setup({ loggedIn: vi.fn().mockResolvedValue(false) })
    await guest.follows.toggle(9)
    expect(guest.deps.requireLogin).toHaveBeenCalled()
    expect(guest.deps.follow).not.toHaveBeenCalled()

    const gone = setup({
      follow: vi.fn().mockRejectedValue(new ApiError('MEMBER_NOT_FOUND', '회원을 찾을 수 없습니다.')),
    })
    await gone.follows.toggle(9)
    expect(gone.follows.failed.value).toEqual({ memberId: 9, message: '회원을 찾을 수 없습니다.' })
    expect(gone.follows.busy.value.size).toBe(0)
  })
})
