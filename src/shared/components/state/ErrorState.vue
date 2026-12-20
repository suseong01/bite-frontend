<script setup lang="ts">
// 오류 상태 박스. message에는 API 응답의 message를 그대로 넘긴다. 오류 code별 분기는 화면이 한다.
// 디자인 기준: 와이어프레임 `위치 인증 · 웹`의 실패 박스
withDefaults(defineProps<{ message: string; title?: string; retryLabel?: string }>(), {
  title: undefined,
  retryLabel: '다시 시도',
})

defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="error-state" role="alert">
    <b v-if="title" class="error-state__title">{{ title }}</b>
    <p class="error-state__message">{{ message }}</p>
    <div>
      <button type="button" class="error-state__button" @click="$emit('retry')">{{ retryLabel }}</button>
    </div>
  </div>
</template>

<style scoped>
.error-state {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  border-radius: var(--radius-md);
  background: var(--color-danger-soft);
  color: var(--color-text);
}

.error-state__title {
  font-size: var(--font-size-title-sm);
}

.error-state__message {
  margin: 0;
  font-size: var(--font-size-body);
  line-height: 1.6;
}

.error-state__button {
  height: var(--control-height-button);
  padding: 0 var(--space-5);
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--color-text);
  color: var(--color-text-inverse);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}
</style>
