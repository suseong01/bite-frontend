<script setup lang="ts">
// S01 가로로 넘기는 줄의 이전·다음 버튼. 소개 카드와 트렌드가 같이 쓴다.
defineEmits<{ scroll: [direction: 1 | -1] }>()
</script>

<template>
  <div class="arrows">
    <button type="button" class="arrows__button" aria-label="이전" @click="$emit('scroll', -1)">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
    </button>
    <button type="button" class="arrows__button" aria-label="다음" @click="$emit('scroll', 1)">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
    </button>
  </div>
</template>

<style scoped>
.arrows {
  display: flex;
  gap: var(--space-3);
}

.arrows__button {
  display: grid;
  place-items: center;
  width: var(--size-arrow-button);
  height: var(--size-arrow-button);
  padding: 0;
  border: 1px solid var(--color-border-sub);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  cursor: pointer;
}

.arrows__button:hover {
  background: var(--color-surface-sub);
}

.arrows__button svg {
  width: var(--icon-size-search);
  height: var(--icon-size-search);
  fill: none;
  stroke: var(--color-text);
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
