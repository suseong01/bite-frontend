<script setup lang="ts">
// FUNC-MYP-012 저장목록 지도의 가게 카드. 이름을 누르면 지도 핀을 강조한다.
// 디자인 기준: 와이어프레임 `저장목록 지도 · 웹`/`저장목록 지도 · 모바일 웹`. "빼기"·`⋯`는 사용자가 승인한 것.
// "전체 저장"(manageable)은 빼기 대신 저장 관리 창을 연다.
import { computed } from 'vue'

import RatingStar from '@/shared/components/RatingStar.vue'
import { storeAreaLabel } from '@/shared/utils/regionName'

import type { WishMapStore } from '../types/myp'

const props = defineProps<{ store: WishMapStore; selected?: boolean; manageable?: boolean }>()
const emit = defineEmits<{ select: []; remove: []; manage: [] }>()

const area = computed(() => storeAreaLabel(props.store.regionName, props.store.areaName, true))
const detail = computed(() => ({ name: 'store-detail', params: { storeId: props.store.storeId } }))
</script>

<template>
  <article
    class="list-store"
    :class="{ 'list-store--selected': selected, 'list-store--closed': store.status === 'CLOSED' }"
  >
    <span class="list-store__thumb" aria-hidden="true">
      <img v-if="store.thumbnailUrl" :src="store.thumbnailUrl" alt="" loading="lazy" />
    </span>
    <div class="list-store__body">
      <div class="list-store__head">
        <button type="button" class="list-store__name" :aria-pressed="selected" @click="emit('select')">
          {{ store.name }}
        </button>
        <span class="list-store__tag">{{ store.categoryName }}</span>
        <span v-if="store.status === 'CLOSED'" class="list-store__tag">폐업</span>
        <span v-else-if="store.status === 'SUSPENDED'" class="list-store__tag">휴업 중</span>
      </div>
      <p class="list-store__meta">
        <template v-if="store.weightedScore !== null">
          <RatingStar :value="store.weightedScore.toFixed(2)" /> ·
        </template>
        {{ area }}
      </p>
      <p v-if="store.reason" class="list-store__memo">{{ store.reason }}</p>
      <div class="list-store__actions">
        <RouterLink class="list-store__detail-text" :to="detail">가게 상세 ›</RouterLink>
        <button
          v-if="manageable"
          type="button"
          class="list-store__manage"
          :aria-label="`${store.name} 관리`"
          @click="emit('manage')"
        >
          ⋯
        </button>
        <button v-else type="button" class="list-store__remove" @click="emit('remove')">빼기</button>
      </div>
    </div>
    <RouterLink class="list-store__detail-icon" :to="detail" aria-label="가게 상세">›</RouterLink>
  </article>
</template>

<style scoped>
.list-store {
  display: flex;
  gap: var(--space-4);
  padding: var(--space-5);
  border: 2px solid var(--color-border-sub);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

/* 웹: 지도에서 고르면 배경이 서서히 바뀐다 */
@media (min-width: 768px) {
  .list-store {
    transition: background-color var(--duration-hover) var(--ease-out);
  }
}

.list-store--selected {
  border-color: var(--color-text);
}

.list-store__thumb {
  flex: none;
  width: var(--size-list-store-thumb);
  height: var(--size-list-store-thumb);
  overflow: hidden;
  border-radius: var(--radius-store-photo);
  background: var(--color-surface-sub);
}

.list-store__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.list-store__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
  min-width: 0;
}

.list-store__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.list-store__name {
  padding: 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-title-sm);
  font-weight: var(--font-weight-bold);
  text-align: left;
  cursor: pointer;
}

.list-store__tag {
  padding: 0 var(--space-2);
  border-radius: var(--radius-sm);
  background: var(--color-surface-sub);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-medium);
}

.list-store__meta,
.list-store__memo {
  margin: 0;
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.list-store__memo {
  color: var(--color-text);
  overflow-wrap: anywhere;
}

.list-store__actions {
  display: flex;
  align-items: center;
  gap: var(--space-5);
}

.list-store__detail-text,
.list-store__remove {
  padding: var(--space-1) 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-small);
  font-weight: var(--font-weight-bold);
  text-decoration: none;
  cursor: pointer;
}

.list-store__detail-text {
  color: var(--color-brand);
}

.list-store__remove {
  color: var(--color-text-sub);
}

.list-store__manage {
  min-width: var(--size-icon-button);
  height: var(--space-8);
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-surface-sub);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.list-store__detail-icon {
  display: none;
}

.list-store--closed .list-store__thumb,
.list-store--closed .list-store__head,
.list-store--closed .list-store__meta {
  opacity: var(--opacity-closed);
}

@media (max-width: 767px) {
  .list-store {
    padding: var(--space-4);
  }

  .list-store__name {
    font-size: var(--font-size-body-lg);
  }

  .list-store__meta,
  .list-store__memo {
    font-size: var(--font-size-small);
  }

  /* 모바일 보드는 상세 이동이 오른쪽 화살표다 */
  .list-store__detail-text {
    display: none;
  }

  .list-store__detail-icon {
    display: grid;
    flex: none;
    align-self: center;
    place-items: center;
    width: var(--space-8);
    height: var(--size-icon-button);
    font-size: var(--font-size-heading);
    color: var(--color-text-sub);
    text-decoration: none;
  }
}
</style>
