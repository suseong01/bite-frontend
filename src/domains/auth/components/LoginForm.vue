<script setup lang="ts">
// FUNC-AUTH-003 로그인, API-AUTH-004
import { computed, ref } from 'vue'

import { login } from '../api/authApi'
import { useAuthStore } from '../stores/authStore'
import PasswordInput from './PasswordInput.vue'
import { useSubmit } from './useSubmit'
import { emailError } from './validation'

const props = defineProps<{
  initialEmail?: string
  /** 처음 보여 줄 안내 (가입 완료) */
  notice?: string
}>()
const emit = defineEmits<{ success: [] }>()

const auth = useAuthStore()
const email = ref(props.initialEmail ?? '')
const password = ref('')
const { state, run, fail } = useSubmit()

const ready = computed(() => email.value.trim() !== '' && password.value !== '')
// 제출해서 새 결과가 생기면 처음 안내는 지운다
const submitted = ref(false)

function submit() {
  if (!ready.value) return
  submitted.value = true
  const invalid = emailError(email.value)
  if (invalid) return fail(invalid)
  void run(async () => {
    auth.setSession(await login({ email: email.value.trim(), password: password.value }))
    emit('success')
    return ''
  })
}
</script>

<template>
  <form class="auth-form" novalidate @submit.prevent="submit">
    <p v-if="notice && !submitted" class="auth-form__notice auth-form__notice--info" role="status">{{ notice }}</p>
    <input
      v-model="email"
      class="auth-form__input"
      type="email"
      autocomplete="email"
      aria-label="아이디(이메일)"
      placeholder="아이디(이메일)"
      maxlength="255"
    />
    <PasswordInput v-model="password" label="비밀번호" autocomplete="current-password" />
    <p v-if="state.failed" class="auth-form__notice" role="alert">{{ state.message }}</p>
    <button type="submit" class="auth-form__submit" :disabled="!ready || state.busy">로그인</button>
  </form>
</template>

<style scoped src="./auth-form.css"></style>
