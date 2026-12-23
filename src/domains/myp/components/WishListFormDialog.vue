<script setup lang="ts">
// FUNC-MYP-012 새 목록 만들기·목록 편집 창 (이름 30자, 메모 200자). 편집일 때는 목록 삭제도 여기서 한다.
// 와이어프레임에 없는 창이라 사용자가 승인한 모양이다.
import { ref, useId, watch } from 'vue'

import InfoDialog from '@/shared/components/InfoDialog.vue'

import type { WishListCreateRequest } from '../types/myp'
import { LIST_NAME_MAX, listValues, MEMO_MAX } from './wishForm'
import './wish-dialog.css'

const props = defineProps<{
  open: boolean
  title: string
  initial?: WishListCreateRequest
  busy?: boolean
  error?: string
  deletable?: boolean
}>()
const emit = defineEmits<{ close: []; submit: [values: WishListCreateRequest]; delete: [] }>()

const id = useId()
const name = ref('')
const memo = ref('')
const confirming = ref(false)

watch(
  () => props.open,
  (open) => {
    if (!open) return
    name.value = props.initial?.name ?? ''
    memo.value = props.initial?.memo ?? ''
    confirming.value = false
  },
  { immediate: true },
)
</script>

<template>
  <InfoDialog :open="open" :title="title" @close="emit('close')">
    <template v-if="confirming">
      <h2 class="wish-title">목록을 삭제할까요?</h2>
      <p>저장한 가게는 남아요</p>
      <p v-if="error" class="wish-error" role="alert">{{ error }}</p>
      <div class="wish-form__row">
        <button type="button" class="wish-button" :disabled="busy" @click="confirming = false">취소</button>
        <button type="button" class="wish-button wish-button--primary" :disabled="busy" @click="emit('delete')">
          삭제
        </button>
      </div>
    </template>
    <template v-else>
      <h2 class="wish-title">{{ title }}</h2>
      <form class="wish-form" @submit.prevent="emit('submit', listValues(name, memo))">
        <label class="wish-form__label" :for="`${id}-name`">
          이름
          <span class="wish-form__count">{{ name.length }}/{{ LIST_NAME_MAX }}</span>
        </label>
        <input :id="`${id}-name`" v-model="name" class="wish-form__input" :maxlength="LIST_NAME_MAX" />
        <label class="wish-form__label" :for="`${id}-memo`">
          메모
          <span class="wish-form__count">{{ memo.length }}/{{ MEMO_MAX }}</span>
        </label>
        <textarea :id="`${id}-memo`" v-model="memo" class="wish-form__input" rows="3" :maxlength="MEMO_MAX" />
        <p v-if="error" class="wish-error" role="alert">{{ error }}</p>
        <div class="wish-form__row">
          <button
            v-if="deletable"
            type="button"
            class="wish-button list-form__delete"
            :disabled="busy"
            @click="confirming = true"
          >
            목록 삭제
          </button>
          <button type="submit" class="wish-button wish-button--primary" :disabled="busy || !name.trim()">저장</button>
        </div>
      </form>
    </template>
  </InfoDialog>
</template>

<style scoped>
.list-form__delete {
  margin-right: auto;
}
</style>
