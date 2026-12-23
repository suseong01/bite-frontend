<script setup lang="ts">
// FUNC-MYP-001·002 저장 메모 입력 (200자). 상세의 저장 직후와 저장 화면의 메모 수정이 같이 쓴다.
// 와이어프레임에 없는 창이라 사용자가 승인한 모양이다.
import { ref, useId } from 'vue'

import { MEMO_MAX, memoValue } from './wishForm'
import './wish-dialog.css'

const props = defineProps<{ memo: string | null; busy?: boolean; error?: string; secondaryLabel: string }>()
const emit = defineEmits<{ submit: [reason: string | null]; secondary: [] }>()

const id = useId()
const text = ref(props.memo ?? '')
</script>

<template>
  <form class="wish-form" @submit.prevent="emit('submit', memoValue(text))">
    <label class="wish-form__label" :for="id">
      메모
      <span class="wish-form__count">{{ text.length }}/{{ MEMO_MAX }}</span>
    </label>
    <textarea
      :id="id"
      v-model="text"
      class="wish-form__input"
      rows="3"
      :maxlength="MEMO_MAX"
      placeholder="가고 싶은 이유를 적어 두세요"
    />
    <p v-if="error" class="wish-error" role="alert">{{ error }}</p>
    <div class="wish-form__row">
      <button type="button" class="wish-button" :disabled="busy" @click="emit('secondary')">
        {{ secondaryLabel }}
      </button>
      <button type="submit" class="wish-button wish-button--primary" :disabled="busy">저장</button>
    </div>
  </form>
</template>
