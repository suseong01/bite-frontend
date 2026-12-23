<script setup lang="ts">
// FUNC-STORE-008 한국관광공사 사진의 출처 한 줄. 목록은 `some`을 켜 목록 아래에 한 번만 둔다.
defineProps<{ some?: boolean }>()
</script>

<template>
  <p class="photo-credit">{{ some ? '일부 가게 사진 출처: 한국관광공사' : '사진 출처: 한국관광공사' }}</p>
</template>

<style scoped>
.photo-credit {
  margin: 0;
  color: var(--color-text-sub);
  font-size: var(--font-size-small);
}
</style>
