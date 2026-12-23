<script setup lang="ts">
// FUNC-MYP-012 저장 목록 카드
// 디자인 기준: 와이어프레임 `저장 · 웹`/`저장 · 모바일 웹`
import { computed } from 'vue'
import { type RouteLocationRaw, RouterLink } from 'vue-router'

const props = defineProps<{ name: string; storeCount: number; thumbnails?: string[]; to: RouteLocationRaw }>()

const cells = computed(() => Array.from({ length: 4 }, (_, index) => props.thumbnails?.[index] ?? null))
</script>

<template>
  <RouterLink class="list-card" :to="to">
    <span class="list-card__photos" aria-hidden="true">
      <span v-for="(url, index) in cells" :key="index" class="list-card__cell">
        <img v-if="url" :src="url" alt="" loading="lazy" />
      </span>
    </span>
    <span class="list-card__name">{{ name }}</span>
    <span class="list-card__count">가게 {{ storeCount }}곳</span>
  </RouterLink>
</template>

<style scoped>
.list-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
  color: var(--color-text);
  text-decoration: none;
}

.list-card__photos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: repeat(2, minmax(0, 1fr));
  gap: 2px;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  border-radius: var(--radius-md);
}

.list-card__cell {
  overflow: hidden;
  background: var(--color-surface-hover);
}

.list-card__cell img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.list-card__name {
  overflow: hidden;
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-bold);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.list-card__count {
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

@media (max-width: 767px) {
  .list-card {
    gap: var(--space-2);
  }

  .list-card__name {
    font-size: var(--font-size-body-sm);
  }

  .list-card__count {
    font-size: var(--font-size-small);
  }
}
</style>
