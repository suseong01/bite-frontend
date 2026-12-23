<script setup lang="ts">
// 모바일 상단 헤더: 스크롤해도 위에 붙어 있고 뒤가 비친다(사람이 정함). 높이 48px, 로고와 검색바(S02로 이동)를 한 줄에 둔다. 보드는 로고만 있고 검색바가 아래 줄이다(사람이 정함)
import BrandLogo from './BrandLogo.vue'
</script>

<template>
  <header class="mobile-header">
    <BrandLogo />
    <RouterLink to="/search" class="mobile-header__search">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      가게 이름으로 검색
    </RouterLink>
  </header>
</template>

<style scoped>
.mobile-header {
  position: sticky;
  top: 0;
  z-index: 6;
  height: var(--header-height-mobile);
  padding: 0 var(--page-gutter);
  display: flex;
  align-items: center;
  gap: var(--space-4);
  background: var(--color-header-glass);
  backdrop-filter: saturate(180%) blur(var(--blur-tabbar));
}

.mobile-header__search {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
  height: var(--control-height-button);
  padding: 0 var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text-mute);
  text-decoration: none;
}

.mobile-header__search svg {
  flex: none;
  width: var(--icon-size-search);
  height: var(--icon-size-search);
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
}
</style>
