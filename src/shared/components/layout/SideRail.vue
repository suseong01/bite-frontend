<script setup lang="ts">
// 웹 사이드바(76px 아이콘 레일). 와이어프레임 `사이드바 · 웹`
import { useRoute } from 'vue-router'

import BrandLogo from './BrandLogo.vue'
import NavIcon from './NavIcon.vue'
import { isNavActive, navItems } from './navItems'

const route = useRoute()
</script>

<template>
  <nav class="side-rail" aria-label="주 메뉴">
    <div class="side-rail__logo"><BrandLogo stacked /></div>
    <RouterLink
      v-for="item in navItems"
      :key="item.to"
      :to="item.to"
      class="side-rail__item"
      :class="{ 'side-rail__item--active': isNavActive(item, route.path) }"
      :aria-current="isNavActive(item, route.path) ? 'page' : undefined"
    >
      <span class="side-rail__icon"><NavIcon :paths="item.iconPaths" /></span>
      <span>{{ item.label }}</span>
    </RouterLink>
  </nav>
</template>

<style scoped>
.side-rail {
  position: sticky;
  top: 0;
  flex: none;
  align-self: flex-start;
  width: var(--sidebar-rail-width);
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--color-surface-mute);
  border-right: 1px solid var(--color-border-sub);
}

.side-rail__logo {
  height: var(--rail-logo-height);
  display: flex;
  align-items: center;
  justify-content: center;
}

.side-rail__item {
  height: var(--sidebar-rail-width);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  font-size: var(--font-size-small);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-sub);
  text-decoration: none;
}

.side-rail__item--active {
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  background: var(--color-border-sub);
}

.side-rail__icon {
  width: var(--icon-size-rail);
  height: var(--icon-size-rail);
}
</style>
