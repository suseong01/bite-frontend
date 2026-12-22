import { describe, expect, it } from 'vitest'

import { oauthErrorMessage } from './oauthError'

describe('oauthErrorMessage', () => {
  it('코드별 문구를 주고, 모르는 코드는 일반 안내, 코드가 없으면 빈 문자열', () => {
    expect(oauthErrorMessage('GOOGLE_AUTH_DENIED')).toContain('취소')
    expect(oauthErrorMessage('toString')).toContain('실패')
    expect(oauthErrorMessage(undefined)).toBe('')
  })
})
