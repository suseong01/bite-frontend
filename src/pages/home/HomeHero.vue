<script setup lang="ts">
// S01 소개: 제목과 가로로 넘기는 카드. API-AWARD-001, API-COMMON-001
import { computed, onMounted, useTemplateRef } from 'vue'

import { fetchAwardYears } from '@/domains/award'
import { fetchCategories } from '@/domains/common'

import ScrollArrows from './ScrollArrows.vue'
import { collectionCards, findSpecialtyId } from './homeView'
import { useDragScroll } from './useDragScroll'
import { useLoad } from '../useLoad'

const years = useLoad(fetchAwardYears)
const categories = useLoad(fetchCategories)

const cards = computed(() =>
  collectionCards(years.data.value?.[0] ?? null, findSpecialtyId(categories.data.value ?? [], '라멘')),
)

const track = useTemplateRef<HTMLElement>('track')
const drag = useDragScroll(track)

onMounted(() => {
  years.load()
  categories.load()
})
</script>

<template>
  <section class="hero" aria-label="BITE 소개">
    <div class="hero__inner">
      <h1 class="hero__title">다녀온 사람이 매긴<br />진짜 <span class="hero__accent">맛집 랭킹</span></h1>
      <div class="hero__bar">
        <p class="hero__sub">다녀온 사람만 리뷰를 쓸 수 있어요.</p>
        <ScrollArrows @scroll="drag.scrollByCard" />
      </div>
    </div>

    <div
      ref="track"
      class="hero__track"
      :class="{ 'hero__track--dragging': drag.dragging.value }"
      @pointerdown="drag.onPointerDown"
      @pointermove="drag.onPointerMove"
      @pointerup="drag.onPointerEnd"
      @pointercancel="drag.onPointerEnd"
      @click.capture="drag.onClick"
      @dragstart.prevent
    >
      <RouterLink
        v-for="card in cards"
        :key="card.key"
        :to="card.to"
        class="hero__card"
        :class="{ 'hero__card--light': card.light, 'hero__card--large': card.large }"
        :style="{ background: card.background }"
      >
        <span class="hero__card-head">
          <span class="hero__kicker">{{ card.kicker }}</span>
          <b class="hero__card-title">{{ card.title }}</b>
        </span>
        <span class="hero__card-sub">{{ card.sub }}</span>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
/* 카드 줄은 화면 양 끝까지 쓰고, 첫 카드만 본문 왼쪽 선에 맞춘다 */
.hero {
  --hero-edge: var(--page-gutter);

  padding-top: var(--space-hero-top);
}

.hero__inner {
  width: calc(100% - 2 * var(--page-gutter));
  max-width: var(--container-content);
  margin-right: auto;
  margin-left: auto;
}

.hero__title {
  margin: 0;
  font-size: var(--font-size-hero);
  line-height: var(--line-height-hero);
  font-weight: var(--font-weight-bold);
  letter-spacing: var(--letter-spacing-tight);
}

.hero__accent {
  background: linear-gradient(90deg, var(--color-brand) 0%, var(--color-title-gradient-end) 100%);
  background-clip: text;
  color: transparent;
}

.hero__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
  margin-top: var(--space-7);
}

.hero__sub {
  margin: 0;
  font-size: var(--font-size-hero-sub);
  color: var(--color-text-sub);
}

.hero__track {
  display: flex;
  align-items: flex-start;
  gap: var(--size-collection-gap);
  overflow-x: auto;
  padding: var(--space-10) var(--hero-edge) var(--space-9);
  cursor: grab;
  user-select: none;
  scrollbar-width: none;
  perspective: 1200px;
}

.hero__track--dragging {
  cursor: grabbing;
}

.hero__track--dragging .hero__card {
  cursor: grabbing;
}

.hero__card {
  position: relative;
  display: flex;
  flex: none;
  flex-direction: column;
  justify-content: space-between;
  width: var(--size-collection-width);
  height: var(--size-collection-height);
  padding: var(--size-collection-padding);
  overflow: hidden;
  border-radius: var(--radius-collection);
  box-shadow: var(--shadow-collection);
  color: var(--color-text-inverse);
  text-decoration: none;
  transform: rotateY(-10deg) rotateX(2deg);
  transform-origin: center bottom;
  transition:
    transform 0.35s cubic-bezier(0.4, 0, 0.2, 1),
    box-shadow 0.35s ease;
}

.hero__card::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--gradient-card-sheen);
  pointer-events: none;
}

.hero__card:nth-child(even) {
  transform: rotateY(10deg) rotateX(2deg);
}

.hero__card:nth-child(5n + 2) {
  margin-top: var(--collection-stagger-1);
}

.hero__card:nth-child(5n + 3) {
  margin-top: var(--collection-stagger-2);
}

.hero__card:nth-child(5n + 4) {
  margin-top: var(--collection-stagger-3);
}

.hero__card:nth-child(5n + 5) {
  margin-top: var(--collection-stagger-4);
}

.hero__card:hover,
.hero__card:focus-visible {
  box-shadow: var(--shadow-collection-hover);
  transform: translateY(calc(-1 * var(--space-3))) scale(1.02);
}

.hero__card--light {
  color: var(--color-text);
}

.hero__card-head {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.hero__kicker {
  font-size: var(--font-size-collection-kicker);
  font-weight: var(--font-weight-semibold);
  opacity: 0.75;
}

.hero__card-title {
  font-size: var(--font-size-collection-title);
  line-height: 1.3;
  word-break: keep-all;
}

.hero__card--large .hero__card-title {
  font-size: var(--font-size-collection-title-lg);
}

.hero__card-sub {
  font-size: var(--font-size-collection-sub);
  opacity: 0.85;
}

@media (max-width: 767px) {
  .hero {
    --hero-edge: var(--space-6);
  }

  .hero__inner {
    width: calc(100% - 2 * var(--space-6));
  }

  .hero__bar {
    display: none;
  }

  .hero__track {
    padding: var(--space-6) var(--hero-edge) var(--space-5);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero__card {
    transition: none;
  }
}
</style>
