<script setup lang="ts">
// 공통 레이아웃에 auth의 계정 표시와 로그인·가입 팝업(S10)을 끼운다 (shared는 도메인을 import할 수 없다)
import { HeaderAccount, useAuthStore } from '@/domains/auth'
import AppLayout from '@/shared/components/layout/AppLayout.vue'

import AuthModal from './AuthModal.vue'

const auth = useAuthStore()
</script>

<template>
  <AppLayout>
    <template v-if="auth.member" #header-actions><HeaderAccount /></template>
  </AppLayout>
  <AuthModal />
</template>
