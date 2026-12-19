// 서버가 아니라 프론트 클라이언트가 직접 만드는 에러 코드는 `CLIENT_` 접두사를 쓴다.
export const CLIENT_NETWORK_ERROR = 'CLIENT_NETWORK_ERROR' // 연결 실패, 타임아웃
export const CLIENT_INVALID_RESPONSE = 'CLIENT_INVALID_RESPONSE' // 응답이 `{ success, code, message, data }` 형식이 아님

/**
 * API 호출 실패. 서버 에러 응답이면 `code`, `message`가 서버가 준 값이고,
 * 호출하는 쪽은 `code`로 분기한다 (`message`는 화면에 그대로 보여 줘도 된다).
 */
export class ApiError extends Error {
  readonly code: string
  readonly status: number | null
  readonly data: unknown

  constructor(code: string, message: string, status: number | null = null, data: unknown = null) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.data = data
  }
}
