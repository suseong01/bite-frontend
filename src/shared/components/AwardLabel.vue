<script setup lang="ts">
// FUNC-AWARD-003 가로형 BITE 100 뱃지. 가게 상세(S04)에서 연도·지역·분야를 글자로 보여 준다. 특화 카테고리는 금색, 지역(종합)은 어두운 색이다.
import { computed } from 'vue'

import { awardIconPath } from './awardBadgeIcons'

const props = defineProps<{
  /** 그림을 고르는 분야 이름 */
  label: string
  /** 뱃지에 쓰는 글자 */
  name: string
  year: number
  dark?: boolean
}>()

const icon = computed(() => awardIconPath(props.label, props.dark))
</script>

<template>
  <span class="award-label" :class="{ 'award-label--dark': dark }">
    <span class="award-label__icon">
      <svg viewBox="0 0 28 28" aria-hidden="true"><path :d="icon" /></svg>
    </span>
    <span class="award-label__text">
      <span class="award-label__title">BITE 100 · {{ year }}</span>
      <span class="award-label__name">{{ name }}</span>
    </span>
  </span>
</template>

<style scoped>
.award-label {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-4) var(--space-1) var(--space-1);
  border: 1px solid currentcolor;
  border-radius: var(--radius-full);
  background: var(--color-surface);
  color: var(--color-badge-bite100);
  font-weight: var(--font-weight-bold);
  line-height: 1.2;
  white-space: nowrap;
}

.award-label--dark {
  color: var(--color-text);
}

.award-label__icon {
  display: grid;
  place-items: center;
  width: var(--size-award-label-icon);
  height: var(--size-award-label-icon);
  border-radius: var(--radius-full);
  background: currentcolor;
}

.award-label__icon svg {
  width: 66%;
  fill: none;
  stroke: var(--color-surface);
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.award-label__text {
  display: flex;
  flex-direction: column;
}

.award-label__title {
  font-size: var(--font-size-caption);
}

.award-label__name {
  font-size: var(--font-size-body-sm);
  color: var(--color-text);
}
</style>
