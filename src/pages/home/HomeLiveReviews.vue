<script setup lang="ts">
// S01 방금 올라온 리뷰 (FUNC-REVIEW-008). API-REVIEW-008을 30초마다 불러 새 리뷰를 앞에 붙인다.
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

import { fetchLiveReviews, LiveReviewCard } from '@/domains/review'
import { ApiError } from '@/shared/api'
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from '@/shared/components/state'
import type { ReviewCard } from '@/shared/types'
import { vDragScroll } from '@/shared/utils/dragScroll'

import { useAutoScroll } from './autoScroll'
import { mergeLive } from './homeView'

const POLL_MS = 30_000
// 이보다 적으면 한 화면에 다 들어가 흐르게 하지 않는다.
const MARQUEE_MIN = 4

const reviews = ref<ReviewCard[]>([])
const loading = ref(true)
const error = ref('')
const now = ref(Date.now())
let lastId: number | null = null
let timer: ReturnType<typeof setTimeout> | undefined
let active = true

const moving = computed(() => reviews.value.length >= MARQUEE_MIN)
// 끊김 없이 흐르도록 같은 목록을 이어 붙인다. 웹은 두 벌, 모바일은 왼쪽으로도 넘길 수 있게 세 벌을 쓴다.
const copies = computed(() => (moving.value ? 3 : 1))
const band = useTemplateRef<HTMLElement>('band')
useAutoScroll(band, () => (moving.value ? reviews.value.length : 0))

async function receive() {
  const data = await fetchLiveReviews(lastId === null ? {} : { after: lastId })
  reviews.value = mergeLive(reviews.value, data.items)
  lastId = data.lastId
  now.value = Date.now()
}

// 앞 요청이 끝난 뒤에 다음을 예약해 요청이 겹치지 않는다. 탭이 가려져 있으면 호출하지 않는다.
function schedule() {
  if (!active) return
  timer = setTimeout(async () => {
    // 갱신 실패는 화면에 알리지 않고 지금 목록을 둔 채 다음 차례에 다시 받는다.
    if (!document.hidden) await receive().catch(() => {})
    schedule()
  }, POLL_MS)
}

async function start() {
  loading.value = true
  error.value = ''
  try {
    await receive()
    schedule()
  } catch (caught) {
    error.value = caught instanceof ApiError ? caught.message : '알 수 없는 오류가 발생했습니다.'
  } finally {
    loading.value = false
  }
}

onMounted(start)
onBeforeUnmount(() => {
  active = false
  clearTimeout(timer)
})
</script>

<template>
  <section class="live" aria-labelledby="home-live-title">
    <h2 id="home-live-title" class="live__title"><span class="live__dot" aria-hidden="true" />방금 올라온 리뷰</h2>

    <ErrorState v-if="error" :message="error" @retry="start" />
    <LoadingState v-else-if="loading">
      <SkeletonBlock variant="rect" height="var(--size-trend-height)" />
    </LoadingState>
    <EmptyState v-else-if="!reviews.length" message="아직 올라온 리뷰가 없어요" />
    <div v-else ref="band" v-drag-scroll class="live__window" :class="{ 'live__window--moving': moving }">
      <div class="live__belt" :style="{ '--count': reviews.length }">
        <ul
          v-for="copy in copies"
          :key="copy"
          class="live__list"
          :class="{ 'live__list--copy': copy > 1, 'live__list--third': copy > 2 }"
          :aria-hidden="copy > 1 || undefined"
        >
          <li v-for="review in reviews" :key="review.reviewId" class="live__item">
            <LiveReviewCard :review="review" :now="now" :duplicate="copy > 1" />
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.live {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  min-width: 0;
}

.live__title {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  margin: 0;
  font-size: var(--font-size-section);
  letter-spacing: var(--letter-spacing-tight);
}

.live__dot {
  width: var(--size-live-dot);
  height: var(--size-live-dot);
  border-radius: var(--radius-full);
  background: var(--color-brand);
  box-shadow: 0 0 0 var(--space-1) var(--color-brand-soft);
}

.live__window {
  position: relative; /* 카드 안의 absolute 요소가 띠 밖으로 새어 화면 폭을 늘리지 않게 가둔다 */
  overflow-x: auto;
  scrollbar-width: none;
}

.live__belt {
  display: flex;
  width: max-content;
}

.live__list {
  display: flex;
  align-items: flex-start;
  margin: 0;
  padding: var(--space-1) 0;
  list-style: none;
}

.live__item {
  margin-right: var(--space-4);
}

.live__window--moving {
  overflow: hidden;
}

/* 웹은 흐르는 띠의 양 끝이 옅게 사라진다 */
@media (min-width: 768px) {
  .live__list--third {
    display: none;
  }

  .live__window--moving {
    mask-image: linear-gradient(
      90deg,
      transparent,
      black var(--space-8),
      black calc(100% - var(--space-8)),
      transparent
    );
  }
}

.live__window--moving .live__belt {
  animation: live-marquee calc(var(--count) * var(--duration-marquee-item)) linear infinite;
}

.live__window--moving:hover .live__belt,
.live__window--moving:focus-within .live__belt,
.live__window--moving:active .live__belt,
.live__window--moving:has([aria-expanded='true']) .live__belt {
  animation-play-state: paused;
}

@keyframes live-marquee {
  to {
    transform: translateX(-50%);
  }
}

/* 모바일은 스크롤 위치를 옮겨 흐르게 한다(autoScroll.ts). 그래야 흐르는 중에도 손으로 넘길 수 있다 */
@media (max-width: 767px), (prefers-reduced-motion: reduce) {
  .live__window--moving {
    overflow-x: auto;
  }

  .live__window--moving .live__belt {
    animation: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .live__list--copy {
    display: none;
  }
}
</style>
