<script setup lang="ts">
// FUNC-STORE-008 가게 상세 상단: 배지·이름·평점·계산 시각·정보 줄·폐업/휴업 안내. actions 슬롯에 저장·리뷰 쓰기 버튼.
// 디자인 기준: 와이어프레임 `가게 상세 · 웹`/`가게 상세 · 모바일 웹`
import { computed } from 'vue'

import AwardLabel from '@/shared/components/AwardLabel.vue'
import RatingStar from '@/shared/components/RatingStar.vue'
import { bite100Labels } from '@/shared/utils/bite100'
import { formatCalculatedAt, formatDate } from '@/shared/utils/date'

import type { StoreDetailResponse } from '../types/store'
import { badgeLabels, metaLine, scoreText } from './storeDisplay'

const props = defineProps<{ store: StoreDetailResponse }>()

// 랭킹·수상은 글자 배지, BITE 100은 가로형 뱃지로 보여 준다 (FUNC-AWARD-003)
const badges = computed(() => badgeLabels({ ...props.store.badges, bite100: [] }))
const awards = computed(() => bite100Labels(props.store))
</script>

<template>
  <section class="store-summary">
    <div class="store-summary__info">
      <ul v-if="badges.length || awards.length" class="store-summary__badges" aria-label="배지">
        <li v-for="badge in badges" :key="badge.key" class="badge" :class="`badge--${badge.tone}`">
          {{ badge.text }}
        </li>
        <li v-for="award in awards" :key="award.name">
          <AwardLabel v-bind="award" />
        </li>
      </ul>
      <h1 class="store-summary__name">{{ store.name }}</h1>
      <div class="store-summary__score">
        <RatingStar class="store-summary__rating" :value="scoreText(store.score.weightedScore)" />
        <span>평점 · 리뷰 {{ store.score.reviewCount }}</span>
        <span v-if="store.score.calculatedAt" class="store-summary__calculated">
          {{ formatCalculatedAt(store.score.calculatedAt) }}
        </span>
      </div>
      <p class="store-summary__meta">{{ metaLine(store) }}</p>
      <p v-if="store.status === 'SUSPENDED'" class="store-summary__notice">휴업 중</p>
      <p v-else-if="store.status === 'CLOSED'" class="store-summary__notice">
        폐업한 가게예요<template v-if="store.closedAt"> · 폐업일 {{ formatDate(store.closedAt) }}</template>
      </p>
    </div>
    <slot name="actions" />
  </section>
</template>

<style scoped>
.store-summary {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-7);
}

.store-summary__info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0; /* 긴 이름은 이 칸 안에서 줄을 바꾸고 버튼은 늘 오른쪽에 둔다 */
}

.store-summary__badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.badge {
  padding: var(--padding-detail-badge);
  border-radius: var(--radius-sm);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-bold);
}

.badge--ranking {
  background: var(--color-brand-soft);
  color: var(--color-brand-gradient-end);
}

.badge--michelin {
  background: var(--color-badge-michelin);
  color: var(--color-text-inverse);
}

.badge--blueribbon {
  background: var(--color-badge-blueribbon);
  color: var(--color-text-inverse);
}

.store-summary__name {
  margin: 0;
  font-size: var(--font-size-page-title);
  font-weight: var(--font-weight-bold);
  line-height: var(--line-height-page-title);
}

.store-summary__score {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4);
  font-size: var(--font-size-title-sm);
  color: var(--color-text-sub);
}

.store-summary__rating {
  font-size: var(--font-size-heading);
  color: var(--color-text);
}

.store-summary__calculated {
  font-size: var(--font-size-small);
  color: var(--color-text-mute);
}

.store-summary__meta {
  margin: 0;
  font-size: var(--font-size-body-lg);
}

.store-summary__notice {
  align-self: flex-start;
  margin: 0;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-sm);
  background: var(--color-danger-soft);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-bold);
}

@media (max-width: 767px) {
  .store-summary {
    flex-direction: column;
    align-items: stretch;
    gap: var(--space-3);
    margin: 0 var(--space-4);
    padding: var(--space-6) var(--space-5);
    border-radius: var(--radius-xl);
    background: var(--color-surface);
  }

  .store-summary__badges {
    gap: var(--space-2);
  }

  .badge {
    font-size: var(--font-size-body-sm);
  }

  .store-summary__score {
    gap: var(--space-3);
    font-size: var(--font-size-body-sm);
  }

  .store-summary__rating {
    font-size: var(--font-size-title);
  }

  .store-summary__meta {
    font-size: var(--font-size-body);
  }
}
</style>
