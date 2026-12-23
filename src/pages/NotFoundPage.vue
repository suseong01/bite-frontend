<script setup lang="ts">
// 없는 주소로 들어왔을 때. 디자인 보드가 없어 문구는 사람이 정했다 (docs/design/README.md)
import { EmptyState } from '@/shared/components/state'
</script>

<template>
  <section class="not-found">
    <EmptyState class="page-container" message="페이지를 찾을 수 없어요" action-label="홈으로 가기" action-to="/" />
  </section>
</template>

<style scoped>
/* 모바일은 다른 화면처럼 회색 바탕이 화면 끝까지 이어진다 */
@media (max-width: 767px) {
  .not-found {
    min-height: calc(100dvh - var(--header-height-mobile));
    margin-bottom: calc(-1 * var(--tabbar-height));
    background: var(--color-surface-sub);
  }
}
</style>
