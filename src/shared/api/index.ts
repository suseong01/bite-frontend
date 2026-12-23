// `@/shared/api`로 import하는 공개 창구. 외부에서 쓰는 것만 이름으로 export한다 (`export *` 금지).
export { api, setAuthHandlers, UPLOAD_TIMEOUT_MS } from './client'
export type { AuthHandlers } from './client'
export { ApiError, CLIENT_INVALID_RESPONSE, CLIENT_NETWORK_ERROR } from './errors'
