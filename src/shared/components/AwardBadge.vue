<script setup lang="ts">
// FUNC-AWARD-003 연도 리본이 달린 원형 BITE 100 뱃지. 랭킹(S05)과 선정 화면(S06)에서 쓴다.
// 특화 카테고리는 금색, 지역(종합)은 어두운 색이고 그림도 같은 색을 따른다. 가게 상세(S04)는 AwardLabel을 쓴다.
// 작은 크기(선정 카드, 모바일 행)에서는 이름을 빼고 그림을 키운다. popover(랭킹의 작은 창)는 모바일에서도 이름을 보여 준다. 좌표는 56×66 그림 기준이다.
import { computed } from 'vue'

import { awardIconPath, awardShortLabel } from './awardBadgeIcons'

const props = defineProps<{ label: string; year: number; dark?: boolean; size: 'card' | 'row' | 'popover' }>()

const icon = computed(() => awardIconPath(props.label, props.dark))
const name = computed(() => awardShortLabel(props.label))
const nameSize = computed(() => (name.value.length >= 4 ? 9.5 : 11))
</script>

<template>
  <svg
    class="award-badge"
    :class="[`award-badge--${size}`, { 'award-badge--dark': dark }]"
    viewBox="0 0 56 66"
    role="img"
    :aria-label="`BITE 100 ${label} ${year} 뱃지`"
  >
    <circle class="award-badge__base" cx="28" cy="28" r="27" />
    <g v-if="size !== 'card'" class="award-badge__full">
      <path class="award-badge__icon" :transform="`translate(17.5 ${dark ? 7 : 8.5}) scale(0.75)`" :d="icon" />
      <text class="award-badge__name" x="28" y="38" :font-size="nameSize">{{ name }}</text>
      <text class="award-badge__title" x="28" y="47" font-size="6.5">BITE 100</text>
    </g>
    <g v-if="size !== 'popover'" class="award-badge__compact">
      <path class="award-badge__icon" :transform="`translate(14 ${dark ? 7.5 : 9})`" :d="icon" />
      <text class="award-badge__title" x="28" y="46" font-size="10.5">100</text>
    </g>
    <circle class="award-badge__ring" cx="28" cy="28" r="27" />
    <rect class="award-badge__ribbon" x="9" y="50" width="38" height="15" rx="7.5" />
    <text class="award-badge__year" x="28" y="61.4" font-size="11">{{ year }}</text>
  </svg>
</template>

<style scoped>
.award-badge {
  display: block;
  flex: none;
  color: var(--color-badge-bite100);
  font-weight: var(--font-weight-bold);
  text-anchor: middle;
}

.award-badge--dark {
  color: var(--color-text);
}

.award-badge--row {
  width: var(--size-award-badge);
  height: auto;
}

.award-badge--popover {
  width: var(--size-award-popover-badge);
  height: auto;
}

.award-badge--card {
  width: var(--size-award-card-badge);
  height: auto;
}

.award-badge__base {
  fill: var(--color-surface);
}

.award-badge__title {
  fill: currentcolor;
}

.award-badge__ribbon {
  fill: currentcolor;
  stroke: var(--color-surface);
  stroke-width: 1.5;
}

.award-badge__ring {
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
}

.award-badge__icon {
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.award-badge__name {
  fill: var(--color-text);
}

.award-badge__year {
  fill: var(--color-text-inverse);
}

.award-badge--row .award-badge__compact {
  display: none;
}

@media (max-width: 767px) {
  .award-badge--row .award-badge__full {
    display: none;
  }

  .award-badge--row .award-badge__compact {
    display: inline;
  }
}
</style>
