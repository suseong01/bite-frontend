// FUNC-AUTH-004 Access Token은 메모리에만 둔다. localStorage·sessionStorage에 저장하지 않는다.
import { defineStore } from 'pinia'
import { ref } from 'vue'

import type { AuthMember, TokenResponse } from '../types/auth'

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(null)

  /** 로그인한 회원. 헤더의 계정 표시에 쓴다 */
  const member = ref<AuthMember | null>(null)

  function setSession(session: TokenResponse) {
    accessToken.value = session.accessToken
    member.value = session.member
  }

  /** MY에서 닉네임·사진을 바꾸면 헤더에도 반영한다 */
  function updateMember(patch: Partial<Pick<AuthMember, 'nickname' | 'profileImageUrl'>>) {
    if (member.value) member.value = { ...member.value, ...patch }
  }

  function clear() {
    accessToken.value = null
    member.value = null
  }

  return { accessToken, member, setSession, updateMember, clear }
})
