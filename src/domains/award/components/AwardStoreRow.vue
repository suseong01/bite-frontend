<script setup lang="ts">
// FUNC-AWARD-002, FUNC-AWARD-003 선정 가게 행 (API-AWARD-003 items[] 하나). 가나다순이라 순위 번호가 없다.
// 디자인 기준: 와이어프레임 `BITE 100 선정 · 웹`/`BITE 100 선정 · 모바일 웹`
import { computed } from 'vue'

import { shortRegionName, storeAreaLabel } from '@/shared/utils/regionName'

import type { AwardSelectionItem } from '../types/award'
import AwardBadge from './AwardBadge.vue'

const props = defineProps<{ item: AwardSelectionItem; nationwide: boolean }>()

const store = computed(() => props.item.store)
const score = computed(() => (store.value.weightedScore === null ? '-' : store.value.weightedScore.toFixed(2)))
const statusLabel = computed(() =>
  store.value.status === 'SUSPENDED' ? '휴업 중' : store.value.status === 'CLOSED' ? '폐업' : '',
)
const meta = computed(() =>
  [
    storeAreaLabel(store.value.regionName, store.value.areaName, props.nationwide),
    store.value.specialtyName ?? store.value.categoryName,
    statusLabel.value,
  ]
    .filter(Boolean)
    .join(' · '),
)
// 카드에는 첫 항목(범위가 가장 넓은 것) 하나만 붙인다 (FUNC-AWARD-003).
const badge = computed(() => {
  const award = store.value.badges.bite100[0]
  if (!award) return null
  const overall = award.categoryName === '전체'
  return { label: overall ? shortRegionName(award.regionName) : award.categoryName, year: award.year, dark: overall }
})
</script>

<template>
  <li class="award-row">
    <div class="award-row__body">
      <span class="award-row__head">
        <RouterLink :to="{ name: 'store-detail', params: { storeId: store.storeId } }" class="award-row__name">
          {{ store.name }}
        </RouterLink>
        <span v-if="item.consecutiveYears >= 2" class="award-row__streak">
          {{ item.consecutiveYears }}년 연속 선정
        </span>
      </span>
      <span class="award-row__info">
        <b class="award-row__score">
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6-4.9-4.5 6.6-.8z" />
          </svg>
          {{ score }}
        </b>
        (리뷰 {{ store.reviewCount }}) · {{ meta }}
      </span>
      <img v-if="store.thumbnailUrl" :src="store.thumbnailUrl" alt="" class="award-row__photo" loading="lazy" />
    </div>

    <div class="award-row__side">
      <AwardBadge v-if="badge" v-bind="badge" size="row" />
      <!-- TODO: 저장 API 연동 시 동작 연결. 지금은 그림만 있고 동작하지 않는다 -->
      <button type="button" class="award-row__bookmark" aria-label="가게 저장" aria-pressed="false" disabled>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z" /></svg>
      </button>
    </div>
  </li>
</template>

<style scoped>
.award-row {
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);
  padding: var(--space-5) 0;
  border-top: 1px solid var(--color-border-sub);
}

.award-row__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.award-row__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.award-row__name {
  font-size: var(--font-size-title);
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  text-decoration: none;
}

.award-row__streak {
  padding: 1px var(--space-2);
  border-radius: var(--radius-sm);
  background: var(--color-streak-bg);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-bold);
  color: var(--color-streak-text);
}

.award-row__info {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.award-row__score {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--color-text);
}

.award-row__score svg {
  fill: var(--color-rating);
}

.award-row__photo {
  width: var(--size-award-photo-width);
  height: var(--size-award-photo-height);
  margin-top: var(--space-2);
  border-radius: var(--radius-sm);
  background: var(--color-surface-sub);
  object-fit: cover;
}

.award-row__side {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-1);
}

.award-row__bookmark {
  display: grid;
  place-items: center;
  width: var(--control-height-button);
  height: var(--control-height-button);
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-surface-sub);
  color: var(--color-text-sub);
}

.award-row__bookmark svg {
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linejoin: round;
}

@media (max-width: 767px) {
  .award-row {
    gap: var(--space-3);
    padding: var(--space-4) var(--space-5);
  }

  .award-row__name {
    font-size: var(--font-size-body-lg);
  }

  .award-row__info {
    font-size: var(--font-size-small);
  }
}
</style>
