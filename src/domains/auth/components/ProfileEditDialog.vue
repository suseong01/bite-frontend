<script setup lang="ts">
// FUNC-AUTH-002, 009, 010, 011 회원 정보 수정 팝업. 와이어프레임에 없어 로그인·가입 팝업(S10)의 모양을 따른다.
// 쓰는 API: API-AUTH-003, 010, 011, 015, 016
import { computed, ref, useTemplateRef, watch } from 'vue'

import InfoDialog from '@/shared/components/InfoDialog.vue'

import { changePassword, checkNickname, deleteProfileImage, updateNickname, uploadProfileImage } from '../api/authApi'
import type { Me } from '../types/auth'
import PasswordInput from './PasswordInput.vue'
import ProfileAvatar from './ProfileAvatar.vue'
import { useSubmit } from './useSubmit'
import { newPasswordError, nicknameError } from './validation'

const props = defineProps<{ open: boolean; me: Me }>()
const emit = defineEmits<{ close: []; changed: [patch: Partial<Me>] }>()

const nickname = ref('')
/** 중복 확인을 통과한 닉네임. 입력이 바뀌면 안내가 사라진다 */
const availableNickname = ref('')
const passwordOpen = ref(false)
const currentPassword = ref('')
const newPassword = ref('')
const fileInput = useTemplateRef<HTMLInputElement>('file')

const photo = useSubmit()
const name = useSubmit()
const password = useSubmit()

const nicknameChanged = computed(() => {
  const value = nickname.value.trim()
  return value !== '' && value !== props.me.nickname
})
const passwordReady = computed(
  () => newPassword.value !== '' && (!props.me.hasPassword || currentPassword.value !== ''),
)
const passwordTitle = computed(() => (props.me.hasPassword ? '비밀번호 변경' : '비밀번호 설정'))

watch(
  () => props.open,
  (open) => {
    if (!open) return
    nickname.value = props.me.nickname
    availableNickname.value = ''
    passwordOpen.value = false
    currentPassword.value = ''
    newPassword.value = ''
    photo.reset()
    name.reset()
    password.reset()
  },
)

watch(nickname, () => name.reset())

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

// 중복 확인은 안내용이다. 실패해도 막지 않고, 최종 판단은 저장 요청이 한다.
async function verifyNickname() {
  if (!nicknameChanged.value || name.state.busy) return
  const value = nickname.value.trim()
  const invalid = nicknameError(value)
  if (invalid) return name.fail(invalid)
  const available = await checkNickname(value).catch(() => null)
  // 확인하는 사이에 입력을 바꿨거나 저장을 눌렀으면 버린다
  if (value !== nickname.value.trim() || !nicknameChanged.value || name.state.busy) return
  if (available === false) name.fail('이미 사용 중인 닉네임이에요.')
  else if (available) availableNickname.value = value
}

function saveNickname() {
  if (!nicknameChanged.value) return
  const invalid = nicknameError(nickname.value)
  if (invalid) return name.fail(invalid)
  void name.run(async () => {
    const saved = await updateNickname(nickname.value.trim())
    emit('changed', { nickname: saved.nickname })
    return '닉네임을 저장했어요.'
  })
}

function savePassword() {
  if (!passwordReady.value) return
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
  <InfoDialog :open="open" title="회원 정보 수정" blurred @close="emit('close')">
    <h2 class="edit-title">회원 정보 수정</h2>

    <div class="edit-photo">
      <ProfileAvatar :url="me.profileImageUrl" />
      <div class="edit-photo__actions">
        <button type="button" class="edit-photo__button" :disabled="photo.state.busy" @click="fileInput?.click()">
          {{ me.profileImageUrl ? '사진 변경' : '사진 올리기' }}
        </button>
        <button
          v-if="me.profileImageUrl"
          type="button"
          class="edit-photo__button edit-photo__button--sub"
          :disabled="photo.state.busy"
          @click="removePhoto"
        >
          사진 삭제
        </button>
      </div>
      <input ref="file" type="file" accept="image/jpeg,image/png,image/webp" hidden @change="upload" />
      <p
        v-if="photo.state.message"
        :class="photo.state.failed ? 'auth-form__error' : 'auth-form__success'"
        role="status"
      >
        {{ photo.state.message }}
      </p>
    </div>

    <form class="edit-section" novalidate @submit.prevent="saveNickname">
      <label class="edit-section__label" for="profile-nickname">닉네임</label>
      <div class="edit-section__row">
        <input
          id="profile-nickname"
          v-model="nickname"
          class="auth-form__input"
          autocomplete="nickname"
          placeholder="닉네임 (2~30자)"
          maxlength="30"
          :aria-invalid="name.state.failed"
          @blur="verifyNickname"
        />
        <button
          type="submit"
          class="auth-form__submit edit-section__save"
          :disabled="!nicknameChanged || name.state.busy"
        >
          저장
        </button>
      </div>
      <p v-if="name.state.message" :class="name.state.failed ? 'auth-form__error' : 'auth-form__success'" role="status">
        {{ name.state.message }}
      </p>
      <p v-else-if="nicknameChanged && availableNickname === nickname.trim()" class="auth-form__success" role="status">
        사용할 수 있는 닉네임이에요.
      </p>
    </form>

    <section class="edit-password">
      <button
        type="button"
        class="edit-password__toggle"
        :aria-expanded="passwordOpen"
        @click="passwordOpen = !passwordOpen"
      >
        {{ passwordTitle }}
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      <form v-if="passwordOpen" class="edit-section" novalidate @submit.prevent="savePassword">
        <PasswordInput
          v-if="me.hasPassword"
          v-model="currentPassword"
          label="현재 비밀번호"
          autocomplete="current-password"
        />
        <PasswordInput v-model="newPassword" label="새 비밀번호" autocomplete="new-password" />
        <p
          v-if="password.state.message"
          :class="password.state.failed ? 'auth-form__error' : 'auth-form__success'"
          role="status"
        >
          {{ password.state.message }}
        </p>
        <p v-else class="auth-form__hint">영문과 숫자를 포함해 8~64자</p>
        <button
          type="submit"
          class="auth-form__submit edit-password__save"
          :disabled="!passwordReady || password.state.busy"
        >
          비밀번호 저장
        </button>
      </form>
    </section>
  </InfoDialog>
</template>

<style scoped src="./auth-form.css"></style>
<style scoped>
/* 제목을 닫기 버튼과 같은 줄 가운데에 둔다 */
.edit-title {
  align-self: center;
  margin: calc(-1 * var(--size-icon-button)) 0 0;
  font-size: var(--font-size-title);
  line-height: var(--size-icon-button);
}

.edit-photo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
}

.edit-photo__actions {
  display: flex;
  gap: var(--space-2);
}

.edit-photo__button {
  height: var(--size-chip-height);
  padding: 0 var(--space-4);
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-surface-sub);
  font-size: var(--font-size-body-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text);
  cursor: pointer;
}

.edit-photo__button--sub {
  background: transparent;
  color: var(--color-text-sub);
}

.edit-photo__button:hover:enabled {
  filter: var(--filter-hover);
}

.edit-photo__button--sub:hover:enabled {
  background: var(--color-surface-sub);
  filter: none;
}

.edit-photo__button:disabled {
  opacity: 0.5;
  cursor: default;
}

.edit-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.edit-section__label {
  font-size: var(--font-size-body-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-sub);
}

.edit-section__row {
  display: flex;
  gap: var(--space-3);
}

.edit-section__row .auth-form__input {
  flex: 1;
  min-width: 0;
}

.edit-section__save {
  flex: none;
  width: auto;
  margin-top: 0;
  padding: 0 var(--space-6);
}

.edit-password {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border-sub);
}

.edit-password__toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--size-icon-button);
  padding: 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text);
  cursor: pointer;
}

.edit-password__toggle svg {
  width: var(--icon-size-rail);
  fill: none;
  stroke: var(--color-text-mute);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.edit-password__toggle[aria-expanded='true'] svg {
  transform: rotate(180deg);
}

.edit-password__save {
  margin-top: var(--space-2);
}
</style>
