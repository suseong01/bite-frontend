// 화면의 영역마다 쓰는 조회 상태. 늦게 온 이전 응답은 버린다.
import { ref, shallowRef } from 'vue'

import { ApiError } from '@/shared/api'

export function useLoad<T>(request: () => Promise<T>) {
  const data = shallowRef<T | null>(null)
  const loading = ref(true)
  const error = ref('')
  const errorCode = ref('')
  let seq = 0

  async function load() {
    const current = ++seq
    loading.value = true
    error.value = ''
    errorCode.value = ''
    try {
      const result = await request()
      if (current === seq) data.value = result
    } catch (caught) {
      if (current !== seq) return
      error.value = caught instanceof ApiError ? caught.message : '알 수 없는 오류가 발생했습니다.'
      errorCode.value = caught instanceof ApiError ? caught.code : ''
    } finally {
      if (current === seq) loading.value = false
    }
  }

  return { data, loading, error, errorCode, load }
}
