// 새로고침하면 메모리의 로그인 정보가 비지만 Refresh 쿠키는 남아 있을 수 있다.
// 회원 API(API-AUTH-009)를 한 번 불러 공통 클라이언트의 재발급으로 로그인을 되살린다. 비회원이면 false.
import { fetchMe, useAuthStore } from '@/domains/auth'

export async function ensureMember(): Promise<boolean> {
  const auth = useAuthStore()
  if (!auth.member) await fetchMe().catch(() => null)
  return auth.member !== null
}
