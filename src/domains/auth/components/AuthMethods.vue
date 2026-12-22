<script setup lang="ts">
// 로그인·가입 방법 선택. FUNC-AUTH-006 구글 로그인(API-AUTH-007)
import { startGoogleLogin } from '../api/authApi'
import { useAuthStore } from '../stores/authStore'

defineProps<{ mode: 'login' | 'signup'; error?: string }>()
defineEmits<{ select: [] }>()

const auth = useAuthStore()

function google() {
  auth.clear()
  startGoogleLogin()
}
</script>

<template>
  <div class="auth-methods">
    <p v-if="error" class="auth-methods__error" role="alert">{{ error }}</p>
    <button type="button" class="auth-methods__button auth-methods__button--bite" @click="$emit('select')">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path
          fill="currentColor"
          d="M3 24c0-8 6.5-14 15.5-14 7 0 12 3.5 14 9.5l5-5.5c.8 3.7 0 7.4-2.7 10.2.2 4.6-5.6 9.8-16 9.8C9.8 34 3 30.2 3 24z"
        />
      </svg>
      {{ mode === 'signup' ? 'BITE로 회원가입' : 'BITE로 로그인' }}
    </button>
    <button type="button" class="auth-methods__button auth-methods__button--google" @click="google">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path
          class="auth-methods__red"
          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        />
        <path
          class="auth-methods__blue"
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        />
        <path
          class="auth-methods__yellow"
          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
        />
        <path
          class="auth-methods__green"
          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
        />
      </svg>
      {{ mode === 'signup' ? 'Google로 회원가입' : 'Google로 로그인' }}
    </button>
  </div>
</template>

<style scoped>
.auth-methods {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.auth-methods__error {
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  background: var(--color-danger-soft);
  font-size: var(--font-size-body-sm);
}

/* 아이콘은 왼쪽에 고정하고 글자는 버튼 가운데에 둔다 */
.auth-methods__button {
  position: relative;
  height: var(--control-height-cta);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font-size: var(--font-size-title-sm);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
}

.auth-methods__button svg {
  position: absolute;
  top: 50%;
  left: var(--space-6);
  width: var(--icon-size-rail);
  height: var(--icon-size-rail);
  transform: translateY(-50%);
}

.auth-methods__button--bite {
  background: var(--color-brand);
  color: var(--color-text-inverse);
}

.auth-methods__button--google {
  border-color: var(--color-border);
  background: var(--color-surface);
}

.auth-methods__button:hover {
  filter: var(--filter-hover);
}

.auth-methods__red {
  fill: var(--color-google-red);
}

.auth-methods__blue {
  fill: var(--color-google-blue);
}

.auth-methods__yellow {
  fill: var(--color-google-yellow);
}

.auth-methods__green {
  fill: var(--color-google-green);
}
</style>
