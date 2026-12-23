<script setup lang="ts">
// 리뷰 카드의 먹은 메뉴·글·사진. 가게 상세(ReviewCard)와 내 리뷰(MyReviewCard)가 같이 쓴다.
// compact는 가게 상세 홈 탭의 간단형으로, 메뉴 아래에 글을 두고 그 옆에 작은 사진을 둔다.
import { computed } from 'vue'

import type { ReviewCard } from '@/shared/types'

import ReviewPhotos from './ReviewPhotos.vue'
import ReviewText from './ReviewText.vue'

const props = defineProps<{ review: Pick<ReviewCard, 'menus' | 'content' | 'photos'>; compact?: boolean }>()

const photos = computed(() => [...props.review.photos].sort((a, b) => a.sortOrder - b.sortOrder))
</script>

<template>
  <div class="review-body" :class="{ 'review-body--compact': compact }">
    <ul v-if="review.menus.length" class="review-body__menus" aria-label="먹은 메뉴">
      <li v-for="menu in review.menus" :key="menu" class="review-body__menu">{{ menu }}</li>
    </ul>
    <ReviewText v-if="review.content" class="review-body__content" :content="review.content" />
    <ReviewPhotos v-if="photos.length" class="review-body__photos" :photos="photos" :arrows="!compact" />
  </div>
</template>

<style scoped>
.review-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
}

/* 간단형은 글 3줄과 사진을 나란히 둔다. 사진이 없어도 높이가 같다 */
.review-body--compact {
  flex-flow: row wrap;
  align-items: flex-start;
  row-gap: var(--space-3);
  min-height: var(--size-review-thumb);
}

/* 메뉴 카드는 리뷰 작성 화면(MenuInput)과 같은 색이고 여백은 더 작다 */
.review-body__menus {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.review-body--compact .review-body__menus {
  flex-basis: 100%;
}

.review-body__menu {
  min-width: 0;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-sm);
  background: var(--color-surface-sub);
  font-size: var(--font-size-body-sm);
  overflow-wrap: anywhere;
}

.review-body__content {
  font-size: var(--font-size-body-lg);
  line-height: 1.65;
  white-space: pre-line;
}

/* 짧은 글과 사진 사이가 벌어지지 않게 ReviewText가 잡아 둔 4줄 높이를 푼다 */
.review-body:not(.review-body--compact) .review-body__content {
  min-height: 0;
}

.review-body--compact .review-body__content {
  flex: 1;
  font-size: var(--font-size-body);
}

.review-body__photos {
  --review-photo-size: var(--size-photo-slot);
}

.review-body--compact .review-body__photos {
  --review-photo-size: var(--size-review-thumb);

  flex: none;
  max-width: 40%;
}

@media (max-width: 767px) {
  .review-body__content {
    font-size: var(--font-size-body);
  }

  .review-body--compact .review-body__content {
    font-size: var(--font-size-body-sm);
  }
}
</style>
