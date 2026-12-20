<script setup lang="ts">
// 로딩 상태 래퍼. 기본은 줄 3개이고, 화면별 모양은 슬롯에 SkeletonBlock을 조합해 넣는다.
import SkeletonBlock from './SkeletonBlock.vue'
</script>

<template>
  <div class="loading-state" role="status" aria-busy="true">
    <span class="loading-state__label">불러오는 중</span>
    <slot>
      <SkeletonBlock />
      <SkeletonBlock />
      <SkeletonBlock width="60%" />
    </slot>
  </div>
</template>

<style scoped>
.loading-state {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

/* 화면에는 보이지 않고 스크린리더만 읽는다 */
.loading-state__label {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
