<script setup lang="ts">
// FUNC-STORE-008 리뷰 사진이 없는 가게의 대표사진 1장 (API-STORE-005 imageUrl). 보드에 없어 갤러리 1장과 같은 크기로 둔다.
import { ref } from 'vue'

import PhotoCredit from '@/shared/components/PhotoCredit.vue'
import PhotoViewer from '@/shared/components/PhotoViewer.vue'

import type { StoreDetailResponse } from '../types/store'

defineProps<{ url: string; source: StoreDetailResponse['imageSource'] }>()

const opened = ref(false)
</script>

<template>
  <figure class="cover">
    <button type="button" class="cover__photo" aria-label="가게 대표사진 크게 보기" @click="opened = true">
      <img :src="url" alt="" />
    </button>
    <figcaption v-if="source === 'TOUR_API'" class="cover__credit"><PhotoCredit /></figcaption>
    <PhotoViewer v-if="opened" :photos="[{ url }]" :start="0" :credit="source === 'TOUR_API'" @close="opened = false" />
  </figure>
</template>

<style scoped>
.cover {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
}

.cover__photo {
  width: 100%;
  height: calc(var(--size-detail-photo-row) * 2 + var(--space-4));
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: var(--radius-lg);
  background: var(--color-surface-sub);
  cursor: pointer;
}

.cover__photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

@media (max-width: 767px) {
  .cover__photo {
    height: var(--size-detail-hero-height);
    border-radius: 0;
  }

  .cover__credit {
    padding: 0 var(--space-4);
  }
}
</style>
