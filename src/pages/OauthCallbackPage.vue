<script setup lang="ts">
// S10 구글 로그인 콜백 (FUNC-AUTH-006). API-AUTH-008이 Refresh 쿠키를 심고 보내면 API-AUTH-005로 토큰을 받는다
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

import { refreshToken, useAuthStore } from '@/domains/auth'
import { ApiError } from '@/shared/api'
import { LoadingState, SkeletonBlock } from '@/shared/components/state'

const router = useRouter()
const auth = useAuthStore()

onMounted(async () => {
  try {
    auth.setSession(await refreshToken())
    await router.replace('/')
  } catch (caught) {
    const loginError = caught instanceof ApiError ? caught.message : '알 수 없는 오류가 발생했습니다.'
    await router.replace({ path: '/', query: { auth: 'login' }, state: { loginError } })
  }
})
</script>

<template>
  <div class="oauth-callback page-container" aria-label="로그인 중">
    <LoadingState>
      <SkeletonBlock variant="rect" height="var(--control-height-cta)" />
    </LoadingState>
  </div>
</template>

<style scoped>
.oauth-callback {
  padding-top: var(--space-10);
}
</style>
