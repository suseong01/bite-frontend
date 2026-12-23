<script setup lang="ts">
// 별 아이콘 + 평점 숫자. 글자 크기는 쓰는 쪽에서 정하고 별은 글자 크기를 따른다.
// 디자인 기준: 와이어프레임 `가게 상세 · 웹`
defineProps<{ value: string }>()
</script>

<template>
  <span class="rating-star">
    <svg class="rating-star__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6-4.9-4.5 6.6-.8z" />
    </svg>
    <span class="rating-star__label">평점</span>
    <span class="rating-star__value">{{ value }}</span>
  </span>
</template>

<style scoped>
.rating-star {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-weight: var(--font-weight-bold);
}

.rating-star__icon {
  width: 1em;
  height: 1em;
  flex: none;
  fill: var(--color-rating);
}

/* 옆 글자와 별이 아니라 숫자를 기준으로 줄을 맞춘다 */
.rating-star__value {
  align-self: baseline;
}

/* 화면에는 보이지 않고 스크린리더만 읽는다 */
.rating-star__label {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
