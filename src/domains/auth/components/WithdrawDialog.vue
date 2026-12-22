<script setup lang="ts">
// FUNC-AUTH-011 회원 탈퇴 팝업 (API-AUTH-014). 비밀번호가 없는 구글 계정의 재인증(API-AUTH-012)은 아직 없다.
import { ref, watch } from 'vue'

import InfoDialog from '@/shared/components/InfoDialog.vue'

import { withdraw } from '../api/authApi'
import { useSubmit } from './useSubmit'

const props = defineProps<{ open: boolean; hasPassword: boolean }>()
const emit = defineEmits<{ close: []; withdrawn: [] }>()

const password = ref('')
const submit = useSubmit()

watch(
  () => props.open,
  (open) => {
    if (!open) return
    password.value = ''
    submit.reset()
  },
)

function confirm() {
  if (!password.value) return submit.fail('비밀번호를 입력해 주세요.')
  void submit.run(async () => {
    await withdraw({ password: password.value })
    emit('withdrawn')
    return ''
  })
}
</script>

<template>
  <InfoDialog :open="open" title="탈퇴하기" @close="emit('close')">
    <h2 class="dialog-title">탈퇴하기</h2>
    <p class="dialog-form__message">탈퇴하면 되돌릴 수 없어요. 작성한 리뷰와 팔로우 정보는 더 이상 보이지 않아요.</p>
    <form v-if="hasPassword" class="dialog-form" @submit.prevent="confirm">
      <input
        v-model="password"
        class="dialog-form__input"
        type="password"
        autocomplete="current-password"
        aria-label="비밀번호"
        placeholder="비밀번호"
      />
      <button type="submit" class="dialog-form__button dialog-form__button--primary" :disabled="submit.state.busy">
        탈퇴하기
      </button>
      <p v-if="submit.state.message" class="dialog-form__message dialog-form__message--error" role="alert">
        {{ submit.state.message }}
      </p>
    </form>
    <p v-else class="dialog-form__message">구글 계정으로 가입한 회원의 탈퇴는 아직 지원하지 않아요.</p>
  </InfoDialog>
</template>

<style scoped src="./dialog-form.css"></style>
