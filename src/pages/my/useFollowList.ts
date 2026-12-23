// S14 팔로우 팝업의 목록 상태 (FUNC-FOLLOW-001, 002, 005). 탭 목록과 닉네임 검색 결과가 한 목록을 같이 쓴다.
import { ref } from 'vue'

import {
  fetchFollowers,
  fetchFollowings,
  type FollowMember,
  followMember,
  searchMembers,
  unfollowMember,
} from '@/domains/follow'

import { type ActionCode, useAction } from '../useAction'
import { usePagedList } from '../usePagedList'

export type FollowTab = 'followers' | 'followings'

export function useFollowList(memberId: number, initial: Record<FollowTab, number>) {
  const tab = ref<FollowTab>('followers')
  /** 앞뒤 공백을 뺀 검색어. 비어 있으면 탭 목록을 보여 준다 */
  const keyword = ref('')
  const counts = ref({ ...initial })
  const action = useAction()

  const list = usePagedList<FollowMember>(
    async (page, size) => {
      if (keyword.value) return searchMembers(keyword.value, page, size)
      const current = tab.value
      const fetchPage = current === 'followers' ? fetchFollowers : fetchFollowings
      const data = await fetchPage(memberId, page, size)
      // MY를 연 뒤 달라졌을 수 있어 목록이 준 수로 맞춘다
      counts.value = { ...counts.value, [current]: data.totalCount }
      return data
    },
    (member) => member.memberId,
  )

  function show(next: FollowTab, nextKeyword: string) {
    if (next === tab.value && nextKeyword === keyword.value) return
    tab.value = next
    keyword.value = nextKeyword
    action.reset()
    void list.reload()
  }

  /** 언팔로우해도 지금 목록에는 남고 버튼만 바뀐다. 다시 불러오면 팔로잉 탭에서 빠진다 */
  async function toggle(member: FollowMember): Promise<ActionCode> {
    const follow = !member.followedByMe
    const code = await action.run(() => (follow ? followMember : unfollowMember)(member.memberId))
    if (code !== null) return code
    list.items.value = list.items.value.map((item) =>
      item.memberId === member.memberId ? { ...item, followedByMe: follow } : item,
    )
    counts.value = { ...counts.value, followings: Math.max(0, counts.value.followings + (follow ? 1 : -1)) }
    return null
  }

  return { tab, keyword, counts, list, action, show, toggle }
}
