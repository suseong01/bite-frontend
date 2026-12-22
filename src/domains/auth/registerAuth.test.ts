import { createPinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { type AuthHandlers, setAuthHandlers } from '@/shared/api'

import { refreshToken } from './api/authApi'
import { registerAuth } from './registerAuth'
import { useAuthStore } from './stores/authStore'

vi.mock('./api/authApi', () => ({ refreshToken: vi.fn() }))
vi.mock('@/shared/api', () => ({ setAuthHandlers: vi.fn() }))

function register() {
  const pinia = createPinia()
  registerAuth(pinia)
  const handlers = vi.mocked(setAuthHandlers).mock.lastCall![0] as AuthHandlers
  return { handlers, store: useAuthStore(pinia) }
}

describe('registerAuth', () => {
  beforeEach(() => vi.clearAllMocks())

  it('재발급에 성공하면 토큰을 저장하고 돌려준다', async () => {
    vi.mocked(refreshToken).mockResolvedValue({ accessToken: 'new', expiresIn: 1800 })
    const { handlers, store } = register()

    await expect(handlers.refresh()).resolves.toBe('new')
    expect(store.accessToken).toBe('new')
    expect(handlers.getAccessToken()).toBe('new')
  })

  it('재발급에 실패하면 null을 돌려주고, onAuthFail이 토큰을 지운다', async () => {
    vi.mocked(refreshToken).mockRejectedValue(new Error('REFRESH_EXPIRED'))
    const { handlers, store } = register()
    store.setToken('old')

    await expect(handlers.refresh()).resolves.toBeNull()
    handlers.onAuthFail()
    expect(store.accessToken).toBeNull()
  })
})
