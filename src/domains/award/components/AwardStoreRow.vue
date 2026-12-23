<script setup lang="ts">
// FUNC-AWARD-002, FUNC-AWARD-003 선정 가게 행 (API-AWARD-003 items[] 하나). 가나다순이라 순위 번호가 없다.
// 디자인 기준: 와이어프레임 `BITE 100 선정 · 웹`/`BITE 100 선정 · 모바일 웹`
import { computed, ref } from 'vue'

import AwardBadge from '@/shared/components/AwardBadge.vue'
import BookmarkButton from '@/shared/components/BookmarkButton.vue'
import PhotoViewer from '@/shared/components/PhotoViewer.vue'
import { vDragScroll } from '@/shared/utils/dragScroll'
import { storeAreaLabel } from '@/shared/utils/regionName'

import type { AwardSelectionItem } from '../types/award'

const props = defineProps<{
  item: AwardSelectionItem
  nationwide: boolean
  /** 보여 줄 사진. 명단 응답에는 1장뿐이라 쓰는 화면이 채워 넘긴다 */
  photos: string[]
  /** 고른 연도와 카드. 응답의 badges는 최근 연도라 지난 연도 명단과 다를 수 있어 쓰지 않는다 */
  badge: { label: string; year: number; dark: boolean }
  /** 저장한 가게인지 */
  wished: boolean
  /** 저장·해제에 실패한 이유 */
  wishError?: string
}>()
defineEmits<{ wish: [] }>()

const opened = ref<number | null>(null)
const store = computed(() => props.item.store)
const score = computed(() => (store.value.weightedScore === null ? '-' : store.value.weightedScore.toFixed(2)))
const statusLabel = computed(() =>
  store.value.status === 'SUSPENDED' ? '휴업 중' : store.value.status === 'CLOSED' ? '폐업' : '',
)
const meta = computed(() =>
  [
    storeAreaLabel(store.value.regionName, store.value.areaName, props.nationwide),
    store.value.specialtyName ?? store.value.categoryName,
    statusLabel.value,
  ]
    .filter(Boolean)
    .join(' · '),
)
</script>

<template>
  <li class="award-row">
    <div class="award-row__body">
      <span class="award-row__head">
        <RouterLink :to="{ name: 'store-detail', params: { storeId: store.storeId } }" class="award-row__name">
          {{ store.name }}
        </RouterLink>
        <span v-if="item.consecutiveYears >= 2" class="award-row__streak">
          {{ item.consecutiveYears }}년 연속 선정
        </span>
      </span>
      <span class="award-row__info">
        <b class="award-row__score">
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6-4.9-4.5 6.6-.8z" />
          </svg>
          {{ score }}
        </b>
        (리뷰 {{ store.reviewCount }}) · {{ meta }}
      </span>
      <span v-if="wishError" class="award-row__error" role="alert">{{ wishError }}</span>
    </div>

    <div class="award-row__side">
      <AwardBadge v-bind="badge" size="row" />
      <!-- 폐업 가게는 저장할 수 없어 저장해 둔 사람에게만 해제용으로 보인다 -->
      <BookmarkButton
        v-if="store.status !== 'CLOSED' || wished"
        class="award-row__bookmark"
        :on="wished"
        @click="$emit('wish')"
      />
    </div>

    <div v-if="photos.length" v-drag-scroll class="award-row__photos">
      <button
        v-for="(url, index) in photos"
        :key="index"
        type="button"
        class="award-row__photo"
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
.award-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  align-content: start;
  column-gap: var(--space-4);
  padding: var(--space-7) 0;
  border-top: 1px solid var(--color-border-sub);
}

.award-row__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
}

.award-row__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.award-row__name {
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: var(--font-size-title);
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  text-decoration: none;
}

.award-row__streak {
  padding: 1px var(--space-2);
  border-radius: var(--radius-sm);
  background: var(--color-streak-bg);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-bold);
  color: var(--color-streak-text);
}

.award-row__info {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.award-row__score {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--color-text);
}

.award-row__score svg {
  fill: var(--color-rating);
}

.award-row__photos {
  display: flex;
  grid-column: 1;
  gap: var(--space-2);
  margin-top: var(--space-5);
  overflow-x: auto;
  scrollbar-width: none;
}

.award-row__photo {
  flex: none;
  width: var(--size-award-photo-width);
  height: var(--size-award-photo-height);
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--color-surface-sub);
  cursor: pointer;
}

.award-row__photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 웹: 뱃지가 사진 줄을 밀어내지 않게 두 줄에 걸친다 */
.award-row__side {
  display: flex;
  grid-row: 1 / span 2;
  grid-column: 2;
  align-items: center;
  gap: var(--space-4);
}

.award-row__bookmark {
  --bookmark-size: var(--control-height-button);
  --bookmark-icon-size: var(--font-size-title);
}

.award-row__error {
  font-size: var(--font-size-body-sm);
  color: var(--color-danger);
}

@media (max-width: 767px) {
  .award-row {
    column-gap: var(--space-3);
    padding: var(--space-7) var(--space-5);
  }

  .award-row__side {
    grid-row: 1;
  }

  .award-row__bookmark {
    --bookmark-size: var(--size-bookmark-button);
  }

  /* 사진 줄은 카드 오른쪽 끝까지 이어진다 */
  .award-row__photos {
    grid-column: 1 / -1;
    gap: var(--space-1);
    margin-top: var(--space-4);
    margin-right: calc(-1 * var(--space-5));
    padding-right: var(--space-5);
  }

  .award-row__body {
    gap: var(--space-2);
  }

  .award-row__name {
    font-size: var(--font-size-body-lg);
  }

  .award-row__info {
    font-size: var(--font-size-small);
  }
}
</style>
