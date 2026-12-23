<script setup lang="ts">
// 밑줄이 고른 탭으로 미끄러지는 탭 줄 (S01 지역, S05 지역·음식 종류). 탭 버튼은 slot으로 넣는다.
// 고른 탭은 aria-pressed="true"로 찾는다. 모바일은 알약형이라 밑줄이 없다.
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'

const props = defineProps<{ active: number }>()

const root = useTemplateRef<HTMLElement>('root')
const line = ref<{ left: number; width: number } | null>(null)
let observer: ResizeObserver | undefined

function measure() {
  const tab = root.value?.querySelector<HTMLElement>('[aria-pressed="true"]')
  line.value = tab ? { left: tab.offsetLeft, width: tab.offsetWidth } : null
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
  <nav ref="root" class="sliding-tabs">
    <slot />
    <span
      v-if="line"
      class="sliding-tabs__line"
      :style="{ transform: `translateX(${line.left}px) scaleX(${line.width})` }"
      aria-hidden="true"
    />
  </nav>
</template>

<style scoped>
.sliding-tabs {
  position: relative;
}

/* 폭 1px짜리 선을 탭 폭만큼 늘린다. 배치를 다시 계산하지 않아 부드럽다 */
.sliding-tabs__line {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 1px;
  height: var(--size-tab-line);
  background: var(--color-brand);
  transform-origin: left;
  transition: transform var(--duration-move) var(--ease-in-out);
  pointer-events: none;
}

@media (max-width: 767px) {
  .sliding-tabs__line {
    display: none;
  }
}
</style>
