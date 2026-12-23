// 구글 로그인 실패 안내 (API-AUTH-008). 문구는 docs/apis/auth/error-codes.md "구글 OAuth 실패"
const OAUTH_ERRORS: Record<string, string> = {
  GOOGLE_AUTH_DENIED: '구글 인증이 취소되거나 거절되었습니다. 다시 로그인해주세요.',
  INVALID_OAUTH_STATE: '로그인 요청이 만료되었거나 유효하지 않습니다. 다시 로그인해주세요.',
  GOOGLE_AUTH_FAILED: '구글 인증을 완료하지 못했습니다. 다시 로그인해주세요.',
  GOOGLE_EMAIL_NOT_VERIFIED: '구글 계정의 이메일 인증이 필요합니다.',
  MEMBER_SANCTIONED: '이용이 제한된 계정입니다.',
}

export function oauthErrorMessage(code: unknown): string {
  if (typeof code !== 'string' || !code) return ''
  return Object.hasOwn(OAUTH_ERRORS, code) ? OAUTH_ERRORS[code]! : '구글 로그인에 실패했어요. 다시 시도해 주세요.'
}
