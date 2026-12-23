<script setup lang="ts">
// S06 BITE 100 선정 (FUNC-AWARD-002, FUNC-AWARD-003, FUNC-MYP-001, FUNC-MYP-002). 디자인 기준: 와이어프레임 `BITE 100 선정 · 웹`/`BITE 100 선정 · 모바일 웹`
// 쓰는 API: API-AWARD-001, API-AWARD-002, API-AWARD-003, API-STORE-006, API-COMMON-001, API-COMMON-002, API-MYP-001, API-MYP-002, API-MYP-004
import { computed, onMounted, ref } from 'vue'

import { AwardGroupCard, AwardStoreRow, fetchAwardGroups, fetchAwardSelections, fetchAwardYears } from '@/domains/award'
import { fetchCategories, fetchRegions } from '@/domains/common'
import { fetchStorePhotos } from '@/domains/store'
import GuideDialog from '@/shared/components/GuideDialog.vue'
import RankingTabs from '@/shared/components/RankingTabs.vue'
import PhotoCredit from '@/shared/components/PhotoCredit.vue'
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from '@/shared/components/state'
import { vDragScroll } from '@/shared/utils/dragScroll'
import { hasTourPhoto } from '@/shared/utils/photoSource'

import { AWARD_GUIDE } from './award/awardGuide'
import { useAwardBoard } from './award/awardList'
import { useAwardPhotos } from './award/awardPhotos'
import { useMemberWishes } from './useMemberWishes'

const EMPTY_MESSAGE = 'BITE 100은 매년 초 발표돼요'

const {
  years,
  year,
  foods,
  areas,
  selected,
  loading,
  error,
  items,
  listLoading,
  listError,
  hasNext,
  loadingMore,
  moreError,
  loadBoard,
  loadList,
  loadMore,
  pickYear,
  pickCard,
} = useAwardBoard({
  fetchYears: fetchAwardYears,
  fetchRegions,
  fetchCategories,
  fetchGroups: fetchAwardGroups,
  fetchSelections: fetchAwardSelections,
})

const rows = computed(() =>
  [
    { id: 'award-food', title: '음식 분야', cards: foods.value },
    { id: 'award-area', title: '지역', cards: areas.value },
  ].filter((row) => row.cards.length),
)
const guideOpen = ref(false)
// 카드는 처음 한 번만 순서대로 떠오른다. 카드가 많아도 기다리지 않게 앞의 몇 장까지만 늦춘다
const STAGGER_MAX = 6
const yearPicked = ref(false)

function changeYear(next: number) {
  yearPicked.value = true
  void pickYear(next)
}
const { wishes, failed: wishFailed, toggle: toggleWish } = useMemberWishes()
const { photosOf, vLoadPhotos } = useAwardPhotos(async (storeId, size) =>
  (await fetchStorePhotos(String(storeId), { size })).items.map((photo) => photo.url),
)

onMounted(loadBoard)
</script>

<template>
  <section class="award-page">
    <header class="award-page__head">
      <div class="page-container inner--head">
        <RankingTabs current="award" />
        <h1 class="award-page__title">{{ year === null ? 'BITE 100' : `BITE 100 · ${year}` }}</h1>
        <button type="button" class="award-page__guide" aria-haspopup="dialog" @click="guideOpen = true">
          선정 기준 보기
        </button>
        <div v-if="years.length" class="award-page__years" role="group" aria-label="선정 연도">
          <button
            v-for="y in years"
            :key="y"
            type="button"
            class="year"
            :class="{ 'year--on': y === year }"
            :aria-pressed="y === year"
            @click="changeYear(y)"
          >
            {{ y }}
          </button>
        </div>
      </div>
    </header>

    <main class="page-container inner--body">
      <LoadingState v-if="loading" class="award-page__panel">
        <SkeletonBlock v-for="n in 4" :key="n" variant="rect" height="var(--size-award-photo-height)" />
      </LoadingState>
      <div v-else-if="error" class="award-page__panel">
        <ErrorState :message="error" @retry="loadBoard" />
      </div>
      <EmptyState v-else-if="!rows.length || !selected" class="award-page__panel" :message="EMPTY_MESSAGE" />
      <template v-else>
        <section v-for="row in rows" :key="row.id" class="award-page__group" :aria-labelledby="row.id">
          <h2 :id="row.id" class="award-page__group-title">{{ row.title }}</h2>
          <div v-drag-scroll class="award-page__cards">
            <AwardGroupCard
              v-for="(card, index) in row.cards"
              :key="`${card.regionId}-${card.categoryId}`"
              :label="card.label"
              :badge-label="card.badgeLabel"
              :dark="card.dark"
              :count="card.count"
              :year="year!"
              :selected="card === selected"
              :class="yearPicked ? 'motion-fade' : 'motion-rise'"
              :style="{ '--motion-index': Math.min(index, STAGGER_MAX) }"
              @select="pickCard(card)"
            />
          </div>
        </section>

        <section class="award-page__list" aria-labelledby="award-list">
          <div class="award-page__list-head">
            <h2 id="award-list" class="award-page__list-title">{{ selected.label }} BITE 100 · {{ year }}</h2>
            <span class="award-page__total">선정 {{ selected.count }}곳 · 가나다순</span>
          </div>

          <LoadingState v-if="listLoading" class="award-page__list-state">
            <SkeletonBlock v-for="n in 4" :key="n" variant="rect" height="var(--size-award-photo-height)" />
          </LoadingState>
          <div v-else-if="listError" class="award-page__list-state">
            <ErrorState :message="listError" @retry="loadList" />
          </div>
          <EmptyState v-else-if="!items.length" :message="EMPTY_MESSAGE" />
          <template v-else>
            <ul class="award-page__rows motion-fade">
              <AwardStoreRow
                v-for="item in items"
                :key="item.store.storeId"
                v-load-photos="item.store"
                :item="item"
                :photos="photosOf(item.store)"
                :nationwide="!selected.dark"
                :badge="{ label: selected.badgeLabel, year: year!, dark: selected.dark }"
                :wished="wishes.has(item.store.storeId)"
                :wish-error="wishFailed?.storeId === item.store.storeId ? wishFailed.message : undefined"
                @wish="toggleWish(item.store.storeId)"
              />
            </ul>
            <p v-if="moreError" class="award-page__more-error" role="alert">{{ moreError }}</p>
            <button v-if="hasNext" type="button" class="award-page__more" :disabled="loadingMore" @click="loadMore">
              {{ loadingMore ? '불러오는 중' : '선정 가게 더 보기' }}
            </button>
            <PhotoCredit v-if="hasTourPhoto(items.map((item) => item.store))" class="award-page__credit" some />
          </template>
        </section>
      </template>
    </main>

    <GuideDialog :open="guideOpen" title="BITE 100 선정 기준" :sections="AWARD_GUIDE" @close="guideOpen = false" />
  </section>
</template>

<style scoped>
/* 값은 와이어프레임 `BITE 100 선정 · 웹`/`BITE 100 선정 · 모바일 웹` 보드 기준 */
.award-page {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  letter-spacing: var(--letter-spacing-tight);
  word-break: keep-all;
}

/* 상단: 탭 + 제목 + 연도 */
.inner--head {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding-top: var(--space-10);
}

.award-page__title {
  margin: 0;
  font-size: var(--font-size-page-title);
  font-weight: var(--font-weight-bold);
  line-height: var(--line-height-page-title);
}

.award-page__guide {
  align-self: flex-start;
  padding: 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-body);
  color: var(--color-text-weak);
  text-decoration: underline;
  cursor: pointer;
}

.award-page__years {
  display: flex;
  gap: var(--space-2);
  margin-top: var(--space-3);
  overflow-x: auto;
}

.year {
  flex: none;
  height: var(--control-height-button);
  padding: 0 var(--space-5);
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-mute);
  cursor: pointer;
  transition:
    background-color var(--duration-hover) var(--ease-out),
    color var(--duration-hover) var(--ease-out);
}

.year:hover {
  background: var(--color-surface-sub);
}

.year--on,
.year--on:hover {
  background: var(--color-brand-soft);
  font-weight: var(--font-weight-bold);
  color: var(--color-brand);
}

/* 본문 */
.inner--body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-9);
  padding-top: var(--space-10);
  padding-bottom: var(--space-10);
}

.award-page__group {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.award-page__group-title {
  margin: 0;
  font-size: var(--font-size-title-sm);
}

.award-page__cards {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.award-page__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding-top: var(--space-7);
  border-top: 2px solid var(--color-text);
}

.award-page__list-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: var(--space-4);
  padding-bottom: var(--space-2);
}

.award-page__list-title {
  margin: 0;
  font-size: var(--font-size-heading-lg);
}

.award-page__total {
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.award-page__rows {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-content: start;
  column-gap: var(--space-10);
  margin: 0;
  padding: 0;
  list-style: none;
}

.award-page__more-error {
  margin: 0;
  text-align: center;
  font-size: var(--font-size-body-sm);
  color: var(--color-text-sub);
}

.award-page__more {
  align-self: center;
  height: var(--space-9);
  margin-top: var(--space-4);
  padding: 0 var(--space-7);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  cursor: pointer;
}

/* 모바일: 회색 바탕 위에 구역마다 흰 카드. 카드 줄은 가로로 넘긴다 */
@media (max-width: 767px) {
  .award-page {
    background: var(--color-surface-sub);
    /* 하단 바 뒤까지 회색이 이어지게 한다 (AppLayout이 하단 바만큼 아래 여백을 둔다) */
    min-height: calc(100dvh - var(--header-height-mobile));
    margin-bottom: calc(-1 * var(--tabbar-height));
    padding-bottom: var(--tabbar-height);
  }

  .inner--head {
    gap: var(--space-4);
    padding-top: var(--space-6);
  }

  .award-page__guide {
    font-size: var(--font-size-body-sm);
  }

  .award-page__years {
    margin-top: 0;
  }

  .year {
    padding: 0 var(--space-5);
  }

  .year:not(.year--on):hover {
    background: transparent;
  }

  /* 회색 바탕에서는 웹의 옅은 파란색이 묻혀 진한 색을 쓴다 */
  .year--on,
  .year--on:hover {
    background: var(--color-brand);
    color: var(--color-text-inverse);
  }

  .inner--body {
    width: 100%;
    max-width: none;
    gap: var(--space-4);
    padding: var(--space-4) var(--space-4) var(--space-7);
  }

  .award-page__panel {
    padding: var(--space-5);
    border-radius: var(--radius-xl);
    background: var(--color-surface);
  }

  .award-page__group,
  .award-page__list {
    padding: var(--space-6) 0 var(--space-5);
    border-top: 0;
    border-radius: var(--radius-xl);
    background: var(--color-surface);
  }

  .award-page__group-title {
    margin: 0 var(--space-5);
  }

  .award-page__cards {
    flex-wrap: nowrap;
    overflow-x: auto;
    padding: 0 var(--space-5) var(--space-1);
  }

  .award-page__list {
    gap: var(--space-2);
    padding-bottom: var(--space-7);
  }

  .award-page__list-head {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-2);
    padding: 0 var(--space-5) var(--space-2);
  }

  .award-page__list-title {
    font-size: var(--font-size-heading);
  }

  .award-page__total {
    font-size: var(--font-size-small);
  }

  .award-page__list-state {
    padding: 0 var(--space-5);
  }

  .award-page__rows {
    grid-template-columns: minmax(0, 1fr);
  }

  .award-page__credit {
    padding: 0 var(--space-5);
  }
}
</style>
