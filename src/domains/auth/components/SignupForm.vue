<script setup lang="ts">
// FUNC-AUTH-001 회원가입, FUNC-AUTH-002 중복 확인, API-AUTH-001, 002, 003
import { computed, ref, watch } from 'vue'

import { ApiError } from '@/shared/api'

import { checkEmail, checkNickname, signup } from '../api/authApi'
import PasswordInput from './PasswordInput.vue'
import { useSubmit } from './useSubmit'
import { emailError, newPasswordError, nicknameError } from './validation'

const emit = defineEmits<{ success: [email: string] }>()

const EMAIL_TAKEN = '이미 사용 중인 이메일입니다.'
const NICKNAME_TAKEN = '이미 사용 중인 닉네임입니다.'

const email = ref('')
const password = ref('')
const passwordConfirm = ref('')
const nickname = ref('')
/** 중복 확인을 통과한 값. 입력이 바뀌면 안내가 사라진다 */
const availableEmail = ref('')
const availableNickname = ref('')
const errors = ref({ email: '', password: '', nickname: '' })
const { state, run, reset } = useSubmit()

const matched = computed(() => passwordConfirm.value !== '' && passwordConfirm.value === password.value)
const mismatched = computed(() => passwordConfirm.value !== '' && !matched.value)
const ready = computed(() => email.value.trim() !== '' && nickname.value.trim() !== '' && matched.value)

watch(email, () => (errors.value.email = ''))
watch(password, () => (errors.value.password = ''))
watch(nickname, () => (errors.value.nickname = ''))

// 중복 확인은 안내용이다. 실패해도 막지 않고, 최종 판단은 가입 요청이 한다.
async function verifyEmail() {
  const value = email.value.trim()
  if (!value) return
  errors.value.email = emailError(value)
  if (errors.value.email) return
  const available = await checkEmail(value).catch(() => null)
  if (value !== email.value.trim()) return
  if (available === false) errors.value.email = EMAIL_TAKEN
  else if (available) availableEmail.value = value
}

function verifyPassword() {
  if (password.value) errors.value.password = newPasswordError(password.value, '비밀번호')
}

async function verifyNickname() {
  const value = nickname.value.trim()
  if (!value) return
  errors.value.nickname = nicknameError(value)
  if (errors.value.nickname) return
  const available = await checkNickname(value).catch(() => null)
  if (value !== nickname.value.trim()) return
  if (available === false) errors.value.nickname = NICKNAME_TAKEN
  else if (available) availableNickname.value = value
}

function submit() {
  if (!ready.value) return
  reset()
  errors.value = {
    email: emailError(email.value),
    password: newPasswordError(password.value, '비밀번호'),
    nickname: nicknameError(nickname.value),
  }
  if (Object.values(errors.value).some(Boolean)) return
  void run(async () => {
    try {
      const member = await signup({
        email: email.value.trim(),
        password: password.value,
        nickname: nickname.value.trim(),
      })
      emit('success', member.email)
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === 'EMAIL_DUPLICATE') errors.value.email = caught.message
      else if (caught instanceof ApiError && caught.code === 'NICKNAME_DUPLICATE') {
        errors.value.nickname = caught.message
      } else throw caught
    }
    return ''
  })
}
</script>

<template>
  <form class="auth-form" novalidate @submit.prevent="submit">
    <input
      v-model="email"
      class="auth-form__input"
      type="email"
      autocomplete="email"
      aria-label="아이디(이메일)"
      placeholder="아이디(이메일)"
      maxlength="255"
      :aria-invalid="errors.email !== ''"
      @blur="verifyEmail"
    />
    <p v-if="errors.email" class="auth-form__error" role="alert">{{ errors.email }}</p>
    <p v-else-if="availableEmail && availableEmail === email.trim()" class="auth-form__success" role="status">
      사용할 수 있는 아이디예요.
    </p>
    <input
      v-model="nickname"
      class="auth-form__input"
      autocomplete="nickname"
      aria-label="닉네임"
      placeholder="닉네임 (2~30자)"
      maxlength="30"
      :aria-invalid="errors.nickname !== ''"
      @blur="verifyNickname"
    />
    <p v-if="errors.nickname" class="auth-form__error" role="alert">{{ errors.nickname }}</p>
    <p v-else-if="availableNickname && availableNickname === nickname.trim()" class="auth-form__success" role="status">
      사용할 수 있는 닉네임이에요.
    </p>
    <PasswordInput
      v-model="password"
      label="비밀번호"
      autocomplete="new-password"
      :aria-invalid="errors.password !== ''"
      @blur="verifyPassword"
    />
    <p v-if="errors.password" class="auth-form__error" role="alert">{{ errors.password }}</p>
    <p v-else class="auth-form__hint">영문과 숫자를 포함해 8~64자</p>
    <PasswordInput
      v-model="passwordConfirm"
      label="비밀번호 확인"
      autocomplete="new-password"
      :aria-invalid="mismatched"
    />
    <p v-if="mismatched" class="auth-form__error" role="alert">비밀번호가 일치하지 않아요.</p>
    <p v-else-if="matched" class="auth-form__success" role="status">비밀번호가 일치해요.</p>
    <p v-if="state.failed" class="auth-form__notice" role="alert">{{ state.message }}</p>
    <button type="submit" class="auth-form__submit" :disabled="!ready || state.busy">가입하기</button>
  </form>
</template>

<style scoped src="./auth-form.css"></style>
