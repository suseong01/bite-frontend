<script setup lang="ts">
// 가게 행의 글자 부분: 이름, 별점 (리뷰 수) · 분야 · 지역. 랭킹(S05)과 BITE 100 명단(S06)이 같이 쓴다.
// 이름 옆에 붙는 표시는 slot으로 넣는다.
import { computed } from 'vue'

import type { StoreCard } from '@/shared/types'
import { storeAreaLabel } from '@/shared/utils/regionName'

/** wishError: 저장·해제에 실패한 이유 */
const props = defineProps<{ store: StoreCard; nationwide: boolean; wishError?: string }>()

const score = computed(() => (props.store.weightedScore === null ? '-' : props.store.weightedScore.toFixed(2)))
const statusLabel = computed(() =>
  props.store.status === 'SUSPENDED' ? '휴업 중' : props.store.status === 'CLOSED' ? '폐업' : '',
)
const meta = computed(() =>
  [
    props.store.specialtyName ?? props.store.categoryName,
    storeAreaLabel(props.store.regionName, props.store.areaName, props.nationwide),
    statusLabel.value,
  ]
    .filter(Boolean)
    .join(' · '),
)
</script>

<template>
  <div class="store-row-info">
    <span class="store-row-info__head">
      <RouterLink :to="{ name: 'store-detail', params: { storeId: store.storeId } }" class="store-row-info__name">
        {{ store.name }}
      </RouterLink>
      <slot />
    </span>
    <span class="store-row-info__line">
      <b class="store-row-info__score">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
        </svg>
        {{ score }}
      </b>
      <span>(<span class="store-row-info__count-label">리뷰 </span>{{ store.reviewCount }})</span>
      <span class="store-row-info__meta">· {{ meta }}</span>
    </span>
    <span v-if="wishError" class="store-row-info__error" role="alert">{{ wishError }}</span>
  </div>
</template>

<style scoped>
.store-row-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}

.store-row-info__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.store-row-info__name {
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: var(--font-size-store-name);
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  text-decoration: none;
}

.store-row-info__line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--font-size-store-meta);
  color: var(--color-text-sub);
}

.store-row-info__score {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--font-size-store-score);
  color: var(--color-text);
}

.store-row-info__score svg {
  fill: var(--color-rating);
}

.store-row-info__error {
  font-size: var(--font-size-body-sm);
  color: var(--color-danger);
}

@media (max-width: 767px) {
  .store-row-info {
    gap: var(--space-3);
  }

  /* 늘 한 줄. 뱃지까지 닿으면 끝을 줄인다 */
  .store-row-info__line {
    flex-wrap: nowrap;
    gap: var(--space-1);
    white-space: nowrap;
  }

  .store-row-info__meta {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* 별 그림의 왼쪽 빈 여백만큼 당겨 가게 이름과 줄을 맞춘다 */
  .store-row-info__score svg {
    margin-left: calc(var(--space-1) / -2);
  }
}

/* 좁은 폰(갤럭시 360px 등): 지역 이름이 잘리지 않게 "리뷰" 글자를 뺀다 */
@media (max-width: 379px) {
  .store-row-info__count-label {
    display: none;
  }
}
</style>
