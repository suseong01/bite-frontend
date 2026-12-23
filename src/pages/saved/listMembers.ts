// FUNC-MYP-012 저장목록에 담긴 가게를 알고, 하나씩 담거나 뺀다 (API-MYP-015·018·019).
import { ref, shallowRef } from 'vue'

import { ApiError } from '@/shared/api'

export interface ListMembersDeps {
  /** 이 목록에 담긴 가게 전체의 ID */
  fetchIds: () => Promise<number[]>
  add: (storeId: number) => Promise<unknown>
  remove: (storeId: number) => Promise<unknown>
}

function codeOf(cause: unknown): string {
  return cause instanceof ApiError ? cause.code : ''
}

function messageOf(cause: unknown): string {
  return cause instanceof ApiError ? cause.message : '알 수 없는 오류가 발생했습니다.'
}

export function useListMembers(deps: ListMembersDeps) {
  /** 아직 모르면 null */
  const members = shallowRef<ReadonlySet<number> | null>(null)
  const busy = shallowRef<ReadonlySet<number>>(new Set())
  const loadError = ref('')
  const error = ref('')
  /** 목록이 그사이 지워졌다 */
  const lost = ref(false)
  /** 하나라도 담거나 뺐다 */
  const changed = ref(false)

  async function load() {
    loadError.value = ''
    try {
      members.value = new Set(await deps.fetchIds())
    } catch (cause) {
      if (codeOf(cause) === 'WISH_LIST_NOT_FOUND') lost.value = true
      else loadError.value = messageOf(cause)
    }
  }

  async function toggle(storeId: number) {
    if (!members.value || busy.value.has(storeId)) return
    const included = members.value.has(storeId)
    busy.value = new Set(busy.value).add(storeId)
    error.value = ''
    try {
      await (included ? deps.remove(storeId) : deps.add(storeId))
      const next = new Set(members.value)
      if (included) next.delete(storeId)
      else next.add(storeId)
      members.value = next
      changed.value = true
    } catch (cause) {
      if (codeOf(cause) === 'WISH_LIST_NOT_FOUND') lost.value = true
      else error.value = messageOf(cause)
    } finally {
      const rest = new Set(busy.value)
      rest.delete(storeId)
      busy.value = rest
    }
  }

  return { members, busy, loadError, error, lost, changed, load, toggle }
}
