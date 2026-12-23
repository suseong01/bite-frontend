<script setup lang="ts">
// 리뷰 카드 본문. 3줄까지 보이고, 넘치면 글 아래 왼쪽의 "더보기"로 펼친다(사람이 정함).
// 카드 크기가 같도록 글 길이와 상관없이 "더보기" 줄까지 자리를 차지한다. 글자 크기와 색은 쓰는 카드가 정한다.
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'

const props = withDefaults(defineProps<{ content: string; focusable?: boolean }>(), { focusable: true })

const text = useTemplateRef<HTMLElement>('text')
const expanded = ref(false)
const overflowing = ref(false)
let observer: ResizeObserver | null = null

function measure() {
  // 펼친 동안에는 잴 수 없으므로 "접기"를 그대로 둔다
  if (!text.value || expanded.value) return
  overflowing.value = text.value.scrollHeight > text.value.clientHeight + 1
}

watch(() => props.content, measure, { flush: 'post' })

onMounted(() => {
  measure()
  observer = new ResizeObserver(measure)
  observer.observe(text.value!)
  // 글꼴이 늦게 오면 줄 수가 달라진다
  document.fonts.addEventListener('loadingdone', measure)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  document.fonts.removeEventListener('loadingdone', measure)
})
</script>

<template>
  <div class="review-text" :class="{ 'review-text--expanded': expanded }">
    <p ref="text" class="review-text__content" v-text="content" />
    <button
      v-if="overflowing"
      type="button"
      class="review-text__toggle"
      :aria-expanded="expanded"
      :tabindex="focusable ? undefined : -1"
      @click="expanded = !expanded"
    >
      {{ expanded ? '접기' : '더보기' }}
    </button>
  </div>
</template>

<style scoped>
/* 글 3줄 + "더보기" 1줄 */
.review-text {
  min-width: 0;
  min-height: 4lh;
}

.review-text__content {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
}

.review-text--expanded .review-text__content {
  display: block;
}

.review-text__toggle {
  display: block;
  padding: 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-body-sm);
  font-weight: var(--font-weight-semibold);
  line-height: inherit;
  color: var(--color-text-sub);
  cursor: pointer;
}
</style>
