<script setup lang="ts">
// S08 별점 입력 (FUNC-REVIEW-001). 별을 누르거나 끌어서, 화살표 키로, 또는 숫자로 0.1 단위까지 고른다.
// 디자인 기준: 와이어프레임 `리뷰 쓰기 · 웹`/`리뷰 쓰기 · 모바일 웹`
import { computed, ref, watch } from 'vue'

import { clampRating, parseRating, RATING_MAX, RATING_MIN } from './reviewInput'

const STAR = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6-4.9-4.5 6.6-.8z'
const KEY_STEP: Record<string, number> = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1 }

/** 아직 고르지 않았으면 null */
const rating = defineModel<number | null>({ required: true })

const label = computed(() => rating.value?.toFixed(1) ?? '-')
const filled = computed(() => `${((rating.value ?? 0) / RATING_MAX) * 100}%`)

// 직접 입력 칸. 입력 중인 글자("4", "4.")를 지우지 않으려고 별점과 따로 둔다.
const text = ref('')
function syncText() {
  text.value = rating.value?.toFixed(1) ?? ''
}
watch(
  rating,
  (value) => {
    if (value !== parseRating(text.value)) syncText()
  },
  { immediate: true },
)

function onInput(event: Event) {
  text.value = (event.target as HTMLInputElement).value
  const value = parseRating(text.value)
  if (value !== null) rating.value = value
}

function onChange() {
  const value = Number(text.value)
  if (text.value !== '' && Number.isFinite(value)) rating.value = clampRating(value)
  syncText()
}

function pick(event: PointerEvent) {
  const { left, width } = (event.currentTarget as HTMLElement).getBoundingClientRect()
  rating.value = clampRating(((event.clientX - left) / width) * RATING_MAX)
}

function onPointerDown(event: PointerEvent) {
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  pick(event)
}

function onPointerMove(event: PointerEvent) {
  if (event.buttons === 1) pick(event)
}

function onKeydown(event: KeyboardEvent) {
  const step = KEY_STEP[event.key]
  if (!step) return
  event.preventDefault()
  rating.value = clampRating((rating.value ?? RATING_MIN) + (rating.value === null ? 0 : step))
}
</script>

<template>
  <div class="rating-input">
    <div class="rating-input__row">
      <div
        class="rating-input__stars"
        role="slider"
        tabindex="0"
        aria-label="별점. 누르거나 끌어서, 또는 화살표 키로 조절"
        :aria-valuemin="RATING_MIN"
        :aria-valuemax="RATING_MAX"
        :aria-valuenow="rating ?? undefined"
        :aria-valuetext="rating === null ? '선택 안 함' : `${label}점`"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @keydown="onKeydown"
      >
        <span class="rating-input__layer">
          <svg v-for="n in RATING_MAX" :key="n" viewBox="0 0 24 24" aria-hidden="true"><path :d="STAR" /></svg>
        </span>
        <span class="rating-input__layer rating-input__layer--on" :style="{ width: filled }">
          <svg v-for="n in RATING_MAX" :key="n" viewBox="0 0 24 24" aria-hidden="true"><path :d="STAR" /></svg>
        </span>
      </div>
      <b class="rating-input__score">{{ label }}</b>
    </div>
    <label class="rating-input__direct">
      직접 입력
      <input
        type="number"
        inputmode="decimal"
        :min="RATING_MIN"
        :max="RATING_MAX"
        step="0.1"
        :value="text"
        @input="onInput"
        @change="onChange"
      />
    </label>
  </div>
</template>

<style scoped>
.rating-input {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.rating-input__row {
  display: flex;
  align-items: center;
  gap: var(--space-7);
}

.rating-input__stars {
  position: relative;
  flex: none;
  cursor: pointer;
  touch-action: none;
}

.rating-input__layer {
  display: flex;
  overflow: hidden;
  pointer-events: none;
}

.rating-input__layer svg {
  flex: none;
  width: var(--size-rating-input-star);
  max-width: none;
  height: var(--size-rating-input-star);
  fill: var(--color-border-sub);
}

.rating-input__layer--on {
  position: absolute;
  inset: 0 auto 0 0;
}

.rating-input__layer--on svg {
  fill: var(--color-rating);
}

.rating-input__score {
  font-size: var(--font-size-rating-input);
  line-height: 1;
}

.rating-input__direct {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.rating-input__direct input {
  width: var(--size-rating-number-input);
  height: var(--control-height-button);
  padding: 0 var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  font-size: var(--font-size-body-lg);
  color: var(--color-text);
}

@media (max-width: 767px) {
  .rating-input__row {
    gap: var(--space-4);
  }

  .rating-input__direct input {
    border-radius: var(--radius-md);
    font-size: var(--font-size-title-sm); /* 아이폰은 16px보다 작은 입력창을 누르면 화면을 확대한다 */
  }
}
</style>
