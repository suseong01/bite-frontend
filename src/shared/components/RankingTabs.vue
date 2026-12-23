<script setup lang="ts">
// 평점 랭킹(S05) / BITE 100 선정(S06) 상단 탭. 디자인 기준: 와이어프레임 `랭킹 · 웹`/`BITE 100 선정 · 웹`
defineProps<{ current: 'ranking' | 'award' }>()

const TABS = [
  { name: 'ranking', label: '평점 랭킹' },
  { name: 'award', label: 'BITE 100 선정' },
] as const
</script>

<template>
  <nav class="ranking-tabs" aria-label="랭킹 종류">
    <template v-for="tab in TABS" :key="tab.name">
      <span v-if="tab.name === current" class="ranking-tabs__item ranking-tabs__item--on" aria-current="page">
        {{ tab.label }}
      </span>
      <RouterLink v-else :to="{ name: tab.name }" class="ranking-tabs__item">{{ tab.label }}</RouterLink>
    </template>
  </nav>
</template>

<style scoped>
.ranking-tabs {
  display: flex;
  gap: var(--space-6);
  font-size: var(--font-size-body-lg);
}

.ranking-tabs__item {
  padding-bottom: var(--space-2);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-weak);
  text-decoration: none;
}

.ranking-tabs__item--on {
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  box-shadow: var(--shadow-tab-underline);
}

@media (max-width: 767px) {
  .ranking-tabs {
    font-size: var(--font-size-body);
  }
}
</style>
