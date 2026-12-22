<script setup lang="ts">
// S01 숫자(모바일): 누적 리뷰·등록 가게. 목록 API의 전체 개수만 쓴다. API-REVIEW-007, API-STORE-001
import { computed, onMounted } from 'vue'

import { fetchReviewFeed } from '@/domains/review'
import { fetchStores } from '@/domains/store'
import { ErrorState, SkeletonBlock } from '@/shared/components/state'

import { useLoad } from '../useLoad'

const totals = useLoad(async () => {
  const [reviews, stores] = await Promise.all([fetchReviewFeed({ size: 1 }), fetchStores({ size: 1 })])
  return { reviews: reviews.totalCount, stores: stores.totalCount }
})

const items = computed(() => [
  { label: '누적 리뷰', value: totals.data.value?.reviews, unit: '개' },
  { label: '등록 가게', value: totals.data.value?.stores, unit: '곳' },
])

onMounted(totals.load)
</script>

<template>
  <section class="stats" aria-label="BITE 숫자">
    <ErrorState v-if="totals.error.value" class="stats__error" :message="totals.error.value" @retry="totals.load" />
    <template v-else>
      <div v-for="item in items" :key="item.label" class="stats__item">
        <span class="stats__label">{{ item.label }}</span>
        <SkeletonBlock v-if="totals.loading.value" width="60%" />
        <b v-else class="stats__value">
          {{ item.value?.toLocaleString('ko-KR') }}<span class="stats__unit">{{ item.unit }}</span>
        </b>
      </div>
    </template>
  </section>
</template>

<style scoped>
.stats {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}

.stats__error {
  grid-column: 1 / -1;
}

.stats__item {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-5) var(--space-4);
  border-radius: var(--radius-xl);
  background: var(--color-surface);
}

.stats__label {
  font-size: var(--font-size-small);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-mute);
}

.stats__value {
  font-size: var(--font-size-heading);
}

.stats__unit {
  margin-left: var(--space-1);
  font-size: var(--font-size-small);
  color: var(--color-text-sub);
}
</style>
