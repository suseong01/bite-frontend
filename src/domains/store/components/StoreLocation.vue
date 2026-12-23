<script setup lang="ts">
// FUNC-STORE-008, FUNC-STORE-011 위치: 지도, 주소, 카카오 장소 링크. 좌표가 없으면 주소만 보여 준다.
// 디자인 기준: 와이어프레임 `가게 상세 · 웹`/`가게 상세 · 모바일 웹`의 지도 영역
import { computed } from 'vue'

import KakaoMap from '@/shared/components/KakaoMap.vue'

const props = defineProps<{
  name: string
  lat: number | null
  lng: number | null
  address: string | null
  kakaoPlaceUrl: string | null
  /** 지도 탭의 큰 지도. 아니면 홈 탭의 미리보기(끌기·확대 없음) */
  large?: boolean
}>()

const position = computed(() => (props.lat === null || props.lng === null ? null : { lat: props.lat, lng: props.lng }))
const markers = computed(() => (position.value ? [{ id: 'store', label: props.name, ...position.value }] : []))
</script>

<template>
  <div class="store-location" :class="{ 'store-location--large': large }">
    <KakaoMap v-if="position" class="store-location__map" :center="position" :markers="markers" :interactive="large" />
    <div class="store-location__row">
      <p class="store-location__address">{{ address ?? '-' }}</p>
      <a v-if="kakaoPlaceUrl" :href="kakaoPlaceUrl" class="store-location__link" target="_blank" rel="noopener">
        카카오맵에서 보기 ›
      </a>
    </div>
  </div>
</template>

<style scoped>
.store-location {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.store-location__map {
  height: var(--size-detail-map-preview);
  border-radius: var(--radius-md);
}

.store-location--large .store-location__map {
  --map-pin-size: var(--size-map-pin-lg);

  height: var(--size-detail-map);
  border-radius: var(--radius-lg);
}

.store-location__row {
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
  /* 큰 지도는 좌우를 꽉 채우고, 아래 글만 여백을 둔다 */
  .store-location--large .store-location__map {
    border-radius: 0;
  }

  .store-location--large .store-location__row {
    padding: 0 var(--space-5);
  }

  .store-location__address,
  .store-location__link {
    font-size: var(--font-size-body);
  }
}
</style>
