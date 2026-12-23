<script setup lang="ts">
// FUNC-REVIEW-009 내 리뷰 카드 (API-REVIEW-009 items[] 하나)
// 디자인 기준: 와이어프레임 `내 리뷰 지도 · 웹`/`내 리뷰 지도 · 모바일 웹`
import { computed } from 'vue'

import StarRow from '@/shared/components/StarRow.vue'
import { formatDate } from '@/shared/utils/date'
import { storeAreaLabel } from '@/shared/utils/regionName'

import type { MyReviewItem } from '../types/review'
import ReviewBody from './ReviewBody.vue'

const props = defineProps<{ review: MyReviewItem; selected?: boolean }>()
defineEmits<{ locate: []; remove: [] }>()

const hidden = computed(() => props.review.status === 'HIDDEN')
const storeLink = computed(() => ({ name: 'store-detail', params: { storeId: props.review.store.storeId } }))
const meta = computed(() => {
  const { categoryName, regionName, areaName } = props.review.store
  const date = `${formatDate(props.review.createdAt)} 작성`
  return [categoryName, storeAreaLabel(regionName, areaName, true), date].join(' · ')
})
const locatable = computed(() => props.review.store.lat !== null && props.review.store.lng !== null)
</script>

<template>
  <article class="my-review" :class="{ 'my-review--selected': selected, 'my-review--hidden': hidden }">
    <div class="my-review__head">
      <RouterLink :to="storeLink" class="my-review__store">
        <span class="my-review__name">
          <span class="my-review__name-text">{{ review.store.name }}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </span>
        <span class="my-review__meta">{{ meta }}</span>
      </RouterLink>
      <div class="my-review__icons">
        <button
          type="button"
          class="my-review__icon"
          aria-label="지도에서 보기"
          title="지도에서 보기"
          :disabled="!locatable"
          @click="$emit('locate')"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z" />
            <circle cx="12" cy="9" r="2.5" />
          </svg>
        </button>
        <RouterLink :to="storeLink" class="my-review__icon" aria-label="가게 상세로 이동" title="가게 상세로 이동">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </RouterLink>
      </div>
    </div>
    <div class="my-review__rating-line">
      <StarRow class="my-review__rating" :value="review.rating" />
      <span v-if="hidden" class="my-review__badge">관리자에 의해 숨겨진 리뷰</span>
    </div>
    <ReviewBody class="my-review__body" :review="review" />
    <div class="my-review__actions">
      <!-- TODO: 리뷰 수정 화면(S08)이 생기면 연결한다 -->
      <button type="button" class="my-review__action" disabled>수정</button>
      <button type="button" class="my-review__action my-review__action--remove" @click="$emit('remove')">삭제</button>
    </div>
  </article>
</template>

<style scoped>
.my-review {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: var(--space-4);
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-card);
}

/* 웹: 지도에서 고르면 테두리가 서서히 바뀐다 */
@media (min-width: 768px) {
  .my-review {
    transition:
      border-color var(--duration-hover) var(--ease-out),
      box-shadow var(--duration-hover) var(--ease-out);
  }
}

.my-review--selected {
  border-color: var(--color-brand);
  box-shadow: 0 0 0 1px var(--color-brand);
}

.my-review--hidden {
  background: var(--color-surface-sub);
}

/* 카드 배경과 같은 회색이라 묻히지 않게 한다 */
.my-review--hidden :deep(.review-body__menu) {
  background: var(--color-surface);
}

.my-review--hidden :deep(.review-photos__strip),
.my-review--hidden .my-review__rating {
  filter: grayscale(1);
}

.my-review--hidden .my-review__name,
.my-review--hidden .my-review__body {
  color: var(--color-text-weak);
}

.my-review__rating-line {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.my-review__badge {
  padding: 0 var(--space-3);
  border-radius: var(--radius-sm);
  background: var(--color-text-sub);
  font-size: var(--font-size-small);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-inverse);
}

.my-review__head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--space-3);
}

.my-review__store {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
  color: var(--color-text);
  text-decoration: none;
}

.my-review__name {
  display: flex;
  align-items: center;
  font-size: var(--font-size-title);
  font-weight: var(--font-weight-bold);
}

.my-review__name-text,
.my-review__meta {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.my-review__meta {
  font-size: var(--font-size-small);
  color: var(--color-text-sub);
}

.my-review svg {
  flex: none;
  width: var(--icon-size-search);
  height: var(--icon-size-search);
  fill: none;
  stroke: currentcolor;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.my-review__icons {
  display: flex;
  flex: none;
  gap: var(--space-2);
}

.my-review__icon {
  display: grid;
  place-items: center;
  width: var(--size-filter-pill-height);
  height: var(--size-filter-pill-height);
  padding: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
}

.my-review__icon:disabled {
  border-color: var(--color-border-sub);
  background: var(--color-surface-sub);
  color: var(--color-text-mute);
  cursor: default;
}

.my-review__rating {
  font-size: var(--font-size-body-lg);
}

.my-review__actions {
  display: flex;
  margin-top: auto;
  gap: var(--space-4);
}

.my-review__action {
  padding: var(--space-1) 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
  cursor: pointer;
}

.my-review__action:disabled {
  color: var(--color-text-mute);
  cursor: default;
}

.my-review__action--remove {
  color: var(--color-brand);
}

@media (max-width: 767px) {
  .my-review__name {
    font-size: var(--font-size-title-sm);
  }
}
</style>
