<script setup lang="ts">
// 되돌리기 어려운 일을 한 번 더 묻는 팝업 (최근 검색어 전체 삭제, 리뷰 삭제, 목록에서 빼기, 목록 삭제)
import InfoDialog from './InfoDialog.vue'

defineProps<{
  open: boolean
  /** 질문 */
  title: string
  description?: string
  confirmLabel: string
  busy?: boolean
  error?: string
}>()
defineEmits<{ close: []; confirm: [] }>()
</script>

<template>
  <InfoDialog :open="open" :title="title" sheet @close="$emit('close')">
    <p v-if="description" class="confirm__text">{{ description }}</p>
    <p v-if="error" class="confirm__error" role="alert">{{ error }}</p>
    <div class="confirm__row">
      <button type="button" class="confirm__button" :disabled="busy" @click="$emit('close')">취소</button>
      <button type="button" class="confirm__button confirm__button--danger" :disabled="busy" @click="$emit('confirm')">
        {{ confirmLabel }}
      </button>
    </div>
  </InfoDialog>
</template>

<style scoped>
.confirm__text {
  margin: 0;
  font-size: var(--font-size-body-lg);
  line-height: 1.6;
  color: var(--color-text-sub);
}

.confirm__error {
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  background: var(--color-danger-soft);
  font-size: var(--font-size-body-sm);
}

.confirm__row {
  display: flex;
  gap: var(--space-3);
}

.confirm__button {
  flex: 1;
  height: var(--control-height-cta);
  border: 0;
  border-radius: var(--radius-md);
  background: var(--color-surface-sub);
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  cursor: pointer;
}

.confirm__button--danger {
  background: var(--color-danger);
  color: var(--color-text-inverse);
}

.confirm__button:hover:enabled {
  filter: var(--filter-hover);
}

.confirm__button:disabled {
  opacity: 0.5;
  cursor: default;
}
</style>
