<script setup lang="ts">
// 모바일 상단 헤더: 높이 48px, 로고만. 와이어프레임 `메인 · 모바일 웹` 헤더
import BrandLogo from './BrandLogo.vue'
</script>

<template>
  <header class="mobile-header"><BrandLogo /></header>
</template>

<style scoped>
.mobile-header {
  height: var(--header-height-mobile);
  padding: 0 var(--space-6);
  display: flex;
  align-items: center;
}
</style>
