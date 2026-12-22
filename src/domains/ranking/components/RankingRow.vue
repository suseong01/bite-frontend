<script setup lang="ts">
// FUNC-RANKING-003 랭킹 순위 행 (API-RANKING-001 items[] 하나). 디자인 기준: 와이어프레임 `랭킹 · 웹`/`랭킹 · 모바일 웹`
import { computed } from 'vue'

import { storeAreaLabel } from '@/shared/utils/regionName'

import type { RankingItem } from '../types/ranking'

const MAX_PHOTOS = 5

const props = defineProps<{ item: RankingItem; nationwide: boolean }>()

const store = computed(() => props.item.store)
const score = computed(() => (store.value.weightedScore === null ? '-' : store.value.weightedScore.toFixed(2)))
// 명세에는 대표 사진 thumbnailUrl 1장뿐이다. 사진 목록 필드가 생기면 여기만 바꾼다.
const photos = computed(() => (store.value.thumbnailUrl ? [store.value.thumbnailUrl] : []).slice(0, MAX_PHOTOS))
const statusLabel = computed(() =>
  store.value.status === 'SUSPENDED' ? '휴업 중' : store.value.status === 'CLOSED' ? '폐업' : '',
)
const meta = computed(() =>
  [
    store.value.specialtyName ?? store.value.categoryName,
    storeAreaLabel(store.value.regionName, store.value.areaName, props.nationwide),
    statusLabel.value,
  ]
    .filter(Boolean)
    .join(' · '),
)
</script>

<template>
  <li class="ranking-row">
    <span class="ranking-row__rank" :class="{ 'ranking-row__rank--top': item.rank <= 3 }">{{ item.rank }}</span>

    <div class="ranking-row__body">
      <RouterLink :to="{ name: 'store-detail', params: { storeId: store.storeId } }" class="ranking-row__name">
        {{ store.name }}
      </RouterLink>
      <span class="ranking-row__info">
        <b class="ranking-row__score">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
          </svg>
          {{ score }}
        </b>
        (리뷰 {{ store.reviewCount }}) · {{ meta }}
      </span>
    </div>

    <div class="ranking-row__side">
      <span
        v-for="(award, index) in store.badges.bite100"
        :key="`${award.year}-${award.regionName}-${award.categoryName}`"
        class="ranking-row__badge"
        :class="{ 'ranking-row__badge--dark': index > 0 }"
        role="img"
        :aria-label="`${award.categoryName} ${award.year} BITE 100 뱃지`"
      >
        <span class="ranking-row__badge-top">BITE 100</span>
        <span class="ranking-row__badge-mid">{{ award.categoryName }}</span>
        <span class="ranking-row__badge-bottom">{{ award.year }}</span>
      </span>
      <!-- TODO: 저장 API 연동 시 동작 연결. 지금은 그림만 있고 동작하지 않는다(사람 결정) -->
      <button type="button" class="ranking-row__bookmark" aria-label="가게 저장" aria-pressed="false" disabled>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z" /></svg>
      </button>
    </div>

    <div v-if="photos.length" class="ranking-row__photos">
      <img v-for="url in photos" :key="url" :src="url" alt="" class="ranking-row__photo" loading="lazy" />
    </div>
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

.ranking-row__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}

.ranking-row__name {
  align-self: flex-start;
  font-size: var(--font-size-store-name);
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  text-decoration: none;
}

.ranking-row__info {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--font-size-store-meta);
  color: var(--color-text-sub);
}

.ranking-row__score {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--font-size-store-score);
  color: var(--color-text);
}

.ranking-row__score svg {
  fill: var(--color-rating);
}

.ranking-row__side {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.ranking-row__badge {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: var(--size-award-badge);
  height: var(--size-award-badge);
  border: 1px solid var(--color-surface);
  border-radius: var(--radius-full);
  background: var(--color-badge-bite100);
  box-shadow: 0 0 0 1px var(--color-badge-bite100);
  color: var(--color-text-inverse);
  font-weight: var(--font-weight-bold);
  line-height: 1.1;
  text-align: center;
}

.ranking-row__badge--dark {
  background: var(--color-text);
  box-shadow: 0 0 0 1px var(--color-text);
}

.ranking-row__badge-top {
  font-size: var(--font-size-badge-top);
  letter-spacing: 0.08em;
}

.ranking-row__badge-mid {
  max-width: calc(var(--size-award-badge) * 0.82);
  overflow: hidden;
  font-size: var(--font-size-badge-mid);
  line-height: 1.15;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.ranking-row__badge-bottom {
  font-size: var(--font-size-badge-bottom);
}

.ranking-row__bookmark {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--size-bookmark-button);
  height: var(--size-bookmark-button);
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-surface-sub);
  color: var(--color-text-sub);
}

.ranking-row__bookmark svg {
  fill: none;
  stroke: currentcolor;
  stroke-width: 1.8;
  stroke-linejoin: round;
}

.ranking-row__bookmark:disabled {
  cursor: default;
}

.ranking-row__photos {
  display: flex;
  grid-column: 2 / -1;
  gap: var(--space-2);
  margin-top: var(--space-3);
  overflow-x: auto;
}

.ranking-row__photo {
  flex: none;
  width: var(--size-store-photo-width);
  height: var(--size-store-photo-height);
  border-radius: var(--radius-store-photo);
  background: var(--color-surface-sub);
  object-fit: cover;
}

@media (max-width: 767px) {
  .ranking-row {
    column-gap: var(--space-3);
    margin: 0 var(--space-4) var(--space-3);
    padding: var(--space-5);
    border-top: 0;
    border-radius: var(--radius-xl);
    background: var(--color-surface);
    box-shadow: var(--shadow-card);
  }

  .ranking-row__body {
    gap: var(--space-1);
  }

  .ranking-row__info {
    gap: var(--space-1);
  }

  .ranking-row__side {
    gap: var(--space-1);
  }

  .ranking-row__bookmark {
    margin-left: var(--space-1);
  }

  /* 사진 줄은 화면 오른쪽 끝까지 이어지며 가로로 스크롤된다 */
  .ranking-row__photos {
    gap: var(--space-1);
    margin-top: var(--space-2);
    margin-right: calc(-1 * var(--space-5));
    padding-right: var(--space-5);
  }
}
</style>
