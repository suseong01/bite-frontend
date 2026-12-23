<script setup lang="ts">
// FUNC-MYP-002·003 저장한 가게 한 줄. 누르면 가게 상세, 메모를 누르면 메모 편집, `⋯`는 관리 창.
// 디자인 기준: 와이어프레임 `저장 · 웹`/`저장 · 모바일 웹`. 폐업·휴업 표시는 기능 명세, `⋯`는 사용자가 승인한 것.
import { computed } from 'vue'

import RatingStar from '@/shared/components/RatingStar.vue'
import { storeAreaLabel } from '@/shared/utils/regionName'

import type { WishItem } from '../types/myp'

const props = defineProps<{ wish: WishItem }>()
const emit = defineEmits<{ memo: []; manage: [] }>()

const meta = computed(() => {
  const { categoryName, regionName, areaName } = props.wish
  return `${categoryName} · ${storeAreaLabel(regionName, areaName, true)}`
})
</script>

<template>
  <article class="wish-card" :class="{ 'wish-card--closed': wish.status === 'CLOSED' }">
    <span class="wish-card__thumb" aria-hidden="true">
      <img v-if="wish.thumbnailUrl" :src="wish.thumbnailUrl" alt="" loading="lazy" />
    </span>
    <div class="wish-card__body">
      <div class="wish-card__head">
        <RouterLink class="wish-card__name" :to="{ name: 'store-detail', params: { storeId: wish.storeId } }">
          {{ wish.name }}
        </RouterLink>
        <span v-if="wish.status === 'CLOSED'" class="wish-card__status">폐업</span>
        <span v-else-if="wish.status === 'SUSPENDED'" class="wish-card__status">휴업 중</span>
      </div>
      <p class="wish-card__meta">
        <template v-if="wish.weightedScore !== null">
          <RatingStar :value="wish.weightedScore.toFixed(2)" /> ·
        </template>
        {{ meta }}
      </p>
      <button v-if="wish.reason" type="button" class="wish-card__memo" @click="emit('memo')">{{ wish.reason }}</button>
    </div>
    <button type="button" class="wish-card__more" :aria-label="`${wish.name} 관리`" @click="emit('manage')">⋯</button>
  </article>
</template>

<style scoped>
.wish-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-5);
  padding: var(--space-5) 0;
}

.wish-card__thumb {
  flex: none;
  width: var(--size-saved-thumb);
  height: var(--size-saved-thumb);
  overflow: hidden;
  border-radius: var(--radius-md);
  background: var(--color-surface-sub);
}

.wish-card__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.wish-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
  min-width: 0;
}

.wish-card__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

/* 카드 어디를 눌러도 상세로 간다. 메모·관리 버튼은 이 덮개 위에 올린다 */
.wish-card__name {
  font-size: var(--font-size-title-sm);
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  text-decoration: none;
}

.wish-card__name::after {
  position: absolute;
  inset: 0;
  content: '';
}

.wish-card__status {
  padding: 0 var(--space-2);
  border-radius: var(--radius-sm);
  background: var(--color-surface-sub);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-sub);
}

.wish-card__meta {
  margin: 0;
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.wish-card__memo {
  position: relative;
  max-width: 100%;
  padding: 0;
  overflow: hidden;
  border: 0;
  background: transparent;
  font-size: var(--font-size-body-sm);
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

.wish-card__more {
  position: relative;
  flex: none;
  width: var(--size-icon-button);
  height: var(--size-icon-button);
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  font-size: var(--font-size-title);
  color: var(--color-text-sub);
  cursor: pointer;
}

.wish-card__more:hover {
  background: var(--color-surface-sub);
}

.wish-card--closed .wish-card__thumb,
.wish-card--closed .wish-card__body {
  opacity: var(--opacity-closed);
}

@media (max-width: 767px) {
  .wish-card {
    gap: var(--space-4);
    padding: var(--space-4) 0;
  }

  .wish-card__name {
    font-size: var(--font-size-body-lg);
  }

  .wish-card__meta,
  .wish-card__memo {
    font-size: var(--font-size-small);
  }
}
</style>
