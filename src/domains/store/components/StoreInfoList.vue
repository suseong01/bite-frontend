<script setup lang="ts">
// FUNC-STORE-008 가게 정보 행 (홈 탭 "정보"와 정보 탭). divided면 행 사이에 선을 긋는다.
// 디자인 기준: 와이어프레임 `가게 상세 · 웹`/`가게 상세 · 모바일 웹`
import type { InfoRow } from './storeDisplay'

defineProps<{ rows: InfoRow[]; divided?: boolean }>()
</script>

<template>
  <dl class="info-list" :class="{ 'info-list--divided': divided }">
    <div v-for="row in rows" :key="row.label" class="info-list__row">
      <dt class="info-list__label">{{ row.label }}</dt>
      <dd class="info-list__value">{{ row.value }}</dd>
    </div>
  </dl>
</template>

<style scoped>
.info-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin: 0;
  font-size: var(--font-size-body-lg);
}

.info-list__row {
  display: flex;
  gap: var(--space-5);
}

.info-list__label {
  flex: none;
  width: var(--size-info-label);
  color: var(--color-text-sub);
}

.info-list__value {
  min-width: 0;
  margin: 0;
  line-height: 1.6;
}

.info-list--divided {
  gap: 0;
}

.info-list--divided .info-list__row {
  padding: var(--space-5) 0;
  border-bottom: 1px solid var(--color-border-sub);
}

@media (max-width: 767px) {
  .info-list {
    font-size: var(--font-size-body);
  }

  .info-list__row {
    gap: var(--space-4);
  }

  .info-list--divided .info-list__row {
    padding: var(--space-4) 0;
  }
}
</style>
