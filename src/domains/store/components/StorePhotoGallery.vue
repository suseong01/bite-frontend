<script setup lang="ts">
// FUNC-STORE-008·017 가게 상세의 리뷰 사진. 웹은 격자(최대 4장 + 전체 보기 칸), 모바일은 가로 넘김(최대 10장).
// 디자인 기준: 와이어프레임 `가게 상세 · 웹`/`가게 상세 · 모바일 웹`
import { computed, ref } from 'vue'

import type { StoreDetailResponse } from '../types/store'

const GRID_PHOTOS = 4

const props = defineProps<{
  photos: StoreDetailResponse['photos']
  /** 가게의 전체 리뷰 사진 장수 (API-STORE-006). 못 불러왔으면 null */
  totalCount: number | null
}>()

const gridCount = computed(() => Math.min(props.photos.length, GRID_PHOTOS))
const hasMore = computed(() => (props.totalCount ?? props.photos.length) > gridCount.value)
const moreLabel = computed(() =>
  props.totalCount === null ? '리뷰 사진 전체 보기' : `리뷰 사진 ${props.totalCount}장 전체 보기`,
)

const current = ref(1)
function onScroll(event: Event) {
  const { scrollLeft, clientWidth } = event.target as HTMLElement
  if (clientWidth) current.value = Math.round(scrollLeft / clientWidth) + 1
}
</script>

<template>
  <section class="gallery" aria-label="리뷰 사진">
    <div
      class="gallery__list"
      :class="[`gallery__list--${gridCount}`, { 'gallery__list--more': hasMore }]"
      @scroll.passive="onScroll"
    >
      <img
        v-for="(photo, index) in photos"
        :key="photo.photoId"
        :src="photo.url"
        :alt="`리뷰 사진 ${index + 1}`"
        class="gallery__photo"
      />
      <!-- TODO: 사진 모아보기 화면이 생기면 연결한다 (FUNC-STORE-017). 디자인이 없어 지금은 동작하지 않는다 -->
      <button v-if="hasMore" type="button" class="gallery__more" disabled>{{ moreLabel }}</button>
    </div>
    <span class="gallery__counter">리뷰 사진 {{ current }} / {{ totalCount ?? photos.length }}</span>
  </section>
</template>

<style scoped>
.gallery__list {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-template-rows: repeat(2, var(--size-detail-photo-row));
  gap: var(--space-4);
  overflow: hidden;
  border-radius: var(--radius-lg);
}

.gallery__photo {
  width: 100%;
  height: 100%;
  background: var(--color-surface-sub);
  object-fit: cover;
}

/* 격자에는 4장까지만 보인다 */
.gallery__photo:nth-of-type(n + 5) {
  display: none;
}

.gallery__list--1 .gallery__photo {
  grid-area: span 2 / span 4;
}

.gallery__list--2 .gallery__photo {
  grid-area: span 2 / span 2;
}

.gallery__list--3 .gallery__photo:first-of-type,
.gallery__list--4 .gallery__photo:first-of-type {
  grid-area: span 2 / span 2;
}

.gallery__list--3 .gallery__photo:not(:first-of-type) {
  grid-column: span 2;
}

/* 4장이 전부면 마지막 사진이 남는 칸까지 채운다 */
.gallery__list--4:not(.gallery__list--more) .gallery__photo:nth-of-type(4) {
  grid-column: span 2;
}

.gallery__more {
  border: 0;
  background: var(--color-border);
  color: var(--color-text);
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-bold);
}

.gallery__counter {
  display: none;
}

@media (max-width: 767px) {
  .gallery {
    position: relative;
  }

  .gallery__list {
    display: flex;
    gap: var(--space-1);
    height: var(--size-detail-hero-height);
    overflow-x: auto;
    border-radius: 0;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }

  .gallery__photo,
  .gallery__photo:nth-of-type(n + 5) {
    display: block;
    flex: none;
    scroll-snap-align: start;
  }

  .gallery__more {
    display: none;
  }

  .gallery__counter {
    position: absolute;
    right: var(--space-4);
    bottom: var(--space-4);
    display: block;
    padding: var(--space-1) var(--space-3);
    border-radius: var(--radius-full);
    background: var(--color-overlay);
    color: var(--color-text-inverse);
    font-size: var(--font-size-small);
    font-weight: var(--font-weight-bold);
  }
}
</style>
