// FUNC-MYP-001·002 가게 상세의 저장 버튼. 저장 상태는 상세 응답의 `my`를 바꿔 반영한다.
import { ref } from 'vue'

import { ApiError } from '@/shared/api'

import { isAuthCode } from '../useAction'

export interface WishState {
  wished: boolean
  wishId: number | null
}

export interface WishToggleDeps {
  /** 지금 보는 가게. 아직 불러오기 전이면 null */
  current: () => { storeId: number; my: WishState | null } | null
  loggedIn: () => boolean | Promise<boolean>
  requireLogin: () => void
  /** 그사이 다른 가게로 옮겼으면 아무것도 하지 않아야 한다 */
  update: (storeId: number, state: WishState) => void
  save: (storeId: number) => Promise<{ wishId: number }>
  remove: (wishId: number) => Promise<unknown>
  refetch: (storeId: number) => Promise<WishState | null>
}

const UNSAVED: WishState = { wished: false, wishId: null }

export function useWishToggle(deps: WishToggleDeps) {
  const busy = ref(false)
  const error = ref('')
  /** 방금 저장해 메모를 받을 차례인 wishId */
  const memoFor = ref<number | null>(null)

  async function toggle() {
    const store = deps.current()
    if (!store || busy.value) return

    const { storeId, my } = store
    busy.value = true
    error.value = ''
    try {
      if (!(await deps.loggedIn())) return deps.requireLogin()
      if (my?.wished && my.wishId !== null) {
        await deps.remove(my.wishId)
        deps.update(storeId, UNSAVED)
      } else {
        const { wishId } = await deps.save(storeId)
        deps.update(storeId, { wished: true, wishId })
        if (deps.current()?.storeId === storeId) memoFor.value = wishId
      }
    } catch (caught) {
      const code = caught instanceof ApiError ? caught.code : ''
      if (code === 'WISH_NOT_FOUND') deps.update(storeId, UNSAVED)
      else if (code === 'WISH_ALREADY_EXISTS') {
        // 해제에 쓸 wishId는 상세를 다시 불러야 알 수 있다
        const found = await deps.refetch(storeId).catch(() => null)
        if (found) deps.update(storeId, found)
      } else if (isAuthCode(code)) deps.requireLogin()
      else error.value = caught instanceof ApiError ? caught.message : '알 수 없는 오류가 발생했습니다.'
    } finally {
      busy.value = false
    }
  }

  function reset() {
    error.value = ''
    memoFor.value = null
  }

  return { busy, error, memoFor, toggle, reset }
}
