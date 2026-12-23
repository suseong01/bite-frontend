// FUNC-FOLLOW-001 가게 상세 리뷰 카드의 팔로우 버튼.
// 리뷰 응답(API-REVIEW-003)에 팔로우 여부가 없어 내 팔로잉 목록(API-FOLLOW-004)과 회원 ID로 맞춘다.
import { ref, shallowRef } from 'vue'

import { ApiError } from '@/shared/api'
import type { PageResponse } from '@/shared/types'

import { fetchAllPages } from '../fetchAllPages'
import { isAuthCode } from '../useAction'

export interface ReviewerFollowsDeps {
  fetchPage: (myId: number, page: number, size: number) => Promise<PageResponse<{ memberId: number }>>
  loggedIn: () => Promise<boolean>
  requireLogin: () => void
  follow: (memberId: number) => Promise<unknown>
  unfollow: (memberId: number) => Promise<unknown>
}

export function useReviewerFollows(deps: ReviewerFollowsDeps) {
  const following = shallowRef<ReadonlySet<number>>(new Set())
  const busy = shallowRef<ReadonlySet<number>>(new Set())
  /** 마지막으로 실패한 회원과 이유 */
  const failed = ref<{ memberId: number; message: string } | null>(null)
  // 목록을 받는 동안 누른 결과가 늦게 온 목록에 덮이지 않게 따로 적어 둔다
  let changed = new Map<number, boolean>()
  let seq = 0

  function withMember(set: ReadonlySet<number>, memberId: number, on: boolean): Set<number> {
    const next = new Set(set)
    if (on) next.add(memberId)
    else next.delete(memberId)
    return next
  }

  // 실패해도 알리지 않는다. 이미 팔로우한 사람을 다시 눌러도 성공한다 (API-FOLLOW-001)
  async function load(myId: number) {
    const current = ++seq
    changed = new Map()
    const items = await fetchAllPages((page, size) => deps.fetchPage(myId, page, size)).catch(() => null)
    if (current !== seq || !items) return
    let loaded: ReadonlySet<number> = new Set(items.map((item) => item.memberId))
    changed.forEach((on, memberId) => (loaded = withMember(loaded, memberId, on)))
    following.value = loaded
  }

  /** 로그아웃 */
  function clear() {
    seq += 1
    changed = new Map()
    following.value = new Set()
    failed.value = null
  }

  async function toggle(memberId: number) {
    if (busy.value.has(memberId)) return
    busy.value = withMember(busy.value, memberId, true)
    failed.value = null
    try {
      if (!(await deps.loggedIn())) return deps.requireLogin()
      const on = !following.value.has(memberId)
      await (on ? deps.follow : deps.unfollow)(memberId)
      changed.set(memberId, on)
      following.value = withMember(following.value, memberId, on)
    } catch (caught) {
      if (caught instanceof ApiError && isAuthCode(caught.code)) deps.requireLogin()
      else {
        const message = caught instanceof ApiError ? caught.message : '알 수 없는 오류가 발생했습니다.'
        failed.value = { memberId, message }
      }
    } finally {
      busy.value = withMember(busy.value, memberId, false)
    }
  }

  return { following, busy, failed, load, clear, toggle }
}
