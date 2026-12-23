<script setup lang="ts">
// 로딩 스켈레톤의 회색 틀 하나. 화면별 모양은 이 틀을 조합해 만든다.
// width·height는 CSS 값이며 화면에서는 토큰 변수로 넘긴다. 예: height="var(--space-8)"
withDefaults(
  defineProps<{
    variant?: 'line' | 'circle' | 'rect'
    width?: string
    height?: string
  }>(),
  { variant: 'line', width: '100%', height: undefined },
)
</script>

<template>
  <span class="skeleton-block" :class="`skeleton-block--${variant}`" :style="{ width, height }" aria-hidden="true" />
</template>

<style scoped>
.skeleton-block {
  display: block;
  overflow: hidden;
  background: var(--color-surface-sub);
}

/* 옅은 빛이 왼쪽에서 오른쪽으로 지나간다 */
.skeleton-block::after {
  content: '';
  display: block;
  height: 100%;
  background: var(--gradient-shimmer);
  transform: translateX(-100%);
  animation: skeleton-shimmer var(--duration-skeleton) ease-in-out infinite;
}

.skeleton-block--line {
  height: var(--space-5);
  border-radius: var(--radius-sm);
}

.skeleton-block--rect {
  height: var(--space-9);
  border-radius: var(--radius-md);
}

.skeleton-block--circle {
  height: var(--space-9);
  border-radius: var(--radius-full);
}

@keyframes skeleton-shimmer {
  to {
    transform: translateX(100%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .skeleton-block::after {
    animation: none;
  }
}
</style>
