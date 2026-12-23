<script setup lang="ts">
// 리뷰 카드의 사진 줄 (최대 10장). 옆으로 넘기고, 누르면 PhotoViewer로 크게 본다.
// 사진 크기는 쓰는 카드가 --review-photo-size로 정한다.
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

import PhotoViewer from '@/shared/components/PhotoViewer.vue'
import { vDragScroll } from '@/shared/utils/dragScroll'

defineProps<{ photos: { photoId: number; url: string }[]; arrows?: boolean }>()

const strip = useTemplateRef<HTMLElement>('strip')
const opened = ref<number | null>(null)
const canPrev = ref(false)
const canNext = ref(false)
let observer: ResizeObserver | null = null

function measure() {
  const el = strip.value
  if (!el) return
  canPrev.value = el.scrollLeft > 1
  canNext.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
}

function move(direction: 1 | -1) {
  strip.value?.scrollBy({ left: direction * strip.value.clientWidth * 0.8, behavior: 'smooth' })
}

onMounted(() => {
  observer = new ResizeObserver(measure)
  observer.observe(strip.value!)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="review-photos">
    <div ref="strip" v-drag-scroll class="review-photos__strip" @scroll="measure">
      <button
        v-for="(photo, i) in photos"
        :key="photo.photoId"
        type="button"
        class="review-photos__item"
        :aria-label="`리뷰 사진 ${i + 1} 크게 보기`"
        @click="opened = i"
      >
        <img :src="photo.url" alt="" loading="lazy" />
      </button>
    </div>
    <template v-if="arrows">
      <button
        v-if="canPrev"
        type="button"
        class="review-photos__arrow review-photos__arrow--prev"
        aria-label="이전 사진들"
        @click="move(-1)"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <button
        v-if="canNext"
        type="button"
        class="review-photos__arrow review-photos__arrow--next"
        aria-label="다음 사진들"
        @click="move(1)"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
      </button>
    </template>
    <PhotoViewer v-if="opened !== null" :photos="photos" :start="opened" @close="opened = null" />
  </div>
</template>

<style scoped>
.review-photos {
  position: relative;
  min-width: 0;
}

.review-photos__strip {
  display: flex;
  gap: var(--space-3);
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
}

.review-photos__item {
  flex: none;
  width: var(--review-photo-size);
  height: var(--review-photo-size);
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--color-surface-sub);
  cursor: zoom-in;
}

.review-photos__item:focus-visible {
  outline-offset: -2px;
}

.review-photos__item img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.review-photos__arrow {
  position: absolute;
  top: 50%;
  display: grid;
  place-items: center;
  width: var(--size-arrow-button);
  height: var(--size-arrow-button);
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-surface);
  box-shadow: var(--shadow-float);
  cursor: pointer;
  transform: translateY(-50%);
}

.review-photos__arrow--prev {
  left: var(--space-3);
}

.review-photos__arrow--next {
  right: var(--space-3);
}

.review-photos__arrow svg {
  width: var(--icon-size-search);
  height: var(--icon-size-search);
  fill: none;
  stroke: currentcolor;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* 모바일은 손가락으로 민다 */
@media (max-width: 767px) {
  .review-photos__arrow {
    display: none;
  }
}
</style>
