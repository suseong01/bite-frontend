<script setup lang="ts">
// 모바일 하단 고정 바(알약형). 와이어프레임 `하단 고정 바 · 모바일 웹`
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import NavIcon from './NavIcon.vue'
import { isNavActive, navItems } from './navItems'

const route = useRoute()
const activeIndex = computed(() => navItems.findIndex((item) => isNavActive(item, route.path)))

// 지금 보고 있는 메뉴를 다시 누르면 맨 위로 올라간다
function onTap(to: string) {
  if (route.path !== to) return
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' })
}
</script>

<template>
  <nav class="tab-bar" aria-label="주 메뉴">
    <div class="tab-bar__pill">
      <span
        v-if="activeIndex >= 0"
        class="tab-bar__marker"
        :style="{ transform: `translateX(${activeIndex * 100}%)` }"
        aria-hidden="true"
      />
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="tab-bar__item"
        :class="{ 'tab-bar__item--active': isNavActive(item, route.path) }"
        :aria-current="isNavActive(item, route.path) ? 'page' : undefined"
        @click="onTap(item.to)"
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
  padding: 0 var(--space-6) var(--space-tabbar-bottom);
  display: flex;
  align-items: flex-end;
}

.tab-bar__pill {
  position: relative;
  flex: 1;
  height: var(--tabbar-pill-height);
  padding: var(--space-1);
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  border-radius: var(--radius-pill);
  /* 뒤가 비치는 유리 느낌 (사람이 정함) */
  background: var(--gradient-tabbar-glass);
  border: 1px solid var(--color-tabbar-border);
  box-shadow: var(--shadow-tabbar);
  backdrop-filter: saturate(180%) blur(var(--blur-tabbar));
}

/* 고른 메뉴의 배경. 메뉴를 옮기면 미끄러진다 */
.tab-bar__marker {
  position: absolute;
  top: var(--space-1);
  bottom: var(--space-1);
  left: var(--space-1);
  width: calc((100% - 2 * var(--space-1)) / 5);
  border-radius: var(--radius-full);
  background: var(--color-tabbar-marker);
  transition: transform var(--duration-move) var(--ease-in-out);
}

.tab-bar__item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  border-radius: var(--radius-full);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-medium);
  color: var(--color-text); /* 뒤에 사진이 비쳐도 읽히게 진한 색으로 둔다 */
  text-decoration: none;
}

.tab-bar__item--active {
  font-weight: var(--font-weight-bold);
}

.tab-bar__item--active .nav-icon {
  fill: currentcolor;
}

.tab-bar__icon {
  width: var(--icon-size-tabbar);
  height: var(--icon-size-tabbar);
}
</style>
