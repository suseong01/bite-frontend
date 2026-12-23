<script setup lang="ts">
// 모바일 하단 고정 바(알약형). 와이어프레임 `하단 고정 바 · 모바일 웹`
import { useRoute } from 'vue-router'

import NavIcon from './NavIcon.vue'
import { isNavActive, navItems } from './navItems'

const route = useRoute()
</script>

<template>
  <nav class="tab-bar" aria-label="주 메뉴">
    <div class="tab-bar__pill">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="tab-bar__item"
        :class="{ 'tab-bar__item--active': isNavActive(item, route.path) }"
        :aria-current="isNavActive(item, route.path) ? 'page' : undefined"
      >
        <span class="tab-bar__icon"><NavIcon :paths="item.iconPaths" /></span>
        <span>{{ item.label }}</span>
      </RouterLink>
    </div>
  </nav>
</template>

<style scoped>
.tab-bar {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 10;
  height: var(--tabbar-height);
  padding: var(--space-3) var(--space-5) calc(var(--space-5) + env(safe-area-inset-bottom, 0px));
}

.tab-bar__pill {
  height: var(--tabbar-pill-height);
  padding: var(--space-1);
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  border-radius: var(--radius-pill);
  background: var(--color-tabbar-bg);
  border: 1px solid var(--color-tabbar-border);
  box-shadow: var(--shadow-tabbar);
  backdrop-filter: saturate(180%) blur(20px);
}

.tab-bar__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  border-radius: var(--radius-full);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-sub);
  text-decoration: none;
}

.tab-bar__item--active {
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  background: var(--color-border-sub);
}

.tab-bar__item--active .tab-bar__icon {
  fill: currentcolor;
}

.tab-bar__icon {
  width: var(--icon-size-tabbar);
  height: var(--icon-size-tabbar);
}
</style>
