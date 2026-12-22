// API-AUTH-010, API-AUTH-011의 입력 제약. 문제가 없으면 빈 문자열.
export function nicknameError(value: string): string {
  const nickname = value.trim()
  if (nickname.length < 2 || nickname.length > 30) return '닉네임은 2~30자로 입력해 주세요.'
  if (nickname.startsWith('탈퇴회원_')) return '사용할 수 없는 닉네임이에요.'
  return ''
}

export function newPasswordError(value: string): string {
  if (value.length < 8 || value.length > 64 || !/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    return '새 비밀번호는 영문과 숫자를 포함해 8~64자로 입력해 주세요.'
  }
  return ''
}
