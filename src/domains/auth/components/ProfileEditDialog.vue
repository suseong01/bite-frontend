<script setup lang="ts">
// FUNC-AUTH-002, 009, 010, 011 회원 정보 수정 팝업
// 쓰는 API: API-AUTH-003, 010, 011, 015, 016
import { ref, useTemplateRef, watch } from 'vue'

import { ApiError } from '@/shared/api'
import InfoDialog from '@/shared/components/InfoDialog.vue'

import { changePassword, checkNickname, deleteProfileImage, updateNickname, uploadProfileImage } from '../api/authApi'
import { useSubmit } from './useSubmit'
import { newPasswordError, nicknameError } from './validation'
import type { Me } from '../types/auth'

const props = defineProps<{ open: boolean; me: Me }>()
const emit = defineEmits<{ close: []; changed: [patch: Partial<Me>] }>()

const nickname = ref('')
const currentPassword = ref('')
const newPassword = ref('')
const fileInput = useTemplateRef<HTMLInputElement>('file')

const photo = useSubmit()
const name = useSubmit()
const password = useSubmit()

watch(
  () => props.open,
  (open) => {
    if (!open) return
    nickname.value = props.me.nickname
    currentPassword.value = ''
    newPassword.value = ''
    photo.reset()
    name.reset()
    password.reset()
  },
)

function upload(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  void photo.run(async () => {
    const { profileImageUrl } = await uploadProfileImage(file)
    emit('changed', { profileImageUrl })
    return '사진을 바꿨어요.'
  })
  // 같은 파일을 다시 골라도 change가 나도록 비운다
  if (fileInput.value) fileInput.value.value = ''
}

function removePhoto() {
  void photo.run(async () => {
    await deleteProfileImage()
    emit('changed', { profileImageUrl: null })
    return '사진을 삭제했어요.'
  })
}

function check() {
  const invalid = nicknameError(nickname.value)
  if (invalid) return name.fail(invalid)
  void name.run(async () => {
    const available = await checkNickname(nickname.value.trim())
    if (!available) throw new ApiError('NICKNAME_DUPLICATE', '이미 사용 중인 닉네임이에요.')
    return '사용할 수 있는 닉네임이에요.'
  })
}

function saveNickname() {
  const invalid = nicknameError(nickname.value)
  if (invalid) return name.fail(invalid)
  void name.run(async () => {
    const saved = await updateNickname(nickname.value.trim())
    emit('changed', { nickname: saved.nickname })
    return '닉네임을 저장했어요.'
  })
}

function savePassword() {
  if (props.me.hasPassword && !currentPassword.value) return password.fail('현재 비밀번호를 입력해 주세요.')
  const invalid = newPasswordError(newPassword.value)
  if (invalid) return password.fail(invalid)
  void password.run(async () => {
    await changePassword({
      currentPassword: props.me.hasPassword ? currentPassword.value : undefined,
      newPassword: newPassword.value,
    })
    currentPassword.value = ''
    newPassword.value = ''
    emit('changed', { hasPassword: true })
    return '비밀번호를 저장했어요.'
  })
}
</script>

<template>
  <InfoDialog :open="open" title="회원 정보 수정" @close="emit('close')">
    <h2 class="dialog-title">회원 정보 수정</h2>

    <div class="dialog-form">
      <span class="dialog-form__label">프로필 사진</span>
      <div class="dialog-form__row">
        <button type="button" class="dialog-form__button" :disabled="photo.state.busy" @click="fileInput?.click()">
          사진 올리기
        </button>
        <button
          v-if="me.profileImageUrl"
          type="button"
          class="dialog-form__button"
          :disabled="photo.state.busy"
          @click="removePhoto"
        >
          사진 삭제
        </button>
        <input ref="file" type="file" accept="image/jpeg,image/png,image/webp" hidden @change="upload" />
      </div>
      <p
        v-if="photo.state.message"
        class="dialog-form__message"
        :class="{ 'dialog-form__message--error': photo.state.failed }"
        role="status"
      >
        {{ photo.state.message }}
      </p>
    </div>

    <form class="dialog-form" @submit.prevent="saveNickname">
      <label class="dialog-form__label" for="profile-nickname">닉네임</label>
      <div class="dialog-form__row">
        <input id="profile-nickname" v-model="nickname" class="dialog-form__input" maxlength="30" />
        <button type="button" class="dialog-form__button" :disabled="name.state.busy" @click="check">중복 확인</button>
        <button type="submit" class="dialog-form__button dialog-form__button--primary" :disabled="name.state.busy">
          저장
        </button>
      </div>
      <p
        v-if="name.state.message"
        class="dialog-form__message"
        :class="{ 'dialog-form__message--error': name.state.failed }"
        role="status"
      >
        {{ name.state.message }}
      </p>
    </form>

    <form class="dialog-form" @submit.prevent="savePassword">
      <span class="dialog-form__label">{{ me.hasPassword ? '비밀번호 변경' : '비밀번호 설정' }}</span>
      <input
        v-if="me.hasPassword"
        v-model="currentPassword"
        class="dialog-form__input"
        type="password"
        autocomplete="current-password"
        aria-label="현재 비밀번호"
        placeholder="현재 비밀번호"
      />
      <input
        v-model="newPassword"
        class="dialog-form__input"
        type="password"
        autocomplete="new-password"
        aria-label="새 비밀번호"
        placeholder="새 비밀번호 (영문·숫자 8~64자)"
      />
      <button type="submit" class="dialog-form__button dialog-form__button--primary" :disabled="password.state.busy">
        비밀번호 저장
      </button>
      <p
        v-if="password.state.message"
        class="dialog-form__message"
        :class="{ 'dialog-form__message--error': password.state.failed }"
        role="status"
      >
        {{ password.state.message }}
      </p>
    </form>
  </InfoDialog>
</template>

<style scoped src="./dialog-form.css"></style>
