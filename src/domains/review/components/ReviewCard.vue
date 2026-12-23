<script setup lang="ts">
// FUNC-REVIEW-005 리뷰 카드 (API-REVIEW-003 items[] 하나). compact는 가게 상세 홈 탭의 간단형.
// 디자인 기준: 와이어프레임 `가게 상세 · 웹`/`가게 상세 · 모바일 웹`
import RatingStar from '@/shared/components/RatingStar.vue'
import type { ReviewCard } from '@/shared/types'
import { formatDate } from '@/shared/utils/date'

import ReviewBody from './ReviewBody.vue'

defineProps<{ review: ReviewCard; compact?: boolean }>()
</script>

<template>
  <article class="review-card" :class="{ 'review-card--compact': compact }">
    <div class="review-card__reviewer">
      <span class="review-card__avatar" aria-hidden="true">
        <img v-if="review.reviewer.profileImageUrl" :src="review.reviewer.profileImageUrl" alt="" />
        <svg v-else viewBox="0 0 24 24">
          <circle cx="12" cy="8.5" r="4" />
          <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z" />
        </svg>
      </span>
      <span class="review-card__who">
        <b class="review-card__nickname">{{ review.reviewer.nickname }}</b>
        <span v-if="review.reviewer.expertCategories.length" class="review-card__expert">
          {{ review.reviewer.expertCategories.join(' · ') }}
        </span>
      </span>
    </div>

    <div class="review-card__rating-line">
      <RatingStar class="review-card__rating" :value="review.rating.toFixed(1)" />
      <span class="review-card__date">{{ formatDate(review.createdAt) }}</span>
    </div>

    <ReviewBody :review="review" :compact="compact" />
  </article>
</template>

<style scoped>
.review-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-card);
}

.review-card--compact {
  gap: var(--space-3);
  padding: var(--space-5);
}

.review-card__reviewer {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.review-card__avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--size-avatar);
  height: var(--size-avatar);
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-surface-sub);
}

.review-card__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.review-card__avatar svg {
  width: 50%;
  height: 50%;
  fill: var(--color-text-mute);
}

.review-card--compact .review-card__avatar {
  width: var(--size-avatar-sm);
  height: var(--size-avatar-sm);
}

.review-card__who {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.review-card__nickname {
  font-size: var(--font-size-title);
}

.review-card--compact .review-card__nickname {
  font-size: var(--font-size-title-sm);
}

.review-card__nickname,
.review-card__expert {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.review-card__expert {
  font-size: var(--font-size-body);
  color: var(--color-text-sub);
}

.review-card__rating-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.review-card__rating {
  font-size: var(--font-size-title);
}

.review-card--compact .review-card__rating {
  font-size: var(--font-size-title-sm);
}

.review-card__date {
  font-size: var(--font-size-body);
  color: var(--color-text-sub);
}

@media (max-width: 767px) {
  .review-card {
    padding: var(--space-5);
  }

  .review-card--compact {
    padding: var(--space-4);
  }

  .review-card__nickname {
    font-size: var(--font-size-title-sm);
  }

  .review-card--compact .review-card__nickname {
    font-size: var(--font-size-body-lg);
  }

  .review-card__expert,
  .review-card__date {
    font-size: var(--font-size-body-sm);
  }

  .review-card--compact .review-card__expert,
  .review-card--compact .review-card__date {
    font-size: var(--font-size-small);
  }
}
</style>
