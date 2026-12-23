<script setup lang="ts">
// FUNC-RANKING-003 랭킹 순위 행 (API-RANKING-001 items[] 하나). 디자인 기준: 와이어프레임 `랭킹 · 웹`/`랭킹 · 모바일 웹`
import { computed, ref } from 'vue'

import BookmarkButton from '@/shared/components/BookmarkButton.vue'
import PhotoViewer from '@/shared/components/PhotoViewer.vue'
import StoreRowInfo from '@/shared/components/StoreRowInfo.vue'
import { vDragScroll } from '@/shared/utils/dragScroll'

import type { RankingItem } from '../types/ranking'
import RankingBadge from './RankingBadge.vue'

const MAX_PHOTOS = 5

/** wished: 저장한 가게인지. wishError: 저장·해제에 실패한 이유 */
const props = defineProps<{ item: RankingItem; nationwide: boolean; wished: boolean; wishError?: string }>()
defineEmits<{ wish: [] }>()

const opened = ref<number | null>(null)
const store = computed(() => props.item.store)
const photos = computed(() => store.value.thumbnailUrls.slice(0, MAX_PHOTOS))
</script>

<template>
  <li class="ranking-row">
    <span class="ranking-row__rank" :class="{ 'ranking-row__rank--top': item.rank <= 3 }">{{ item.rank }}</span>

    <StoreRowInfo :store="store" :nationwide="nationwide" :wish-error="wishError" />

    <div class="ranking-row__side">
      <RankingBadge :store="store" />
      <!-- 폐업 가게는 저장할 수 없어 저장해 둔 사람에게만 해제용으로 보인다 -->
      <BookmarkButton
        v-if="store.status !== 'CLOSED' || wished"
        class="ranking-row__bookmark"
        :on="wished"
        @click="$emit('wish')"
      />
    </div>

    <div v-if="photos.length" v-drag-scroll class="ranking-row__photos">
      <button
        v-for="(url, index) in photos"
        :key="index"
        type="button"
        class="ranking-row__photo"
        :aria-label="`${store.name} 사진 ${index + 1} 크게 보기`"
        @click="opened = index"
      >
        <img :src="url" alt="" loading="lazy" />
      </button>
    </div>
    <PhotoViewer
      v-if="opened !== null"
      :photos="photos.map((url) => ({ url }))"
      :start="opened"
      :credit="store.thumbnailSource === 'TOUR_API'"
      @close="opened = null"
    />
  </li>
</template>

<style scoped>
/* 웹: 순위 | 정보 | 뱃지·북마크, 사진은 정보 아래. 모바일: 같은 칸 배치에 사진 줄이 정보 칸부터 시작 */
.ranking-row {
  display: grid;
  grid-template-columns: var(--size-rank-column) minmax(0, 1fr) auto;
  align-items: start;
  column-gap: var(--space-8);
  padding: var(--space-8) 0;
  border-top: 1px solid var(--color-border-sub);
}

.ranking-row__rank {
  text-align: center;
  font-size: var(--font-size-rank-number-sub);
  font-weight: var(--font-weight-bold);
  font-style: italic;
  color: var(--color-text);
}

/* 1~3위는 한 단계 크고 강조색이다 */
.ranking-row__rank--top {
  font-size: var(--font-size-rank-number);
  color: var(--color-brand);
}

.ranking-row__side {
  display: flex;
  align-items: center;
  gap: var(--space-6);
}

.ranking-row__bookmark {
  --bookmark-size: var(--size-bookmark-button);
  --bookmark-icon-size: var(--icon-size-rail);
}

.ranking-row__photos {
  display: flex;
  grid-column: 2 / -1;
  gap: var(--space-2);
  margin-top: var(--space-5);
  overflow-x: auto;
}

.ranking-row__photo {
  flex: none;
  width: var(--size-store-photo-width);
  height: var(--size-store-photo-height);
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: var(--radius-store-photo);
  background: var(--color-surface-sub);
  cursor: pointer;
}

.ranking-row__photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

@media (max-width: 767px) {
  .ranking-row {
    column-gap: var(--space-1);
    margin: 0 var(--space-4) var(--space-3);
    padding: var(--space-7) var(--space-5);
    border-top: 0;
    border-radius: var(--radius-xl);
    background: var(--color-surface);
    box-shadow: var(--shadow-card);
  }

  .ranking-row__side {
    gap: var(--space-2);
  }

  .ranking-row__bookmark {
    --bookmark-icon-size: var(--font-size-title);
  }

  /* 사진 줄은 화면 오른쪽 끝까지 이어지며 가로로 스크롤된다 */
  .ranking-row__photos {
    gap: var(--space-1);
    margin-top: var(--space-4);
    margin-right: calc(-1 * var(--space-5));
    padding-right: var(--space-5);
  }
}
</style>
