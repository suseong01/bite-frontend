// FUNC-AUTH-004 공통 API 클라이언트에 토큰 읽기·재발급(API-AUTH-005)을 연결한다. 앱 시작 때 한 번 부른다.
import type { Pinia } from 'pinia'

import { setAuthHandlers } from '@/shared/api'

import { refreshToken } from './api/authApi'
import { useAuthStore } from './stores/authStore'

/** 로그인 복구를 기다리는 최대 시간. 넘으면 비회원 화면을 먼저 띄우고, 응답이 오면 그때 로그인 상태로 바뀐다 */
export const RESTORE_WAIT_MS = 3_000

// 이 화면은 스스로 재발급을 부른다 (OauthCallbackPage)
const OAUTH_CALLBACK_PATH = '/oauth/callback'

/** 새로고침으로 비워진 로그인 상태를 되살리는 함수를 돌려준다. 화면을 띄우기 전에 부른다. */
export function registerAuth(pinia: Pinia) {
  const store = useAuthStore(pinia)

  // Refresh는 한 번 쓰면 폐기되고, 다시 보내면 탈취로 판단된다. 앱 시작 복구와 401 재발급이 겹치면 같은 요청을 나눠 쓴다.
  let refreshing: Promise<string | null> | null = null

  async function requestRefresh(): Promise<string | null> {
    try {
      const session = await refreshToken()
      store.setSession(session)
      return session.accessToken
    } catch {
      return null
    }
  }

  function refresh(): Promise<string | null> {
    refreshing ??= requestRefresh().finally(() => {
      refreshing = null
    })
    return refreshing
  }

  setAuthHandlers({
    getAccessToken: () => store.accessToken,
    refresh,
    onAuthFail: () => store.clear(),
  })

  /** 비회원이거나 실패해도 에러를 던지지 않는다. */
  return async function restoreLogin(pathname: string): Promise<void> {
    if (pathname === OAUTH_CALLBACK_PATH) return

    let timer: ReturnType<typeof setTimeout> | undefined
    const timeout = new Promise<void>((resolve) => {
      timer = setTimeout(resolve, RESTORE_WAIT_MS)
    })
    await Promise.race([refresh(), timeout])
    clearTimeout(timer)
  }
}
