<script setup lang="ts">
// 사진 크게 보기 팝업 (S04 가게·리뷰 사진, S05, S06, S13). 와이어프레임에 없어 사람이 정한 모양이다.
// 사진 전체 보기(StorePhotosDialog)와 같은 흰 팝업이다.
// 옆으로 밀기, 화살표 버튼, 좌우 방향키로 넘긴다. <dialog>의 showModal()이 Esc 닫기와 포커스 가두기를 해 준다.
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'

import PhotoCredit from './PhotoCredit.vue'
import { useDialogMotion } from '@/shared/utils/dialogMotion'
import { vDragScroll } from '@/shared/utils/dragScroll'

const props = defineProps<{
  photos: { url: string }[]
  start: number
  /** 아직 다 받지 않은 목록이면 전체 장수 */
  total?: number
  /** 한국관광공사 사진이면 출처를 보여 준다 */
  credit?: boolean
}>()
/** move: 보고 있는 사진이 바뀌었다 */
const emit = defineEmits<{ close: []; move: [index: number] }>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const motion = useDialogMotion(dialog)
const track = useTemplateRef<HTMLElement>('track')
const index = ref(props.start)

// 넘어가는 중에 또 누르면 그다음 사진으로 가도록, 가려는 순서를 따로 기억한다
const SETTLE_MS = 150
let aim = props.start
let settleTimer: ReturnType<typeof setTimeout> | undefined

function go(next: number, smooth = true) {
  if (!track.value || next < 0 || next >= props.photos.length) return
  aim = next
  const still = !smooth || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  track.value.scrollTo({ left: next * track.value.clientWidth, behavior: still ? 'instant' : 'smooth' })
}

function onScroll() {
  if (!track.value) return
  index.value = Math.round(track.value.scrollLeft / track.value.clientWidth)
  clearTimeout(settleTimer)
  settleTimer = setTimeout(() => (aim = index.value), SETTLE_MS)
}

watch(index, (value) => emit('move', value))

onMounted(() => {
  motion.open()
  go(props.start, false)
})
onBeforeUnmount(() => clearTimeout(settleTimer))
</script>

<template>
  <dialog
    ref="dialog"
    class="photo-viewer motion-dialog"
    aria-label="사진 크게 보기"
    @cancel="motion.onCancel"
    v-on="motion.backdrop"
    @close="emit('close')"
    @keydown.left.prevent="go(aim - 1)"
    @keydown.right.prevent="go(aim + 1)"
  >
    <div class="photo-viewer__panel">
      <div class="photo-viewer__head">
        <b class="photo-viewer__count" aria-live="polite">{{ index + 1 }} / {{ total ?? photos.length }}</b>
        <button type="button" class="photo-viewer__close" aria-label="닫기" @click="motion.close()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
      <div class="photo-viewer__stage">
        <div ref="track" v-drag-scroll class="photo-viewer__track" tabindex="-1" @scroll="onScroll">
          <div v-for="(photo, i) in photos" :key="i" class="photo-viewer__slide">
            <img :src="photo.url" :alt="`사진 ${i + 1}`" :loading="i === start ? 'eager' : 'lazy'" />
          </div>
        </div>
        <!-- 끝에서도 포커스를 잃지 않게 disabled 대신 aria-disabled를 쓴다 -->
        <template v-if="photos.length > 1">
          <button
            type="button"
            class="photo-viewer__arrow photo-viewer__arrow--prev"
            aria-label="이전 사진"
            :aria-disabled="index === 0"
            @click="go(aim - 1)"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button
            type="button"
            class="photo-viewer__arrow photo-viewer__arrow--next"
            aria-label="다음 사진"
            :aria-disabled="index === photos.length - 1"
            @click="go(aim + 1)"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </template>
      </div>
      <PhotoCredit v-if="credit" class="photo-viewer__credit" />
    </div>
  </dialog>
</template>

<style scoped>
.photo-viewer {
  width: calc(100% - 2 * var(--space-5));
  max-width: var(--size-photos-dialog);
  max-height: none;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: var(--radius-xl);
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-popover);
}

.photo-viewer::backdrop {
  background: var(--color-overlay);
  backdrop-filter: blur(var(--blur-backdrop));
}

.photo-viewer__panel {
  --photo-gutter: var(--space-7);

  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - 2 * var(--space-7));
  padding-bottom: var(--photo-gutter);
}

.photo-viewer__head {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-5) var(--space-5) var(--space-3) var(--photo-gutter);
}

.photo-viewer__count {
  font-size: var(--font-size-heading);
}

.photo-viewer__close {
  display: grid;
  place-items: center;
  width: var(--size-icon-button);
  height: var(--size-icon-button);
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--color-text-sub);
  cursor: pointer;
}

.photo-viewer__close:hover {
  background: var(--color-surface-sub);
}

/* 사진 비율이 달라도 넘길 때 팝업 크기가 바뀌지 않게 정사각형 상자에 맞춘다 */
.photo-viewer__stage {
  position: relative;
  flex: 0 1 auto;
  aspect-ratio: 1;
  min-height: 0;
  margin: 0 var(--photo-gutter);
  overflow: hidden;
  border-radius: var(--radius-lg);
}

.photo-viewer__panel .photo-viewer__credit {
  flex: none;
  padding: var(--space-3) var(--photo-gutter) 0;
}

.photo-viewer__track {
  display: flex;
  height: 100%;
  overflow-x: auto;
  overscroll-behavior: contain;
  outline: none;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}

.photo-viewer__slide {
  flex: none;
  width: 100%;
  height: 100%;
  scroll-snap-align: start;
  scroll-snap-stop: always;
}

.photo-viewer__slide img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.photo-viewer__arrow {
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
  color: inherit;
  box-shadow: var(--shadow-float);
  cursor: pointer;
  transform: translateY(-50%);
}

.photo-viewer__close svg,
.photo-viewer__arrow svg {
  width: var(--icon-size-tabbar);
  height: var(--icon-size-tabbar);
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.photo-viewer__arrow--prev {
  left: var(--space-3);
}

.photo-viewer__arrow--next {
  right: var(--space-3);
}

.photo-viewer__arrow[aria-disabled='true'] {
  opacity: 0;
  pointer-events: none;
}

/* 모바일은 사진이 화면을 꽉 채우지 않게 양옆을 더 비운다(사람이 정함) */
@media (max-width: 767px) {
  .photo-viewer {
    width: calc(100% - 2 * var(--space-8));
  }
}
</style>
