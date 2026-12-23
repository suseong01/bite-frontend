// 팝업·버튼의 저장·삭제 동작 상태. 실패하면 API의 message를 보여 주고, 화면이 나눌 수 있게 code를 돌려준다.
import { ref } from 'vue'

import { ApiError } from '@/shared/api'

/** 성공하면 null, 실패하면 에러 code. 처리 중에 다시 부르면 'BUSY' */
export type ActionCode = string | null

export function useAction() {
  const busy = ref(false)
  const error = ref('')

  async function run(action: () => Promise<unknown>): Promise<ActionCode> {
    if (busy.value) return 'BUSY'
    busy.value = true
    error.value = ''
    try {
      await action()
      return null
    } catch (caught) {
      error.value = caught instanceof ApiError ? caught.message : '알 수 없는 오류가 발생했습니다.'
      return caught instanceof ApiError ? caught.code : ''
    } finally {
      busy.value = false
    }
  }

  function reset() {
    error.value = ''
  }

  return { busy, error, run, reset }
}

/** 재발급까지 실패하면 그대로 오는 로그인 필요 코드 */
export function isAuthCode(code: unknown): boolean {
  return code === 'UNAUTHORIZED' || code === 'TOKEN_EXPIRED'
}
