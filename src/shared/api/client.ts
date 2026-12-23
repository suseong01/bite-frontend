import axios, { type AxiosRequestConfig } from 'axios'
import type { ApiResponse } from '../types/api'
import { ApiError, CLIENT_INVALID_RESPONSE, CLIENT_NETWORK_ERROR } from './errors'

declare module 'axios' {
  interface AxiosRequestConfig {
    /** 401 재발급 후 이미 한 번 다시 보낸 요청이면 true (재시도는 1회만) */
    _retried?: boolean
  }
}

/**
 * `shared`는 도메인을 import할 수 없으므로, 토큰을 어떻게 얻는지는 모른다.
 * `auth` 도메인(또는 `main.ts`)이 앱 시작 때 `setAuthHandlers`로 한 번 등록한다.
 */
export interface AuthHandlers {
  /** 현재 Access Token. 없으면 null */
  getAccessToken: () => string | null
  /**
   * 새 Access Token을 받아 돌려준다. 실패하면 null.
   * 새 토큰은 `getAccessToken`이 돌려주도록 저장한 뒤 돌려줘야 한다
   * (동시에 실패한 다른 요청이 이 값을 보고 재발급 없이 다시 보낸다).
   */
  refresh: () => Promise<string | null>
  /** 재발급까지 실패했을 때 (로그인 화면으로 보내기 등) */
  onAuthFail: () => void
}

export const DEFAULT_TIMEOUT_MS = 10_000
/** 사진 업로드처럼 느린 API는 호출할 때 `{ timeout: UPLOAD_TIMEOUT_MS }`로 늘린다 */
export const UPLOAD_TIMEOUT_MS = 60_000

// Authorization을 붙이지 않고, 401이 와도 재발급·재시도하지 않는 경로 (정확히 이 3개)
const AUTH_EXEMPT_PATHS = ['/api/auth/login', '/api/auth/refresh', '/api/auth/logout']
// Refresh 쿠키를 주고받는 경로 (`/api/auth/` 전체)
const COOKIE_PATH_PREFIX = '/api/auth/'
// 재발급을 시도하는 에러 코드
const REFRESH_ERROR_CODES = ['TOKEN_EXPIRED', 'UNAUTHORIZED']

let handlers: AuthHandlers = {
  getAccessToken: () => null,
  refresh: async () => null,
  onAuthFail: () => {},
}

export function setAuthHandlers(next: AuthHandlers) {
  handlers = next
}

const instance = axios.create({ timeout: DEFAULT_TIMEOUT_MS })

function pathOf(config: AxiosRequestConfig): string {
  return (config.url ?? '').split('?')[0] ?? ''
}

function isAuthExempt(config: AxiosRequestConfig): boolean {
  return AUTH_EXEMPT_PATHS.includes(pathOf(config))
}

instance.interceptors.request.use((config) => {
  config.withCredentials = pathOf(config).startsWith(COOKIE_PATH_PREFIX)

  if (!isAuthExempt(config) && !config.headers.has('Authorization')) {
    const token = handlers.getAccessToken()
    if (token) config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

// 동시에 여러 요청이 401이어도 재발급은 한 번만 하고 결과를 나눠 쓴다.
let refreshing: Promise<string | null> | null = null

function refreshOnce(): Promise<string | null> {
  refreshing ??= handlers
    .refresh()
    .catch(() => null)
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

function bearerToken(header: unknown): string | null {
  return typeof header === 'string' && header.startsWith('Bearer ') ? header.slice('Bearer '.length) : null
}

instance.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError(error) || !error.config) throw error

  const config = error.config
  const body = error.response?.data as Partial<ApiResponse<unknown>> | undefined
  const code = body?.code

  const shouldRefresh =
    error.response?.status === 401 &&
    code != null &&
    REFRESH_ERROR_CODES.includes(code) &&
    !config._retried &&
    !isAuthExempt(config)
  if (!shouldRefresh) throw error

  // 이 요청과 같은 시점에 401을 받은 다른 요청이 이미 재발급을 끝냈다면(저장된 토큰이 보낸 토큰과 다르면)
  // 재발급을 또 하지 않고 새 토큰으로 다시 보내기만 한다.
  const sentToken = bearerToken(config.headers.get('Authorization'))
  const currentToken = handlers.getAccessToken()
  const token = currentToken && currentToken !== sentToken ? currentToken : await refreshOnce()
  if (!token) {
    handlers.onAuthFail()
    throw error
  }

  config._retried = true
  config.headers.set('Authorization', `Bearer ${token}`)
  return instance.request(config)
})

function toApiError(error: unknown): unknown {
  if (error instanceof ApiError) return error
  if (!axios.isAxiosError(error)) return error // 취소(cancel) 등은 그대로 넘긴다

  const status = error.response?.status ?? null
  const body = error.response?.data as Partial<ApiResponse<unknown>> | undefined

  if (!error.response) {
    return new ApiError(CLIENT_NETWORK_ERROR, '네트워크 연결을 확인해 주세요.')
  }
  if (typeof body?.code === 'string') {
    return new ApiError(body.code, body.message ?? '', status, body.data)
  }
  return new ApiError(CLIENT_INVALID_RESPONSE, '서버 응답을 처리할 수 없습니다.', status)
}

async function request<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const { data: body, status } = await instance.request<ApiResponse<T>>(config)

    if (typeof body !== 'object' || body === null || typeof body.success !== 'boolean') {
      throw new ApiError(CLIENT_INVALID_RESPONSE, '서버 응답을 처리할 수 없습니다.', status)
    }
    if (!body.success) {
      throw new ApiError(body.code ?? CLIENT_INVALID_RESPONSE, body.message ?? '', status, body.data)
    }
    return body.data
  } catch (error) {
    throw toApiError(error)
  }
}

/** 성공하면 응답의 `data`만 돌려주고, 실패하면 `ApiError`를 던진다. */
export const api = {
  get: <T>(url: string, config?: AxiosRequestConfig) => request<T>({ ...config, method: 'GET', url }),
  post: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    request<T>({ ...config, method: 'POST', url, data }),
  put: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    request<T>({ ...config, method: 'PUT', url, data }),
  patch: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    request<T>({ ...config, method: 'PATCH', url, data }),
  delete: <T>(url: string, config?: AxiosRequestConfig) => request<T>({ ...config, method: 'DELETE', url }),
}
