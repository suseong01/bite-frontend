<script setup lang="ts">
// FUNC-REVIEW-005 리뷰 카드 (API-REVIEW-003 items[] 하나). compact는 가게 상세 홈 탭의 간단형.
// 디자인 기준: 와이어프레임 `가게 상세 · 웹`/`가게 상세 · 모바일 웹`
import { computed } from 'vue'

import RatingStar from '@/shared/components/RatingStar.vue'
import type { ReviewCard } from '@/shared/types'
import { formatDate } from '@/shared/utils/date'

import ReviewText from './ReviewText.vue'

const props = defineProps<{ review: ReviewCard; compact?: boolean }>()

const photos = computed(() => [...props.review.photos].sort((a, b) => a.sortOrder - b.sortOrder))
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

    <div class="review-card__body">
      <ReviewText class="review-card__content" :content="review.content" />
      <div v-if="photos.length" class="review-card__photos">
        <img
          v-for="photo in photos"
          :key="photo.photoId"
          :src="photo.url"
          alt="리뷰 사진"
          class="review-card__photo"
          loading="lazy"
        />
      </div>
    </div>

    <div v-if="!compact" class="review-card__foot">
      <span v-if="review.menus.length" class="review-card__menus" :title="review.menus.join(' · ')">
        먹은 메뉴 <b>{{ review.menus.join(' · ') }}</b>
      </span>
      <!-- TODO: 로그인 화면이 생기면 API-MYP-007·008에 연결한다 -->
      <button type="button" class="review-card__bookmark" disabled>리뷰 북마크</button>
    </div>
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

/* 글 3줄과 사진을 나란히 둔다. 사진이 없어도 높이가 같다 */
.review-card__body {
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);
  min-height: var(--size-my-review-photo);
}

.review-card--compact .review-card__body {
  min-height: var(--size-review-thumb);
}

.review-card__photos {
  display: flex;
  flex: none;
  gap: var(--space-3);
  max-width: 40%;
  overflow-x: auto;
  scrollbar-width: none;
}

.review-card__photo {
  flex: none;
  width: var(--size-my-review-photo);
  height: var(--size-my-review-photo);
  border-radius: var(--radius-sm);
  background: var(--color-surface-sub);
  object-fit: cover;
}

.review-card--compact .review-card__photo {
  width: var(--size-review-thumb);
  height: var(--size-review-thumb);
}

.review-card__foot {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.review-card__menus {
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: var(--font-size-body);
  color: var(--color-text-sub);
}

.review-card:has([aria-expanded='true']) .review-card__menus {
  white-space: normal;
}

.review-card__menus b {
  font-weight: var(--font-weight-semibold);
  color: var(--color-text);
}

.review-card__content {
  flex: 1;
  font-size: var(--font-size-body-lg);
  line-height: 1.65;
  white-space: pre-line;
}

.review-card--compact .review-card__content {
  font-size: var(--font-size-body);
}

.review-card__bookmark {
  flex: none;
  margin-left: auto;
  padding: var(--space-3) 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-body-sm);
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

  .review-card__content {
    font-size: var(--font-size-body);
  }

  .review-card--compact .review-card__content {
    font-size: var(--font-size-body-sm);
  }
}
</style>
