<script setup lang="ts">
// 당겨서 새로고침 표시. 아이폰에 설치한 앱에서만 나온다 (shared/utils/pullRefresh.ts)
import { useRoute } from 'vue-router'

import { usePullRefresh } from '@/shared/utils/pullRefresh'

const route = useRoute()
const { progress, refreshing } = usePullRefresh(() => route.meta.noPullRefresh === true)
</script>

<template>
  <div
    v-if="progress > 0"
    class="pull-refresh"
    :class="{ 'pull-refresh--ready': progress === 1, 'pull-refresh--refreshing': refreshing }"
    :style="{ '--pull-progress': progress }"
    role="status"
    :aria-label="refreshing ? '새로고침 중' : undefined"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" pathLength="100" :stroke-dasharray="`${progress * 75} 100`" />
    </svg>
  </div>
</template>

<style scoped>
.pull-refresh {
  position: fixed;
  top: env(safe-area-inset-top, 0);
  left: 50%;
  z-index: 20; /* 상단 헤더와 하단 바보다 위 */
  display: grid;
  place-items: center;
  width: var(--control-height-button);
  height: var(--control-height-button);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  box-shadow: var(--shadow-float);
  color: var(--color-text-mute);
  opacity: var(--pull-progress);
  transform: translate(-50%, calc(var(--pull-progress) * var(--space-7)));
  pointer-events: none;
}

.pull-refresh--ready {
  color: var(--color-brand);
}

.pull-refresh svg {
  width: var(--icon-size-tabbar);
  height: var(--icon-size-tabbar);
  fill: none;
  stroke: currentcolor;
  stroke-width: 2.5;
  stroke-linecap: round;
}

.pull-refresh--refreshing svg {
  animation: pull-refresh-spin var(--duration-skeleton) linear infinite;
}

@keyframes pull-refresh-spin {
  to {
    transform: rotate(1turn);
  }
}

@media (prefers-reduced-motion: reduce) {
  .pull-refresh--refreshing svg {
    animation: none;
  }
}
</style>
