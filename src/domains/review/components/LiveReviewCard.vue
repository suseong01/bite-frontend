<script setup lang="ts">
// FUNC-REVIEW-008 실시간 리뷰 띠의 카드 (API-REVIEW-008 items[] 하나).
// 디자인 기준: 와이어프레임 `메인 · 웹`/`메인 · 모바일 웹`
import { computed } from 'vue'

import RatingStar from '@/shared/components/RatingStar.vue'
import type { ReviewCard } from '@/shared/types'
import { formatTimeAgo } from '@/shared/utils/date'

import ReviewText from './ReviewText.vue'

/** duplicate: 띠를 이어 붙인 복사본. 누를 수는 있지만 키보드 이동에서는 뺀다 */
const props = defineProps<{ review: ReviewCard; now: number; duplicate?: boolean }>()

const photo = computed(() => [...props.review.photos].sort((a, b) => a.sortOrder - b.sortOrder)[0])
</script>

<template>
  <article class="live-card">
    <div class="live-card__head">
      <span class="live-card__avatar" aria-hidden="true">
        <img v-if="review.reviewer.profileImageUrl" :src="review.reviewer.profileImageUrl" alt="" />
        <svg v-else viewBox="0 0 24 24">
          <circle cx="12" cy="8.5" r="4" />
          <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z" />
        </svg>
      </span>
      <b class="live-card__nickname">{{ review.reviewer.nickname }}</b>
      <span class="live-card__time">{{ formatTimeAgo(review.createdAt, now) }}</span>
    </div>
    <div class="live-card__body">
      <img v-if="photo" :src="photo.url" alt="" class="live-card__photo" loading="lazy" />
      <div class="live-card__text">
        <RatingStar class="live-card__rating" :value="review.rating.toFixed(1)" />
        <ReviewText class="live-card__content" :content="review.content" :focusable="!duplicate" />
      </div>
    </div>
    <RouterLink
      :to="{ name: 'store-detail', params: { storeId: review.store.storeId } }"
      class="live-card__store"
      :tabindex="duplicate ? -1 : undefined"
    >
      {{ review.store.name }} ›
    </RouterLink>
  </article>
</template>

<style scoped>
.live-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  width: var(--size-live-card);
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-card);
}

.live-card__head {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.live-card__avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--size-bookmark-button);
  height: var(--size-bookmark-button);
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-surface-sub);
}

.live-card__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.live-card__avatar svg {
  width: 50%;
  height: 50%;
  fill: var(--color-text-mute);
}

.live-card__nickname {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.live-card__time {
  flex: none;
  font-size: var(--font-size-body-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--color-brand);
}

.live-card__body {
  display: flex;
  gap: var(--space-4);
}

.live-card__photo {
  flex: none;
  width: var(--size-live-thumb);
  height: var(--size-live-thumb);
  border-radius: var(--radius-md);
  object-fit: cover;
}

.live-card__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.live-card__rating {
  font-size: var(--font-size-body-sm);
}

.live-card__content {
  font-size: var(--font-size-body);
  line-height: 1.5;
  color: var(--color-text-sub);
}

.live-card__store {
  align-self: flex-start;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  background: var(--color-surface-sub);
  font-size: var(--font-size-body-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-sub);
  text-decoration: none;
}

@media (max-width: 767px) {
  .live-card__avatar {
    width: var(--size-avatar);
    height: var(--size-avatar);
  }
}
</style>
