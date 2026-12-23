<script setup lang="ts">
// FUNC-FOLLOW-001 팔로우 버튼 (S14 회원 목록, S04 리뷰 카드)
defineProps<{ nickname: string; on: boolean; busy?: boolean }>()
</script>

<template>
  <button
    type="button"
    class="follow-button"
    :class="{ 'follow-button--on': on }"
    :aria-pressed="on"
    :aria-label="`${nickname} 팔로우`"
    :disabled="busy"
  >
    {{ on ? '팔로잉' : '팔로우' }}
  </button>
</template>

<style scoped>
.follow-button {
  flex: none;
  height: var(--size-chip-height);
  padding: 0 var(--space-5);
  border: 1px solid var(--color-brand);
  border-radius: var(--radius-sm);
  background: var(--color-brand);
  color: var(--color-text-inverse);
  font-size: var(--font-size-body-sm);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.follow-button--on {
  border-color: var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
}

.follow-button:hover {
  filter: var(--filter-hover);
}

.follow-button:disabled {
  cursor: default;
}
</style>
