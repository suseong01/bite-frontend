<script setup lang="ts">
// FUNC-AWARD-002 BITE 100 지역·분야 카드 (API-AWARD-002 items[] 하나)
import AwardBadge from '@/shared/components/AwardBadge.vue'

defineProps<{
  label: string
  badgeLabel: string
  dark: boolean
  count: number
  year: number
  selected: boolean
}>()

defineEmits<{ select: [] }>()
</script>

<template>
  <button
    type="button"
    class="award-card"
    :class="{ 'award-card--on': selected }"
    :aria-pressed="selected"
    @click="$emit('select')"
  >
    <AwardBadge :label="badgeLabel" :year="year" :dark="dark" size="card" />
    <span class="award-card__text">
      <b class="award-card__label">{{ label }}</b>
      <span class="award-card__count">{{ count }}곳</span>
    </span>
  </button>
</template>

<style scoped>
.award-card {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: 2px solid var(--color-border-sub);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
}

.award-card--on {
  border-color: var(--color-brand);
  background: var(--color-brand-soft);
}

.award-card__text {
  display: flex;
  flex-direction: column;
}

.award-card__label {
  font-size: var(--font-size-body-lg);
  white-space: nowrap;
}

.award-card__count {
  font-size: var(--font-size-small);
  color: var(--color-text-sub);
}

@media (max-width: 767px) {
  .award-card__label {
    font-size: var(--font-size-body);
  }
}
</style>
