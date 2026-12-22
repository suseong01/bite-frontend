// FUNC-AUTH-004 공통 API 클라이언트에 토큰 읽기·재발급(API-AUTH-005)을 연결한다. 앱 시작 때 한 번 부른다.
import type { Pinia } from 'pinia'

import { setAuthHandlers } from '@/shared/api'

import { refreshToken } from './api/authApi'
import { useAuthStore } from './stores/authStore'

export function registerAuth(pinia: Pinia) {
  const store = useAuthStore(pinia)
  setAuthHandlers({
    getAccessToken: () => store.accessToken,
    refresh: async () => {
      try {
        const { accessToken } = await refreshToken()
        store.setToken(accessToken)
        return accessToken
      } catch {
        return null
      }
    },
    onAuthFail: () => store.clear(),
  })
}
