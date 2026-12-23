<script setup lang="ts">
// S01 소개: 제목과 가로로 넘기는 카드. API-AWARD-001, API-COMMON-001
import { computed, onMounted, onUnmounted, useTemplateRef, watch } from 'vue'

import { fetchAwardYears } from '@/domains/award'
import { fetchCategories } from '@/domains/common'
import { useDragScroll } from '@/shared/utils/dragScroll'

import HeroCardArt from './HeroCardArt.vue'
import ScrollArrows from './ScrollArrows.vue'
import { collectionCards, findSpecialtyId } from './homeView'
import { loopPosition } from './loopScroll'
import { useLoad } from '../useLoad'

const years = useLoad(fetchAwardYears)
const categories = useLoad(fetchCategories)

const cards = computed(() =>
  collectionCards(years.data.value?.[0] ?? null, findSpecialtyId(categories.data.value ?? [], '라멘')),
)

const track = useTemplateRef<HTMLElement>('track')
// 창이 넓어도 넘길 수 있게 같은 카드를 여러 벌 그린다. 읽기·키보드 이동은 두 번째 벌만 한다.
const COPIES = 5
const MAIN_COPY = 1
const SETTLE_MS = 150

const loopCards = computed(() =>
  Array.from({ length: COPIES }, (_, copy) =>
    cards.value.map((card, index) => ({ ...card, copy, index, id: `${copy}-${card.key}` })),
  ).flat(),
)

/** 카드 한 벌의 폭(간격 포함). offsetLeft는 기울임(transform)의 영향을 받지 않는다 */
function setWidth(): number {
  const items = track.value?.children
  const first = items?.[0] as HTMLElement | undefined
  const next = items?.[cards.value.length] as HTMLElement | undefined
  return first && next ? next.offsetLeft - first.offsetLeft : 0
}

const wrap = (left: number) => loopPosition(left, setWidth())
const drag = useDragScroll(track, wrap)

// 터치·휠로 넘긴 뒤에는 스크롤이 멈추면 위치를 되돌린다(화면에는 똑같이 보인다)
let settleTimer: ReturnType<typeof setTimeout> | undefined
function onScroll() {
  clearTimeout(settleTimer)
  settleTimer = setTimeout(() => {
    const target = track.value
    if (!target || drag.dragging.value) return
    const left = wrap(target.scrollLeft)
    if (Math.abs(left - target.scrollLeft) > 1) target.scrollLeft = left
  }, SETTLE_MS)
}

function alignStart() {
  if (track.value) track.value.scrollLeft = setWidth()
}

// 라멘 카드처럼 조회 뒤에 카드 수가 달라지면 첫 카드 위치로 다시 맞춘다
watch(() => cards.value.length, alignStart, { flush: 'post' })
onUnmounted(() => clearTimeout(settleTimer))

onMounted(() => {
  alignStart()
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
      @scroll.passive="onScroll"
    >
      <RouterLink
        v-for="card in loopCards"
        :key="card.id"
        :to="card.to"
        class="hero__card"
        :aria-hidden="card.copy === MAIN_COPY ? undefined : 'true'"
        :tabindex="card.copy === MAIN_COPY ? undefined : -1"
        :class="[`hero__card--${card.index}`, { 'hero__card--light': card.light, 'hero__card--large': card.large }]"
        :style="{ '--card-color': card.background }"
      >
        <span class="hero__card-head">
          <span class="hero__kicker">{{ card.kicker }}</span>
          <b class="hero__card-title">{{ card.title }}</b>
        </span>
        <HeroCardArt class="hero__art" :name="card.key" />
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
  /* 가로 스크롤 줄은 넘친 그림자를 잘라 선처럼 보인다. 아래 여백을 더 주고 같은 만큼 당겨 자리는 그대로 둔다 */
  --shadow-room: var(--space-8);

  display: flex;
  align-items: flex-start;
  gap: var(--size-collection-gap);
  margin-bottom: calc(-1 * var(--shadow-room));
  overflow-x: auto;
  padding: var(--space-10) var(--hero-edge) calc(var(--space-9) + var(--shadow-room));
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
  background: var(--card-color);
  box-shadow: var(--shadow-collection);
  color: var(--color-text-inverse);
  text-decoration: none;
  transform: rotateY(-10deg) rotateX(2deg);
  transform-origin: center bottom;
  transition:
    transform var(--duration-move) var(--ease-in-out),
    box-shadow var(--duration-move) var(--ease-in-out);
}

.hero__card::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--gradient-card-sheen);
  pointer-events: none;
}

/* 벌마다 모양이 같아야 해서 전체 순서가 아니라 벌 안의 순서(0부터)로 정한다 */
.hero__card--1,
.hero__card--3 {
  transform: rotateY(10deg) rotateX(2deg);
}

.hero__card--1 {
  margin-top: var(--collection-stagger-1);
}

.hero__card--2 {
  margin-top: var(--collection-stagger-2);
}

.hero__card--3 {
  margin-top: var(--collection-stagger-3);
}

.hero__card--4 {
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

.hero__art {
  position: absolute;
  bottom: var(--space-collection-art);
  left: 50%;
  width: var(--size-collection-art);
  height: var(--size-collection-art);
  transform: translateX(-50%);
}

/* 글자가 그림보다 위에 온다 */
.hero__card-head,
.hero__card-sub {
  position: relative;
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
    padding: var(--space-6) var(--hero-edge) calc(var(--space-5) + var(--shadow-room));
  }
}
</style>
