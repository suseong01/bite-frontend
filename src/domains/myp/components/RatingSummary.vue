<script setup lang="ts">
// FUNC-MYP-011 내 평점 (API-MYP-012). 디자인 기준: 와이어프레임 `MY · 웹`/`MY · 모바일 웹`
import { computed } from 'vue'

import { EmptyState } from '@/shared/components/state'

import type { RatingStats } from '../types/myp'
import { barHeights, calculatedLabel, diffText, RATING_TICKS, ratingPosition } from './ratingChart'

const props = defineProps<{ stats: RatingStats }>()

const bars = computed(() => barHeights(props.stats.distribution))
</script>

<template>
  <EmptyState v-if="stats.myAvg === null" message="아직 집계된 평점이 없어요" />
  <div v-else class="rating-summary">
    <div class="rating-summary__head">
      <div class="rating-summary__score">
        <span class="rating-summary__avg">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6-4.9-4.5 6.6-.8z" />
          </svg>
          {{ stats.myAvg.toFixed(2) }}
        </span>
        <span class="rating-summary__count">리뷰 {{ stats.reviewCount }}개</span>
      </div>
      <p v-if="stats.biteAvg !== null && stats.diff !== null" class="rating-summary__compare">
        BITE 평균 {{ stats.biteAvg.toFixed(1) }}보다<br />
        <b>{{ diffText(stats.diff) }}</b> 주는 편이에요
      </p>
    </div>

    <figure class="rating-summary__chart" aria-label="내가 준 별점 분포, 0.5점 단위">
      <div class="rating-summary__plot">
        <template v-if="stats.biteAvg !== null">
          <span
            class="rating-summary__line rating-summary__line--bite"
            :style="{ left: `${ratingPosition(stats.biteAvg)}%` }"
            aria-hidden="true"
          />
          <span class="rating-summary__tag" :style="{ left: `${ratingPosition(stats.biteAvg)}%` }" aria-hidden="true">
            평균 {{ stats.biteAvg.toFixed(1) }}
          </span>
        </template>
        <span class="rating-summary__line" :style="{ left: `${ratingPosition(stats.myAvg)}%` }" aria-hidden="true" />
        <span
          class="rating-summary__tag rating-summary__tag--mine"
          :style="{ left: `${ratingPosition(stats.myAvg)}%` }"
          aria-hidden="true"
        >
          나 {{ stats.myAvg.toFixed(2) }}
        </span>
        <ul class="rating-summary__bars">
          <li v-for="({ bucket, height, top }, index) in bars" :key="bucket.from">
            <RouterLink
              :to="{ path: '/reviews', query: { ratingMin: bucket.from.toFixed(1), ratingMax: bucket.to.toFixed(1) } }"
              class="rating-summary__bar"
              :class="{ 'rating-summary__bar--top': top }"
              :style="{ height: `${height}%`, '--motion-index': index }"
              :aria-label="`${bucket.from.toFixed(1)}점에서 ${bucket.to.toFixed(1)}점 ${bucket.count}개, 이 구간 리뷰 보기`"
              :title="`${bucket.from.toFixed(1)}점에서 ${bucket.to.toFixed(1)}점 ${bucket.count}개`"
            />
          </li>
        </ul>
      </div>
      <div class="rating-summary__ticks" aria-hidden="true">
        <span v-for="tick in RATING_TICKS" :key="tick" :style="{ left: `${ratingPosition(tick)}%` }">
          {{ tick.toFixed(1) }}
        </span>
      </div>
    </figure>

    <p v-if="stats.calculatedAt" class="rating-summary__date">{{ calculatedLabel(stats.calculatedAt) }}</p>
  </div>
</template>

<style scoped>
.rating-summary {
  display: flex;
  flex-direction: column;
  gap: var(--space-7);
}

.rating-summary__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--space-9);
}

.rating-summary__score {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: var(--space-6);
}

.rating-summary__avg {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--font-size-my-rating);
  font-weight: var(--font-weight-bold);
  line-height: 1;
}

.rating-summary__avg svg {
  width: var(--size-my-rating-star);
  height: var(--size-my-rating-star);
  fill: var(--color-rating);
}

.rating-summary__count {
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.rating-summary__compare {
  margin: 0;
  padding: var(--space-4) var(--space-6);
  border-radius: var(--radius-md);
  background: var(--color-danger-soft);
  font-size: var(--font-size-body);
  line-height: 1.5;
  color: var(--color-compare-text);
}

.rating-summary__chart {
  margin: 0;
  padding: 0 var(--space-3);
}

.rating-summary__plot {
  position: relative;
  height: var(--size-rating-chart);
  padding-top: var(--space-8);
}

.rating-summary__line {
  position: absolute;
  z-index: 1;
  top: 0;
  bottom: 0;
  border-left: 2px solid var(--color-text);
  pointer-events: none;
}

.rating-summary__line--bite {
  border-left: 2px dashed var(--color-text-mute);
}

.rating-summary__tag {
  position: absolute;
  z-index: 2;
  top: 0;
  padding: 0 var(--space-2);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  font-size: var(--font-size-caption);
  color: var(--color-text-sub);
  white-space: nowrap;
}

/* 내 평균 표시는 선의 왼쪽에 붙여 평균 표시와 덜 겹치게 한다 */
.rating-summary__tag--mine {
  transform: translateX(-100%);
  background: var(--color-text);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-inverse);
}

.rating-summary__bars {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: var(--space-2);
  height: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
  box-shadow: inset 0 -1px 0 var(--color-border);
}

.rating-summary__bars li {
  display: flex;
  align-items: flex-end;
  min-height: 0;
}

.rating-summary__bar {
  width: 100%;
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  background: var(--color-chart-bar);
}

.rating-summary__bar--top {
  background: var(--color-brand);
}

/* 웹: 막대가 아래에서 차례로 차오른다 */
@media (min-width: 768px) {
  .rating-summary__bar {
    transform-origin: bottom;
    animation: rating-bar-grow var(--duration-reveal) var(--ease-out) backwards;
    animation-delay: calc(var(--motion-index) * var(--duration-stagger));
  }
}

@keyframes rating-bar-grow {
  from {
    transform: scaleY(0);
  }
}

.rating-summary__ticks {
  position: relative;
  height: var(--space-7);
  font-size: var(--font-size-small);
  color: var(--color-text-sub);
}

.rating-summary__ticks span {
  position: absolute;
  top: var(--space-2);
  transform: translateX(-50%);
}

.rating-summary__date {
  margin: 0;
  text-align: right;
  font-size: var(--font-size-small);
  color: var(--color-text-mute);
}

@media (max-width: 767px) {
  .rating-summary {
    gap: var(--space-6);
  }

  .rating-summary__head {
    gap: var(--space-6);
  }

  .rating-summary__score {
    gap: var(--space-5);
  }

  .rating-summary__compare {
    padding: var(--space-4) var(--space-5);
    font-size: var(--font-size-body-sm);
  }

  .rating-summary__chart {
    padding: 0 var(--space-1);
  }

  .rating-summary__bars {
    gap: var(--space-1);
  }
}
</style>
