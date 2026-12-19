import axios, { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios'
import { beforeEach, describe, expect, it } from 'vitest'

// 가짜 서버: 실제 네트워크 없이 axios의 adapter를 바꿔서 응답을 만든다.
// client.ts는 import할 때 axios 인스턴스를 만들기 때문에, adapter를 먼저 설정한 뒤 동적으로 import한다.
interface Sent {
  url: string
  auth: string | undefined
  withCredentials: boolean | undefined
  timeout: number | undefined
}
const sent: Sent[] = []

const reply = (
  status: number,
  success: boolean,
  code: string | null,
  data: unknown = null,
  message: string | null = null,
) => ({
  status,
  body: { success, code, message, data },
})

function route(config: InternalAxiosRequestConfig) {
  const auth = config.headers.get('Authorization') as string | undefined
  switch (config.url) {
    case '/api/ok':
      return reply(200, true, null, { x: 1 })
    case '/api/fail':
      return reply(400, false, 'INVALID_INPUT', null, 'bad')
    case '/api/weird':
      return { status: 200, body: 'html' as unknown }
    case '/api/me':
      if (!auth) return reply(401, false, 'UNAUTHORIZED')
      return auth === 'Bearer new' ? reply(200, true, null, 'me') : reply(401, false, 'TOKEN_EXPIRED')
    case '/api/always-expired':
      return reply(401, false, 'TOKEN_EXPIRED')
    case '/api/auth/login':
      return reply(401, false, 'UNAUTHORIZED')
    case '/api/auth/reauth/token':
      return auth === 'Bearer new' ? reply(200, true, null, 'reauth') : reply(401, false, 'TOKEN_EXPIRED')
    default:
      return reply(200, true, null, null)
  }
}

const fakeServer: AxiosAdapter = async (config) => {
  sent.push({
    url: config.url ?? '',
    auth: config.headers.get('Authorization') as string | undefined,
    withCredentials: config.withCredentials,
    timeout: config.timeout,
  })
  await new Promise((resolve) => setTimeout(resolve, 5))
  if (config.url === '/api/net') throw new AxiosError('Network Error', 'ERR_NETWORK', config)

  const { status, body } = route(config)
  const response = { data: body, status, statusText: '', headers: {}, config, request: {} }
  if (status >= 200 && status < 300) return response
  throw new AxiosError('fail', 'ERR_BAD_REQUEST', config, {}, response)
}
axios.defaults.adapter = fakeServer

// `@` 별칭이 테스트에서도 동작하는지는 이 import가 성공하는 것으로 확인된다.
const { api, ApiError, setAuthHandlers } = await import('@/shared/api')

// 실제 auth 도메인처럼: 재발급에 성공하면 새 토큰을 저장하고 돌려준다.
let token: string | null
let refreshCalls: number
let authFails: number
function useHandlers(initialToken: string | null, refreshResult: string | null) {
  token = initialToken
  setAuthHandlers({
    getAccessToken: () => token,
    refresh: async () => {
      refreshCalls++
      await new Promise((resolve) => setTimeout(resolve, 2))
      if (refreshResult) token = refreshResult
      return refreshResult
    },
    onAuthFail: () => {
      authFails++
    },
  })
}
const callsTo = (url: string) => sent.filter((s) => s.url === url).length
const failure = async (promise: Promise<unknown>) => {
  try {
    await promise
  } catch (error) {
    return error as InstanceType<typeof ApiError>
  }
  throw new Error('에러가 나야 하는데 성공했습니다')
}

beforeEach(() => {
  sent.length = 0
  refreshCalls = 0
  authFails = 0
  useHandlers(null, null)
})

describe('응답 처리', () => {
  it('성공하면 응답의 data만 돌려준다', async () => {
    expect(await api.get('/api/ok')).toEqual({ x: 1 })
  })

  it('에러 응답은 code·message·status를 담은 ApiError로 던진다', async () => {
    const error = await failure(api.get('/api/fail'))
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ code: 'INVALID_INPUT', message: 'bad', status: 400 })
  })

  it('연결 실패는 CLIENT_NETWORK_ERROR로 던진다', async () => {
    expect(await failure(api.get('/api/net'))).toMatchObject({ code: 'CLIENT_NETWORK_ERROR' })
  })

  it('응답 형식이 { success, code, message, data }가 아니면 CLIENT_INVALID_RESPONSE로 던진다', async () => {
    expect(await failure(api.get('/api/weird'))).toMatchObject({ code: 'CLIENT_INVALID_RESPONSE' })
  })
})

describe('요청 설정', () => {
  it('타임아웃은 기본 10초이고 호출할 때 config.timeout으로 바꿀 수 있다', async () => {
    await api.get('/api/ok')
    await api.get('/api/ok', { timeout: 60_000 })
    expect(sent.map((s) => s.timeout)).toEqual([10_000, 60_000])
  })

  it('withCredentials는 /api/auth/ 아래 경로에만 켠다', async () => {
    await api.get('/api/ok')
    await api.post('/api/auth/login').catch(() => {})
    await api.post('/api/auth/reauth/token').catch(() => {})
    const byUrl = Object.fromEntries(sent.map((s) => [s.url, s.withCredentials]))
    expect(byUrl).toMatchObject({
      '/api/ok': false,
      '/api/auth/login': true,
      '/api/auth/reauth/token': true,
    })
  })

  it('login·refresh·logout에는 Authorization을 붙이지 않는다', async () => {
    useHandlers('old', 'new')
    await api.post('/api/auth/login').catch(() => {})
    await api.post('/api/auth/refresh')
    await api.post('/api/auth/logout')
    expect(sent.every((s) => s.auth === undefined)).toBe(true)
  })

  it('reauth/token은 일반 요청처럼 Bearer를 붙인다', async () => {
    useHandlers('old', 'new')
    await api.post('/api/auth/reauth/token')
    expect(sent[0]?.auth).toBe('Bearer old')
  })
})

describe('401 재발급', () => {
  it('TOKEN_EXPIRED면 재발급한 뒤 원래 요청을 1회 다시 보낸다', async () => {
    useHandlers('old', 'new')
    expect(await api.get('/api/me')).toBe('me')
    expect(refreshCalls).toBe(1)
    expect(callsTo('/api/me')).toBe(2)
  })

  it('토큰 없이 UNAUTHORIZED를 받아도 재발급을 시도한다 (새로고침 직후)', async () => {
    useHandlers(null, 'new')
    expect(await api.get('/api/me')).toBe('me')
    expect(refreshCalls).toBe(1)
  })

  it('reauth/token도 재발급 대상이다', async () => {
    useHandlers('old', 'new')
    expect(await api.post('/api/auth/reauth/token')).toBe('reauth')
    expect(refreshCalls).toBe(1)
  })

  it('동시에 여러 요청이 401이어도 재발급은 한 번만 한다', async () => {
    useHandlers('old', 'new')
    const results = await Promise.all([api.get('/api/me'), api.get('/api/me'), api.get('/api/me')])
    expect(results).toEqual(['me', 'me', 'me'])
    expect(refreshCalls).toBe(1)
  })

  it('재발급이 끝난 뒤 늦게 401을 받은 요청은 재발급 없이 새 토큰으로 다시 보낸다', async () => {
    useHandlers('old', 'new')
    // 첫 요청의 재발급이 끝난 뒤에 도착하는 401을 흉내 낸다 (옛 토큰으로 이미 나간 요청)
    const early = api.get('/api/me')
    await new Promise((resolve) => setTimeout(resolve, 3))
    const late = api.get('/api/me', { headers: { Authorization: 'Bearer old' } })
    expect(await Promise.all([early, late])).toEqual(['me', 'me'])
    expect(refreshCalls).toBe(1)
  })

  it('재발급에 실패하면 onAuthFail을 부르고 다시 보내지 않고 원래 에러를 던진다', async () => {
    useHandlers('old', null)
    expect(await failure(api.get('/api/me'))).toMatchObject({ code: 'TOKEN_EXPIRED' })
    expect(authFails).toBe(1)
    expect(callsTo('/api/me')).toBe(1)
  })

  it('다시 보낸 요청도 401이면 더 반복하지 않는다 (재시도는 1번)', async () => {
    useHandlers('old', 'new')
    expect(await failure(api.get('/api/always-expired'))).toMatchObject({ code: 'TOKEN_EXPIRED' })
    expect(refreshCalls).toBe(1)
    expect(callsTo('/api/always-expired')).toBe(2)
  })

  it('/api/auth/login의 401은 재발급·재시도하지 않는다', async () => {
    useHandlers('old', 'new')
    await failure(api.post('/api/auth/login'))
    expect(refreshCalls).toBe(0)
    expect(callsTo('/api/auth/login')).toBe(1)
  })
})
