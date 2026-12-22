<script setup lang="ts">
// FUNC-STORE-008 위치: 주소와 카카오 장소 링크. 카카오맵 지도는 SDK·키가 필요해 후속 이슈에서 넣는다.
// 디자인 기준: 와이어프레임 `가게 상세 · 웹`/`가게 상세 · 모바일 웹`의 지도 영역
defineProps<{ address: string | null; kakaoPlaceUrl: string | null }>()
</script>

<template>
  <div class="store-location">
    <p class="store-location__address">{{ address ?? '-' }}</p>
    <a v-if="kakaoPlaceUrl" :href="kakaoPlaceUrl" class="store-location__link" target="_blank" rel="noopener">
      카카오맵에서 보기 ›
    </a>
  </div>
</template>

<style scoped>
.store-location {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3) var(--space-5);
}

.store-location__address {
  margin: 0;
  font-size: var(--font-size-body-lg);
}

.store-location__link {
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-bold);
  color: var(--color-brand);
  text-decoration: none;
}

@media (max-width: 767px) {
  .store-location__address,
  .store-location__link {
    font-size: var(--font-size-body);
  }
}
</style>
