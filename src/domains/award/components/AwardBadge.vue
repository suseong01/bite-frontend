<script setup lang="ts">
// 원형 BITE 100 뱃지. 분야는 금색, 지역(종합)은 어두운 색이다.
// 디자인 기준: 와이어프레임 `BITE 100 선정 · 웹`/`BITE 100 선정 · 모바일 웹`
defineProps<{ label: string; year: number; dark?: boolean; size: 'card' | 'row' }>()
</script>

<template>
  <span
    class="award-badge"
    :class="[`award-badge--${size}`, { 'award-badge--dark': dark }]"
    role="img"
    :aria-label="`BITE 100 ${label} ${year} 뱃지`"
  >
    <span class="award-badge__top">BITE 100</span>
    <span class="award-badge__mid">{{ label }}</span>
    <span class="award-badge__bottom">{{ year }}</span>
  </span>
</template>

<style scoped>
.award-badge {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-surface);
  border-radius: var(--radius-full);
  background: var(--color-badge-bite100);
  box-shadow: 0 0 0 1px var(--color-badge-bite100);
  color: var(--color-text-inverse);
  font-weight: var(--font-weight-bold);
  line-height: 1.1;
  text-align: center;
}

.award-badge--dark {
  background: var(--color-text);
  box-shadow: 0 0 0 1px var(--color-text);
}

.award-badge--row {
  width: var(--size-award-badge);
  height: var(--size-award-badge);
}

.award-badge--card {
  width: var(--size-award-card-badge);
  height: var(--size-award-card-badge);
}

.award-badge__top {
  white-space: nowrap;
}

.award-badge__mid {
  max-width: 82%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.award-badge--row .award-badge__top {
  font-size: var(--font-size-badge-top);
}

.award-badge--row .award-badge__mid {
  font-size: var(--font-size-badge-mid);
}

.award-badge--row .award-badge__bottom {
  font-size: var(--font-size-badge-bottom);
}

.award-badge--card .award-badge__top {
  font-size: var(--font-size-card-badge-top);
}

.award-badge--card .award-badge__mid,
.award-badge--card .award-badge__bottom {
  font-size: var(--font-size-card-badge-text);
}
</style>
