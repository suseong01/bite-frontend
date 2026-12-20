<script setup lang="ts">
// 임시 화면. 이동 대상 화면이 만들어지면 라우터에서 실제 화면으로 교체한다.
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section class="placeholder">
    <h1 class="placeholder__title">{{ route.meta.title }}</h1>
    <p class="placeholder__text">준비 중인 화면입니다.</p>
  </section>
</template>

<style scoped>
.placeholder {
  max-width: var(--container-max);
  margin: 0 auto;
  padding: var(--space-8);
}

.placeholder__title {
  margin: 0 0 var(--space-3);
  font-size: var(--font-size-heading-lg);
}

.placeholder__text {
  margin: 0;
  color: var(--color-text-mute);
}
</style>
