<script setup lang="ts">
// 웹 사이드바(76px 아이콘 레일). 와이어프레임 `사이드바 · 웹`
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import BrandLogo from './BrandLogo.vue'
import NavIcon from './NavIcon.vue'
import { isNavActive, navItems } from './navItems'

const route = useRoute()
const activeIndex = computed(() => navItems.findIndex((item) => isNavActive(item, route.path)))
</script>

<template>
  <nav class="side-rail" aria-label="주 메뉴">
    <div class="side-rail__logo"><BrandLogo stacked /></div>
    <span
      v-if="activeIndex >= 0"
      class="side-rail__marker"
      :style="{ transform: `translateY(${activeIndex * 100}%)` }"
      aria-hidden="true"
    />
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

/* 고른 메뉴의 배경. 메뉴를 옮기면 미끄러진다 */
.side-rail__marker {
  position: absolute;
  top: var(--rail-logo-height);
  right: 0;
  left: 0;
  height: var(--sidebar-rail-width);
  background: var(--color-border-sub);
  transition: transform var(--duration-move) var(--ease-in-out);
}

.side-rail__item {
  position: relative;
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
}

.side-rail__icon {
  width: var(--icon-size-rail);
  height: var(--icon-size-rail);
}
</style>
