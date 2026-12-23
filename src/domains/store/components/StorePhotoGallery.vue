<script setup lang="ts">
// FUNC-STORE-008·017 가게 상세의 리뷰 사진. 웹은 격자(최대 4장 + 전체 보기 칸), 모바일은 가로 넘김(최대 10장).
// 크게 볼 때는 전체 사진(API-STORE-006)을 이어 받아 끝까지 넘긴다.
// 디자인 기준: 와이어프레임 `가게 상세 · 웹`/`가게 상세 · 모바일 웹`
import { computed, ref, shallowRef } from 'vue'

import PhotoViewer from '@/shared/components/PhotoViewer.vue'
import { vDragScroll } from '@/shared/utils/dragScroll'

import { fetchStorePhotos } from '../api/storeApi'
import type { StoreDetailResponse } from '../types/store'

const GRID_PHOTOS = 4
const PAGE_SIZE = 50
// 끝에 가까워지면 다음 사진을 미리 받는다
const PRELOAD = 3

const props = defineProps<{
  storeId: string
  photos: StoreDetailResponse['photos']
  /** 가게의 전체 리뷰 사진 장수 (API-STORE-006). 못 불러왔으면 null */
  totalCount: number | null
}>()
defineEmits<{ openAll: [] }>()

const opened = ref<number | null>(null)
// 가게 상세 응답의 사진(최대 10장) 뒤에 이어 붙일 나머지 사진
const rest = shallowRef<{ photoId: number; url: string }[]>([])
const viewerPhotos = computed(() => [...props.photos, ...rest.value])
let nextPage = 0
let hasNext = true
let loading = false

async function loadRest() {
  if (loading || !hasNext || props.totalCount === viewerPhotos.value.length) return
  loading = true
  try {
    const page = await fetchStorePhotos(props.storeId, { page: nextPage, size: PAGE_SIZE })
    nextPage += 1
    hasNext = page.hasNext
    const seen = new Set(viewerPhotos.value.map((photo) => photo.photoId))
    rest.value = [...rest.value, ...page.items.filter((photo) => !seen.has(photo.photoId))]
  } catch {
    // 받은 사진까지는 볼 수 있고, 끝쪽으로 넘기면 다시 시도한다
  } finally {
    loading = false
  }
}

function open(index: number) {
  opened.value = index
  void loadRest()
}
function onMove(index: number) {
  if (index >= viewerPhotos.value.length - PRELOAD) void loadRest()
}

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
      v-drag-scroll
      class="gallery__list"
      :class="[`gallery__list--${gridCount}`, { 'gallery__list--more': hasMore }]"
      @scroll.passive="onScroll"
    >
      <button
        v-for="(photo, index) in photos"
        :key="photo.photoId"
        type="button"
        class="gallery__item"
        :aria-label="`리뷰 사진 ${index + 1} 크게 보기`"
        @click="open(index)"
      >
        <img :src="photo.url" alt="" />
      </button>
      <button v-if="hasMore" type="button" class="gallery__more" @click="$emit('openAll')">{{ moreLabel }}</button>
    </div>
    <!-- 모바일은 장수 표시를 누르면 전체를 본다 -->
    <button type="button" class="gallery__counter" aria-label="리뷰 사진 전체 보기" @click="$emit('openAll')">
      리뷰 사진 {{ current }} / {{ totalCount ?? photos.length }}
    </button>
    <PhotoViewer
      v-if="opened !== null"
      :photos="viewerPhotos"
      :start="opened"
      :total="totalCount ?? undefined"
      @move="onMove"
      @close="opened = null"
    />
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

.gallery__item {
  width: 100%;
  height: 100%;
  min-width: 0;
  padding: 0;
  overflow: hidden;
  border: 0;
  background: var(--color-surface-sub);
  cursor: pointer;
}

.gallery__item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 격자에는 4장까지만 보인다 */
.gallery__item:nth-of-type(n + 5) {
  display: none;
}

.gallery__list--1 .gallery__item {
  grid-area: span 2 / span 4;
}

.gallery__list--2 .gallery__item {
  grid-area: span 2 / span 2;
}

.gallery__list--3 .gallery__item:first-of-type,
.gallery__list--4 .gallery__item:first-of-type {
  grid-area: span 2 / span 2;
}

.gallery__list--3 .gallery__item:not(:first-of-type) {
  grid-column: span 2;
}

/* 4장이 전부면 마지막 사진이 남는 칸까지 채운다 */
.gallery__list--4:not(.gallery__list--more) .gallery__item:nth-of-type(4) {
  grid-column: span 2;
}

.gallery__more {
  border: 0;
  background: var(--color-border);
  color: var(--color-text);
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
}

.gallery__more:hover {
  filter: var(--filter-hover);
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

  .gallery__item,
  .gallery__item:nth-of-type(n + 5) {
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
    border: 0;
    border-radius: var(--radius-full);
    background: var(--color-overlay);
    color: var(--color-text-inverse);
    font-size: var(--font-size-small);
    font-weight: var(--font-weight-bold);
  }
}
</style>
