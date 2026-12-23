// 랭킹(S05)과 BITE 100(S06)의 저장 버튼에 회원 상태와 API-MYP-001·002·004를 연결한다.
import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useAuthStore } from '@/domains/auth'
import { deleteWish, fetchWishes, saveWish } from '@/domains/myp'
import { fetchStoreDetail } from '@/domains/store'

import { ensureMember } from './ensureMember'
import { useStoreWishes } from './storeWishes'

export function useMemberWishes() {
  const auth = useAuthStore()
  const route = useRoute()
  const router = useRouter()

  const { wishes, failed, load, clear, toggle } = useStoreWishes({
    fetchPage: (page, size) => fetchWishes({ page, size }),
    loggedIn: ensureMember,
    requireLogin: () => void router.push({ query: { ...route.query, auth: 'login' } }),
    save: saveWish,
    remove: deleteWish,
    refetch: async (storeId) => (await fetchStoreDetail(String(storeId))).my,
  })

  watch(
    () => auth.member?.memberId,
    (memberId) => {
      clear()
      if (memberId) void load()
    },
    { immediate: true },
  )

  return { wishes, failed, toggle }
}
