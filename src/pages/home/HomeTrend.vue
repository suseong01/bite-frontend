<script setup lang="ts">
// S01 현재 트렌드 Top 10 (FUNC-RANKING-010). API-RANKING-002
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'

import { fetchRankingTrend, type TrendItem } from '@/domains/ranking'
import RatingStar from '@/shared/components/RatingStar.vue'
import PhotoCredit from '@/shared/components/PhotoCredit.vue'
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from '@/shared/components/state'
import { useDragScroll } from '@/shared/utils/dragScroll'
import { hasTourPhoto } from '@/shared/utils/photoSource'
import { storeAreaLabel } from '@/shared/utils/regionName'

import { moveOf, scoreText } from './homeView'
import ScrollArrows from './ScrollArrows.vue'
import { useLoad } from '../useLoad'

const props = defineProps<{ regionId: number; regionLabel: string }>()

const trend = useLoad(() => fetchRankingTrend({ regionId: props.regionId }))
/** 모바일에서 뒤집은 카드의 가게 ID */
const flipped = ref(new Set<number>())

const items = computed(() => trend.data.value?.items ?? [])
const nationwide = computed(() => trend.data.value?.region.regionId === 1)

const list = useTemplateRef<HTMLElement>('list')
const drag = useDragScroll(list)

function areaOf({ store }: TrendItem): string {
  return storeAreaLabel(store.regionName, store.areaName, nationwide.value)
}

function metaOf(item: TrendItem): string {
  return `${item.store.specialtyName ?? item.store.categoryName} · ${areaOf(item)}`
}

function flip(storeId: number) {
  if (!flipped.value.delete(storeId)) flipped.value.add(storeId)
}

watch(
  () => props.regionId,
  () => {
    flipped.value.clear()
    trend.load()
  },
)
onMounted(trend.load)
</script>

<template>
  <section class="trend" aria-labelledby="home-trend-title">
    <div class="trend__head">
      <h2 id="home-trend-title" class="trend__title">{{ regionLabel }} 현재 트렌드 Top 10</h2>
      <ScrollArrows v-if="items.length" class="trend__arrows" @scroll="drag.scrollByCard" />
    </div>

    <ErrorState v-if="trend.error.value" :message="trend.error.value" @retry="trend.load" />
    <LoadingState v-else-if="trend.loading.value">
      <SkeletonBlock variant="rect" height="var(--size-trend-height)" />
    </LoadingState>
    <EmptyState v-else-if="!items.length" message="최근 7일 동안 새 리뷰가 달린 가게가 아직 없어요" />
    <template v-else>
      <ol
        ref="list"
        class="trend__list"
        :class="{ 'trend__list--dragging': drag.dragging.value }"
        @pointerdown="drag.onPointerDown"
        @pointermove="drag.onPointerMove"
        @pointerup="drag.onPointerEnd"
        @pointercancel="drag.onPointerEnd"
        @click.capture="drag.onClick"
        @dragstart.prevent
      >
        <li v-for="item in items" :key="item.store.storeId" class="card">
          <div class="card__photo" :class="{ 'card__photo--flipped': flipped.has(item.store.storeId) }">
            <div class="card__inner">
              <span class="card__front">
                <img v-if="item.store.thumbnailUrl" :src="item.store.thumbnailUrl" alt="" loading="lazy" />
                <span class="card__number">{{ item.rank }}</span>
                <svg class="card__flip-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 12a8 8 0 0 1 13.7-5.6L20 9M20 4v5h-5M20 12a8 8 0 0 1-13.7 5.6L4 15M4 20v-5h5" />
                </svg>
              </span>
              <span class="card__back">
                <RatingStar class="card__score" :value="scoreText(item.store.weightedScore)" />
                <span>{{ metaOf(item) }}</span>
              </span>
            </div>
            <RouterLink
              :to="{ name: 'store-detail', params: { storeId: item.store.storeId } }"
              class="card__cover card__cover--link"
              :aria-label="`${item.rank}위 ${item.store.name}`"
            />
            <button
              type="button"
              class="card__cover card__cover--flip"
              :aria-pressed="flipped.has(item.store.storeId)"
              :aria-label="`${item.store.name} 카드 뒤집기`"
              @click="flip(item.store.storeId)"
            />
            <span v-if="moveOf(item)" class="card__move" :class="`card__move--${moveOf(item)!.kind}`">
              {{ moveOf(item)!.text }}
            </span>
          </div>
          <RouterLink :to="{ name: 'store-detail', params: { storeId: item.store.storeId } }" class="card__name">
            {{ item.store.name }}
          </RouterLink>
          <span class="card__meta card__meta--web">{{ metaOf(item) }}</span>
          <span class="card__meta card__meta--mobile">{{ areaOf(item) }}</span>
        </li>
      </ol>
      <PhotoCredit v-if="hasTourPhoto(items.map((item) => item.store))" some />
    </template>
  </section>
</template>

<style scoped>
.trend {
  display: flex;
  flex-direction: column;
  gap: var(--space-7);
  min-width: 0;
}

.trend__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
}

.trend__title {
  margin: 0;
  font-size: var(--font-size-section);
  letter-spacing: var(--letter-spacing-tight);
}

/* 카드 줄은 상자 양 끝까지 쓰고, 첫 카드만 제목 선에 맞춘다 */
.trend__list {
  display: flex;
  gap: var(--space-1);
  margin: 0 calc(-1 * var(--space-8));
  padding: var(--space-1) var(--space-8) var(--space-3);
  overflow-x: auto;
  list-style: none;
  cursor: grab;
  user-select: none;
  scrollbar-width: none;
}

.trend__list--dragging,
.trend__list--dragging .card__cover {
  cursor: grabbing;
}

.card {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: var(--space-2);
  width: var(--size-trend-width);
}

.card__photo {
  position: relative;
  height: var(--size-trend-height);
  perspective: 600px;
}

.card__inner {
  position: absolute;
  inset: 0;
}

.card__front,
.card__back {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: var(--radius-lg);
}

.card__front {
  background: var(--color-text-weak);
}

.card__front img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card__front::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--gradient-photo-shade);
}

.card__number {
  position: absolute;
  bottom: var(--space-3);
  left: var(--space-5);
  z-index: 1;
  color: var(--color-text-inverse);
  font-size: var(--font-size-trend-number);
  font-weight: var(--font-weight-bold);
  line-height: 1;
}

.card__flip-icon,
.card__back,
.card__cover--flip,
.card__meta--mobile {
  display: none;
}

.card__cover {
  position: absolute;
  inset: 0;
  padding: 0;
  border: 0;
  border-radius: var(--radius-lg);
  background: transparent;
  cursor: pointer;
}

.card__move {
  position: absolute;
  top: var(--space-3);
  left: var(--space-3);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-sm);
  font-size: var(--font-size-small);
  font-weight: var(--font-weight-bold);
  pointer-events: none;
}

.card__move--new {
  background: var(--color-brand-soft);
  color: var(--color-brand-gradient-end);
}

.card__move--up {
  background: var(--color-move-up-bg);
  color: var(--color-move-up-text);
}

.card__move--down {
  background: var(--color-danger-soft);
  color: var(--color-badge-michelin);
}

.card__name,
.card__meta {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.card__name {
  font-size: var(--font-size-title-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text);
  text-decoration: none;
}

.card__meta {
  font-size: var(--font-size-body-sm);
  color: var(--color-text-mute);
}

/* 웹: 사진에 마우스를 올리면 살짝 커진다 */
@media (min-width: 768px) {
  .card__front img {
    transition: transform var(--duration-reveal) var(--ease-out);
  }

  .card__photo:hover .card__front img {
    transform: scale(var(--scale-photo-hover));
  }
}

@media (max-width: 767px) {
  .trend {
    gap: var(--space-5);
  }

  .trend__arrows {
    display: none;
  }

  .trend__list {
    gap: var(--space-4);
    margin: 0 calc(-1 * var(--space-6));
    padding-right: var(--space-6);
    padding-left: var(--space-6);
  }

  .card__inner {
    transform-style: preserve-3d;
    transition: transform var(--duration-reveal) var(--ease-in-out);
  }

  .card__photo--flipped .card__inner {
    transform: rotateY(180deg);
  }

  .card__front,
  .card__back {
    backface-visibility: hidden;
  }

  .card__back {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    padding: var(--space-4);
    background: var(--color-surface);
    text-align: center;
    font-size: var(--font-size-caption);
    color: var(--color-text-sub);
    transform: rotateY(180deg);
  }

  .card__score {
    font-size: var(--font-size-heading);
    color: var(--color-text);
  }

  .card__cover--link,
  .card__meta--web,
  .card__photo--flipped .card__move {
    display: none;
  }

  .card__cover--flip,
  .card__meta--mobile,
  .card__flip-icon {
    display: block;
  }

  .card__flip-icon {
    position: absolute;
    top: var(--space-3);
    right: var(--space-3);
    z-index: 1;
    width: var(--icon-size-search);
    height: var(--icon-size-search);
    fill: none;
    stroke: var(--color-text-inverse);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .card__name {
    font-size: var(--font-size-body);
  }

  .card__meta {
    font-size: var(--font-size-caption);
  }
}
</style>
