import { createPinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { type AuthHandlers, setAuthHandlers } from '@/shared/api'

import { refreshToken } from './api/authApi'
import { registerAuth, RESTORE_WAIT_MS } from './registerAuth'
import { useAuthStore } from './stores/authStore'

vi.mock('./api/authApi', () => ({ refreshToken: vi.fn() }))
vi.mock('@/shared/api', () => ({ setAuthHandlers: vi.fn() }))

function register() {
  const pinia = createPinia()
  const restoreLogin = registerAuth(pinia)
  const handlers = vi.mocked(setAuthHandlers).mock.lastCall![0] as AuthHandlers
  return { handlers, restoreLogin, store: useAuthStore(pinia) }
}

const member = { memberId: 7, nickname: '라멘러버', profileImageUrl: null, role: 'USER' as const }

describe('registerAuth', () => {
  beforeEach(() => vi.clearAllMocks())

  it('재발급에 성공하면 토큰과 회원을 저장하고 돌려준다', async () => {
    vi.mocked(refreshToken).mockResolvedValue({ accessToken: 'new', expiresIn: 1800, member })
    const { handlers, store } = register()

    await expect(handlers.refresh()).resolves.toBe('new')
    expect(store.accessToken).toBe('new')
    expect(handlers.getAccessToken()).toBe('new')
    expect(store.member).toEqual(member)
  })

  it('재발급에 실패하면 null을 돌려주고, onAuthFail이 토큰을 지운다', async () => {
    vi.mocked(refreshToken).mockRejectedValue(new Error('REFRESH_EXPIRED'))
    const { handlers, store } = register()
    store.setSession({ accessToken: 'old', expiresIn: 1800, member })

    await expect(handlers.refresh()).resolves.toBeNull()
    handlers.onAuthFail()
    expect(store.accessToken).toBeNull()
    expect(store.member).toBeNull()
  })
})

describe('restoreLogin', () => {
  beforeEach(() => vi.clearAllMocks())
  afterEach(() => vi.useRealTimers())

  const session = { accessToken: 'new', expiresIn: 1800, member }

  it('앱 시작 때 재발급을 한 번 불러 로그인 상태를 되살린다', async () => {
    vi.mocked(refreshToken).mockResolvedValue(session)
    const { restoreLogin, store } = register()

    await restoreLogin('/')
    expect(refreshToken).toHaveBeenCalledTimes(1)
    expect(store.accessToken).toBe('new')
    expect(store.member).toEqual(member)
  })

  it('비회원이면 에러 없이 비회원 상태로 끝난다', async () => {
    vi.mocked(refreshToken).mockRejectedValue(new Error('REFRESH_EXPIRED'))
    const { restoreLogin, store } = register()

    await expect(restoreLogin('/')).resolves.toBeUndefined()
    expect(store.member).toBeNull()
  })

  it('구글 로그인 콜백 화면에서는 부르지 않는다', async () => {
    const { restoreLogin } = register()

    await restoreLogin('/oauth/callback')
    expect(refreshToken).not.toHaveBeenCalled()
  })

  it('응답이 늦으면 기다리기를 멈추고, 401 재발급은 진행 중인 요청을 나눠 쓴다', async () => {
    vi.useFakeTimers()
    let respond!: (value: typeof session) => void
    vi.mocked(refreshToken).mockReturnValue(new Promise((resolve) => (respond = resolve)))
    const { handlers, restoreLogin, store } = register()

    const restoring = restoreLogin('/')
    await vi.advanceTimersByTimeAsync(RESTORE_WAIT_MS)
    await restoring
    expect(store.member).toBeNull()

    const retried = handlers.refresh()
    respond(session)
    await expect(retried).resolves.toBe('new')
    expect(refreshToken).toHaveBeenCalledTimes(1)
    expect(store.member).toEqual(member)
  })
})
