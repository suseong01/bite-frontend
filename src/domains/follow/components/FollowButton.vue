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
  position: relative;
  flex: none;
  padding: var(--space-1) var(--space-4);
  border: 1px solid var(--color-brand);
  border-radius: var(--radius-full);
  background: var(--color-brand);
  color: var(--color-text-inverse);
  font-size: var(--font-size-small);
  font-weight: var(--font-weight-bold);
  line-height: 1.5;
  cursor: pointer;
}

/* 버튼은 작아도 누르는 영역은 위아래로 넓힌다 */
.follow-button::after {
  position: absolute;
  inset: calc(-1 * var(--space-3)) 0;
  content: '';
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
