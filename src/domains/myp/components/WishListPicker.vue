<script setup lang="ts">
// FUNC-MYP-012 담기 창: 저장한 가게를 담을 목록 고르기 (API-MYP-014·018).
// 와이어프레임에 없는 창이라 사용자가 승인한 모양이다. 응답에 담긴 목록 정보가 없어 "이미 담김"은 표시하지 않는다.
import { EmptyState, ErrorState, LoadingState } from '@/shared/components/state'

import type { WishListSummary } from '../types/myp'
import './wish-dialog.css'

defineProps<{ lists: WishListSummary[] | null; loading: boolean; loadError: string; busy: boolean; error: string }>()
const emit = defineEmits<{ pick: [list: WishListSummary]; create: []; retry: [] }>()
</script>

<template>
  <h2 class="wish-title">목록에 담기</h2>
  <LoadingState v-if="loading && !lists" />
  <ErrorState v-else-if="loadError" :message="loadError" @retry="emit('retry')" />
  <template v-else-if="lists && !lists.length">
    <EmptyState inline message="아직 만든 목록이 없어요" />
    <button type="button" class="wish-button wish-button--primary" @click="emit('create')">새 목록 만들기</button>
  </template>
  <ul v-else class="picker">
    <li v-for="list in lists" :key="list.listId">
      <button type="button" class="picker__item" :disabled="busy" @click="emit('pick', list)">
        <span class="picker__name">{{ list.name }}</span>
        <span class="picker__count">가게 {{ list.storeCount }}곳</span>
      </button>
    </li>
  </ul>
  <p v-if="error" class="wish-error" role="alert">{{ error }}</p>
</template>

<style scoped>
.picker {
  max-height: 50vh;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

.picker__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  width: 100%;
  min-height: var(--control-height-cta);
  padding: var(--space-3) 0;
  border: 0;
  border-bottom: 1px solid var(--color-border-sub);
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.picker__item:disabled {
  cursor: default;
}

.picker__name {
  min-width: 0;
  overflow: hidden;
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-bold);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.picker__count {
  flex: none;
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}
</style>
