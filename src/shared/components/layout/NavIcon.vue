<script setup lang="ts">
// 공통 내비게이션 아이콘. 크기는 부모가 width/height로 정하고, 색은 currentColor를 따른다.
defineProps<{ paths: string[] }>()
</script>

<template>
  <svg
    class="nav-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path v-for="d in paths" :key="d" :d="d" />
  </svg>
</template>

<style scoped>
.nav-icon {
  width: 100%;
  height: 100%;
}
</style>
