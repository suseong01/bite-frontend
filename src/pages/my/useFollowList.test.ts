import { beforeEach, describe, expect, it, vi } from 'vitest'

import { fetchFollowers, fetchFollowings, followMember, searchMembers, unfollowMember } from '@/domains/follow'
import { ApiError } from '@/shared/api'

import { useFollowList } from './useFollowList'

vi.mock('@/domains/follow', () => ({
  fetchFollowers: vi.fn(),
  fetchFollowings: vi.fn(),
  followMember: vi.fn(),
  searchMembers: vi.fn(),
  unfollowMember: vi.fn(),
}))

const pageOf = (totalCount: number, followedByMe: boolean) => ({
  items: [{ memberId: 7, nickname: '라멘장인', profileImageUrl: null, reviewCount: 3, followedByMe, isMe: false }],
  page: 0,
  size: 20,
  totalCount,
  hasNext: false,
})

describe('useFollowList', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(fetchFollowers).mockResolvedValue(pageOf(4, false))
    vi.mocked(fetchFollowings).mockResolvedValue(pageOf(2, true))
    vi.mocked(searchMembers).mockResolvedValue(pageOf(99, false))
    vi.mocked(followMember).mockResolvedValue(null)
    vi.mocked(unfollowMember).mockResolvedValue(null)
  })

  it('탭 목록을 받으면 그 탭의 수를 맞추고, 검색 결과 수는 탭에 넣지 않는다', async () => {
    const follow = useFollowList(1, { followers: 0, followings: 2 })
    await follow.list.reload()
    expect(follow.counts.value).toEqual({ followers: 4, followings: 2 })
    follow.show('followers', '라멘')
    await vi.waitFor(() => expect(follow.list.loading.value).toBe(false))
    expect(searchMembers).toHaveBeenCalledWith('라멘', 0, 20)
    expect(follow.counts.value).toEqual({ followers: 4, followings: 2 })
  })

  it('언팔로우하면 목록에 남긴 채 버튼 상태와 팔로잉 수만 바꾼다', async () => {
    const follow = useFollowList(1, { followers: 0, followings: 2 })
    follow.show('followings', '')
    await vi.waitFor(() => expect(follow.list.loading.value).toBe(false))
    await follow.toggle(follow.list.items.value[0]!)
    expect(unfollowMember).toHaveBeenCalledWith(7)
    expect(follow.list.items.value).toHaveLength(1)
    expect(follow.list.items.value[0]?.followedByMe).toBe(false)
    expect(follow.counts.value.followings).toBe(1)
  })

  it('실패하면 버튼과 수를 그대로 두고 오류를 보여 준다', async () => {
    vi.mocked(followMember).mockRejectedValue(new ApiError('MEMBER_NOT_FOUND', '회원을 찾을 수 없습니다.', 404))
    const follow = useFollowList(1, { followers: 0, followings: 2 })
    await follow.list.reload()
    expect(await follow.toggle(follow.list.items.value[0]!)).toBe('MEMBER_NOT_FOUND')
    expect(follow.list.items.value[0]?.followedByMe).toBe(false)
    expect(follow.counts.value.followings).toBe(2)
    expect(follow.action.error.value).toBe('회원을 찾을 수 없습니다.')
  })
})
