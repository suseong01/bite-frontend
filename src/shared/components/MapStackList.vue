<script setup lang="ts">
// 지도에서 같은 자리에 겹친 가게들의 목록 (S03, 저장목록 지도). 보드에 없어 사람이 정했다. 자리는 쓰는 화면이 정한다.
import RatingStar from './RatingStar.vue'

defineProps<{ stores: { storeId: number; name: string; score: string; category?: string }[] }>()
defineEmits<{ close: [] }>()
</script>

<template>
  <section class="map-stack" aria-label="이 위치의 가게">
    <div class="map-stack__head">
      <b class="map-stack__title">이 위치의 가게 {{ stores.length }}곳</b>
      <button type="button" class="map-stack__close" aria-label="닫기" @click="$emit('close')">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>
    <ul class="map-stack__list">
      <li v-for="store in stores" :key="store.storeId">
        <RouterLink :to="{ name: 'store-detail', params: { storeId: store.storeId } }" class="map-stack__store">
          <span class="map-stack__name">{{ store.name }}</span>
          <span class="map-stack__meta"><RatingStar :value="store.score" />{{ store.category }}</span>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.map-stack {
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-popover);
  color: var(--color-text);
}

.map-stack__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-3) 0 var(--space-5);
}

.map-stack__title {
  font-size: var(--font-size-title-sm);
}

.map-stack__close {
  display: grid;
  place-items: center;
  width: var(--size-icon-button);
  height: var(--size-icon-button);
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-sub);
  cursor: pointer;
}

.map-stack__close svg {
  width: var(--icon-size-search);
  height: var(--icon-size-search);
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
}

.map-stack__list {
  max-height: calc(5 * var(--size-icon-button));
  margin: 0;
  padding: 0 0 var(--space-3);
  overflow-y: auto;
  overscroll-behavior: contain;
  list-style: none;
}

.map-stack__store {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  min-height: var(--size-icon-button);
  padding: 0 var(--space-5);
  color: inherit;
  text-decoration: none;
}

.map-stack__store:hover {
  background: var(--color-surface-sub);
}

.map-stack__name {
  min-width: 0;
  overflow: hidden;
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-semibold);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.map-stack__meta {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-3);
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

/* 검색바와 아래 시트 사이에 들어가게 줄인다 */
@media (max-width: 767px) {
  .map-stack__list {
    max-height: calc(3 * var(--size-icon-button));
  }
}
</style>
