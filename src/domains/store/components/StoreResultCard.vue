<script setup lang="ts">
// FUNC-STORE-004 검색 결과의 가게 카드. 디자인 기준: 와이어프레임 `검색 결과 · 웹`/`검색 결과 · 모바일 웹`
// 저장 버튼은 저장 기능(#75)에서 붙인다. 리뷰 한 줄과 사진 여러 장은 API-STORE-001에 없어 대표 사진만 보여 준다.
import { computed } from 'vue'

import RatingStar from '@/shared/components/RatingStar.vue'
import type { StoreCard } from '@/shared/types'
import { pickBite100 } from '@/shared/utils/bite100'
import { storeAreaLabel } from '@/shared/utils/regionName'

import { badgeLabels, distanceText, scoreText } from './storeDisplay'

const props = defineProps<{
  store: StoreCard
  /** 내 주변 목록의 거리(m) */
  distanceM?: number
  /** 지도에서 고른 가게 */
  selected?: boolean
}>()

// FUNC-AWARD-003 카드에는 BITE 100 항목 하나만 보여 준다
const badges = computed(() => {
  const award = pickBite100(props.store)
  return badgeLabels({ ...props.store.badges, bite100: award ? [award] : [] })
})
const meta = computed(() =>
  [
    `리뷰 ${props.store.reviewCount}`,
    storeAreaLabel(props.store.regionName, props.store.areaName, true),
    props.distanceM === undefined ? null : distanceText(props.distanceM),
  ]
    .filter(Boolean)
    .join(' · '),
)
</script>

<template>
  <article class="result-card" :class="{ 'result-card--selected': selected }">
    <div class="result-card__head">
      <RouterLink :to="{ name: 'store-detail', params: { storeId: store.storeId } }" class="result-card__name">
        {{ store.name }}
      </RouterLink>
      <span class="result-card__category">{{ store.specialtyName ?? store.categoryName }}</span>
    </div>
    <ul v-if="badges.length || store.status === 'SUSPENDED'" class="result-card__badges" aria-label="배지">
      <li v-if="store.status === 'SUSPENDED'" class="badge badge--status">휴업 중</li>
      <li v-for="badge in badges" :key="badge.key" class="badge" :class="`badge--${badge.tone}`">{{ badge.text }}</li>
    </ul>
    <p class="result-card__meta">
      <RatingStar class="result-card__score" :value="scoreText(store.weightedScore)" />
      {{ meta }}
    </p>
    <img v-if="store.thumbnailUrl" class="result-card__photo" :src="store.thumbnailUrl" alt="" loading="lazy" />
  </article>
</template>

<style scoped>
.result-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-5);
  border-bottom: 1px solid var(--color-border-sub);
}

/* 웹: 지도에서 고르면 배경이 서서히 바뀐다 */
@media (min-width: 768px) {
  .result-card {
    transition: background-color var(--duration-hover) var(--ease-out);
  }
}

.result-card--selected {
  background: var(--color-surface-mute);
}

.result-card__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-1) var(--space-3);
}

.result-card__name {
  font-size: var(--font-size-title);
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  text-decoration: none;
}

.result-card__name:hover {
  text-decoration: underline;
}

.result-card__category {
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.result-card__badges {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.badge {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-sm);
  font-size: var(--font-size-small);
  font-weight: var(--font-weight-bold);
}

.badge--status {
  background: var(--color-danger-soft);
}

.badge--ranking {
  background: var(--color-brand-soft);
  color: var(--color-brand-gradient-end);
}

.badge--bite100 {
  background: var(--color-badge-bite100);
  color: var(--color-text-inverse);
}

.badge--michelin {
  background: var(--color-badge-michelin);
  color: var(--color-text-inverse);
}

.badge--blueribbon {
  background: var(--color-badge-blueribbon);
  color: var(--color-text-inverse);
}

.result-card__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
  font-size: var(--font-size-body);
  color: var(--color-text-sub);
}

.result-card__score {
  color: var(--color-text);
}

.result-card__photo {
  width: var(--size-result-photo-width);
  height: var(--size-result-photo-height);
  border-radius: var(--radius-sm);
  background: var(--color-surface-sub);
  object-fit: cover;
}

@media (max-width: 767px) {
  .result-card {
    border-bottom: var(--space-3) solid var(--color-surface-sub);
  }

  .badge {
    font-size: var(--font-size-caption);
  }

  .result-card__meta {
    font-size: var(--font-size-body-sm);
  }
}
</style>
