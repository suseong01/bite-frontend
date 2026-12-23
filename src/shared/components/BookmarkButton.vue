<script setup lang="ts">
// 가게 목록의 저장 버튼 (S05, S06). 원과 그림의 크기는 --bookmark-size, --bookmark-icon-size로 쓰는 곳이 정한다.
import { ref } from 'vue'

defineProps<{ on: boolean }>()

// 누른 순간에만 튀게 한다. 저장 여부를 불러와 켜질 때는 움직이지 않는다
const pressed = ref(false)
</script>

<template>
  <button
    type="button"
    class="bookmark"
    :class="{ 'bookmark--on': on, 'bookmark--pop': on && pressed }"
    aria-label="가게 저장"
    :aria-pressed="on"
    @click="pressed = true"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z" /></svg>
  </button>
</template>

<style scoped>
.bookmark {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--bookmark-size);
  height: var(--bookmark-size);
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-surface-sub);
  color: var(--color-text-sub);
  cursor: pointer;
}

.bookmark:hover {
  background: var(--color-surface-hover);
}

.bookmark svg {
  width: var(--bookmark-icon-size);
  height: var(--bookmark-icon-size);
  fill: none;
  stroke: currentcolor;
  stroke-width: 1.8;
  stroke-linejoin: round;
}

.bookmark--on {
  color: var(--color-brand);
}

.bookmark--on svg {
  fill: currentcolor;
}

.bookmark--pop svg {
  animation: bookmark-pop var(--duration-move) var(--ease-pop);
}

@keyframes bookmark-pop {
  from {
    transform: scale(var(--scale-pop));
  }
}
</style>
