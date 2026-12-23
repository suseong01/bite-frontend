<script setup lang="ts">
// 별 다섯 개 + 점수. 별은 소수점을 버린 개수만큼 채운다. 글자 크기는 쓰는 쪽에서 정한다.
// 디자인 기준: 와이어프레임 `내 리뷰 지도 · 웹`
defineProps<{ value: number }>()
</script>

<template>
  <span class="star-row">
    <span class="star-row__stars" aria-hidden="true"
      >{{ '★'.repeat(Math.floor(value)) }}{{ '☆'.repeat(5 - Math.floor(value)) }}</span
    >
    <b :aria-label="`별점 ${value.toFixed(1)}점`" role="img">{{ value.toFixed(1) }}</b>
  </span>
</template>

<style scoped>
.star-row {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
}

.star-row__stars {
  letter-spacing: 1px;
  color: var(--color-rating);
}
</style>
