<script setup lang="ts">
// BITE 로고. 웹 레일은 세로(stacked), 모바일 헤더는 가로로 쓴다.
defineProps<{ stacked?: boolean }>()
</script>

<template>
  <RouterLink to="/" class="brand-logo" :class="{ 'brand-logo--stacked': stacked }" aria-label="BITE 홈">
    <svg class="brand-logo__mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M3 24c0-8 6.5-14 15.5-14 7 0 12 3.5 14 9.5l5-5.5c.8 3.7 0 7.4-2.7 10.2.2 4.6-5.6 9.8-16 9.8C9.8 34 3 30.2 3 24z"
        fill="var(--color-brand)"
      />
      <circle cx="11" cy="21" r="1.8" fill="var(--color-surface)" />
    </svg>
    <span class="brand-logo__text">BITE</span>
  </RouterLink>
</template>

<style scoped>
.brand-logo {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text);
  font-size: var(--font-size-heading);
  font-weight: var(--font-weight-bold);
  letter-spacing: var(--letter-spacing-tight);
  text-decoration: none;
}

.brand-logo__mark {
  width: var(--icon-size-tabbar);
  height: var(--icon-size-tabbar);
}

.brand-logo--stacked {
  flex-direction: column;
  justify-content: center;
  gap: var(--space-1);
  font-size: var(--font-size-body);
}
</style>
