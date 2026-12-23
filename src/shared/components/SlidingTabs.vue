<script setup lang="ts">
// 고른 탭 표시가 미끄러지는 탭 줄 (S01 지역, S04 상세 탭, S05 지역·음식 종류, S14 팔로우). 탭 버튼은 slot으로 넣는다.
// 고른 탭은 aria-pressed 또는 aria-selected가 "true"인 것으로 찾는다. 밑줄 색은 --sliding-line-color로 바꾼다.
// 웹은 밑줄, 모바일은 알약 배경(색은 --sliding-pill-color)이 움직인다. 모바일도 밑줄형이면 `mobile`을 켠다.
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'

import { vDragScroll } from '@/shared/utils/dragScroll'

const props = defineProps<{ active: number | string; mobile?: boolean }>()

const root = useTemplateRef<HTMLElement>('root')
const mark = ref<Record<string, string | number> | null>(null)
let observer: ResizeObserver | undefined

function measure() {
  const tab = root.value?.querySelector<HTMLElement>('[aria-pressed="true"], [aria-selected="true"]')
  if (!tab) return void (mark.value = null)
  mark.value = {
    '--mark-left': `${tab.offsetLeft}px`,
    '--mark-top': `${tab.offsetTop}px`,
    '--mark-width': `${tab.offsetWidth}px`,
    '--mark-height': `${tab.offsetHeight}px`,
    '--mark-scale': tab.offsetWidth,
  }
}

watch(() => props.active, measure, { flush: 'post' })

// 창 크기나 글꼴이 바뀌어 탭 폭이 달라지면 다시 맞춘다
onMounted(() => {
  measure()
  observer = new ResizeObserver(measure)
  if (!root.value) return
  observer.observe(root.value)
  for (const tab of root.value.children) observer.observe(tab)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <nav ref="root" v-drag-scroll class="sliding-tabs">
    <slot />
    <span
      v-if="mark"
      class="sliding-tabs__mark"
      :class="{ 'sliding-tabs__mark--pill': !mobile }"
      :style="mark"
      aria-hidden="true"
    />
  </nav>
</template>

<style scoped>
.sliding-tabs {
  position: relative;
}

/* 폭 1px짜리 선을 탭 폭만큼 늘린다. 배치를 다시 계산하지 않아 부드럽다 */
.sliding-tabs__mark {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 1px;
  height: var(--size-tab-line);
  background: var(--sliding-line-color, var(--color-brand));
  transform: translateX(var(--mark-left)) scaleX(var(--mark-scale));
  transform-origin: left;
  transition: transform var(--duration-move) var(--ease-in-out);
  pointer-events: none;
}

@media (max-width: 767px) {
  /* 늘리면 둥근 모서리가 찌그러져 폭을 직접 바꾼다 */
  .sliding-tabs__mark--pill {
    top: 0;
    bottom: auto;
    width: var(--mark-width);
    height: var(--mark-height);
    border-radius: var(--radius-full);
    background: var(--sliding-pill-color, var(--color-surface-selected));
    transform: translate(var(--mark-left), var(--mark-top));
    transition:
      transform var(--duration-move) var(--ease-in-out),
      width var(--duration-move) var(--ease-in-out);
  }

  /* 글자가 알약 배경 위에 오게 한다 */
  .sliding-tabs > :slotted(button) {
    position: relative;
    z-index: 1;
  }
}
</style>
