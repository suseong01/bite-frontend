// 팝업 폼의 제출 상태. 실패하면 API의 message를 그대로 보여 준다.
import { reactive } from 'vue'

import { ApiError } from '@/shared/api'

export function useSubmit() {
  const state = reactive({ busy: false, message: '', failed: false })

  function fail(message: string) {
    state.message = message
    state.failed = true
  }

  function reset() {
    state.message = ''
    state.failed = false
  }

  /** action이 돌려준 문구를 성공 안내로 보여 준다 */
  async function run(action: () => Promise<string>) {
    if (state.busy) return
    reset()
    state.busy = true
    try {
      state.message = await action()
    } catch (caught) {
      fail(caught instanceof ApiError ? caught.message : '알 수 없는 오류가 발생했습니다.')
    } finally {
      state.busy = false
    }
  }

  return { state, run, fail, reset }
}
