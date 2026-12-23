<script setup lang="ts">
// S10 로그인·회원가입 팝업 (FUNC-AUTH-001, 002, 003, 006). 보던 화면 위에 뜨고 주소의 `auth=login|signup`으로 연다.
// 방법 선택(BITE / Google) → BITE를 고르면 입력 폼
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { AuthMethods, LoginForm, oauthErrorMessage, SignupForm } from '@/domains/auth'
import InfoDialog from '@/shared/components/InfoDialog.vue'

const route = useRoute()
const router = useRouter()

const mode = computed(() => (route.query.auth === 'login' || route.query.auth === 'signup' ? route.query.auth : null))
const title = computed(() => (mode.value === 'signup' ? 'BITE 회원가입' : 'BITE 로그인'))

const step = ref<'choose' | 'form'>('choose')
/** 방금 가입한 이메일. 있으면 로그인 폼에 채우고 안내를 보여 준다 */
const signedUpEmail = ref('')
const error = ref('')

watch(
  mode,
  (next, previous) => {
    if (!next) {
      signedUpEmail.value = ''
      step.value = 'choose'
      return
    }
    // 가입을 마치고 로그인으로 넘어온 때만 폼을 바로 보여 준다
    step.value = next === 'login' && signedUpEmail.value ? 'form' : 'choose'
    // 구글 로그인 실패: 백엔드의 errorCode, 콜백 화면이 넘긴 loginError
    if (!previous) {
      const { loginError } = window.history.state as { loginError?: string }
      error.value = loginError || oauthErrorMessage(route.query.errorCode)
    } else error.value = ''
  },
  { immediate: true },
)

function switchTo(auth: 'login' | 'signup') {
  void router.replace({ query: { ...route.query, auth, errorCode: undefined } })
}

function close() {
  if (mode.value) void router.replace({ query: { ...route.query, auth: undefined, errorCode: undefined } })
}

function signedUp(email: string) {
  signedUpEmail.value = email
  switchTo('login')
}
</script>

<template>
  <InfoDialog :open="mode !== null" :title="title" hide-title @close="close">
    <template v-if="mode">
      <h2 class="auth-modal__title">{{ title }}</h2>

      <AuthMethods v-if="step === 'choose'" :mode="mode" :error="error" @select="step = 'form'" />
      <template v-else>
        <button type="button" class="auth-modal__link auth-modal__back" @click="step = 'choose'">← 다른 방법</button>
        <SignupForm v-if="mode === 'signup'" @success="signedUp" />
        <LoginForm
          v-else
          :initial-email="signedUpEmail"
          :notice="signedUpEmail ? '가입이 완료됐어요. 로그인해 주세요.' : ''"
          @success="close"
        />
      </template>

      <p class="auth-modal__footer">
        {{ mode === 'signup' ? '이미 회원인가요?' : '아직 BITE 회원이 아닌가요?' }}
        <button type="button" class="auth-modal__link" @click="switchTo(mode === 'signup' ? 'login' : 'signup')">
          {{ mode === 'signup' ? '로그인' : '가입하기' }}
        </button>
      </p>
    </template>
  </InfoDialog>
</template>

<style scoped>
.auth-modal__title {
  margin: 0 0 var(--space-5);
  font-size: var(--font-size-heading-lg);
  letter-spacing: var(--letter-spacing-tight);
  text-align: center;
}

.auth-modal__link {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-brand);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.auth-modal__back {
  align-self: flex-start;
  color: var(--color-text-sub);
  font-size: var(--font-size-body-sm);
}

.auth-modal__footer {
  margin: var(--space-3) 0 0;
  color: var(--color-text-mute);
  text-align: center;
}
</style>
