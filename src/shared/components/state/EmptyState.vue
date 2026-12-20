<script setup lang="ts">
// 빈 목록 안내. 기본은 가운데 정렬(아이콘 슬롯 + 문구 + 이동 링크), inline이면 한 줄 문구.
// 디자인 기준: 와이어프레임 `팔로우 · 웹`(가운데 정렬), `검색 · 웹`(한 줄)
import type { RouteLocationRaw } from 'vue-router'

defineProps<{ message: string; inline?: boolean; actionLabel?: string; actionTo?: RouteLocationRaw }>()
</script>

<template>
  <div class="empty-state" :class="{ 'empty-state--inline': inline }">
    <slot name="icon" />
    <p class="empty-state__message">{{ message }}</p>
    <RouterLink v-if="actionLabel && actionTo" :to="actionTo" class="empty-state__action">
      {{ actionLabel }}
    </RouterLink>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-9) var(--space-7);
  text-align: center;
}

.empty-state--inline {
  align-items: flex-start;
  padding: var(--space-5) var(--space-3);
  text-align: left;
}

.empty-state__message {
  margin: 0;
  font-size: var(--font-size-body-lg);
  color: var(--color-text-sub);
}

.empty-state__action {
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-bold);
  color: var(--color-brand);
  text-decoration: none;
}
</style>
