<script setup lang="ts">
// S01 맛집 랭킹 Top 10 (FUNC-RANKING-003, FUNC-MYP-001, FUNC-MYP-002). API-RANKING-001, API-MYP-001, 002, 004
import { computed, onMounted, ref, watch } from 'vue'

import { fetchRankings, type RankingItem } from '@/domains/ranking'
import BookmarkButton from '@/shared/components/BookmarkButton.vue'
import SlidingTabs from '@/shared/components/SlidingTabs.vue'
import RatingStar from '@/shared/components/RatingStar.vue'
import PhotoCredit from '@/shared/components/PhotoCredit.vue'
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from '@/shared/components/state'
import { hasTourPhoto } from '@/shared/utils/photoSource'
import { storeAreaLabel } from '@/shared/utils/regionName'

import { scoreText } from './homeView'
import { useLoad } from '../useLoad'
import { useMemberWishes } from '../useMemberWishes'

const props = defineProps<{
  regionId: number
  regionLabel: string
  tabs: { id: number; label: string }[]
  tabsError: string
}>()

defineEmits<{ pick: [regionId: number]; retryTabs: [] }>()

const ranking = useLoad(() => fetchRankings({ regionId: props.regionId, limit: 10 }))
const { wishes, failed: wishFailed, toggle: toggleWish } = useMemberWishes()
const openId = ref<number | null>(null)
// Top 3은 처음 한 번만 순서대로 떠오르고, 지역을 바꾼 뒤에는 서서히 나타나기만 한다
const switched = ref(false)

// 필터가 아니라 받아 온 응답 기준이라 화면의 목록과 어긋나지 않는다.
const nationwide = computed(() => ranking.data.value?.region.regionId === 1)
const items = computed(() => ranking.data.value?.items ?? [])
const top = computed(() => items.value.slice(0, 3))
const rest = computed(() => items.value.slice(3))

function areaOf({ store }: RankingItem): string {
  return storeAreaLabel(store.regionName, store.areaName, nationwide.value)
}

function metaOf(item: RankingItem): string {
  const { store } = item
  const status = store.status === 'SUSPENDED' ? '휴업 중' : store.status === 'CLOSED' ? '폐업' : ''
  return [store.specialtyName ?? store.categoryName, areaOf(item), status].filter(Boolean).join(' · ')
}

watch(
  () => props.regionId,
  () => {
    openId.value = null
    switched.value = true
    ranking.load()
  },
)
onMounted(ranking.load)
</script>

<template>
  <section class="ranking" aria-labelledby="home-ranking-title">
    <div class="ranking__head">
      <h2 id="home-ranking-title" class="ranking__title">{{ regionLabel }} 맛집 랭킹</h2>
      <RouterLink :to="{ name: 'ranking' }" class="ranking__all">전체 보기 ›</RouterLink>
    </div>

    <ErrorState v-if="tabsError" :message="tabsError" @retry="$emit('retryTabs')" />
    <SlidingTabs v-else-if="tabs.length" :active="regionId" class="ranking__tabs" aria-label="지역 선택">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        class="ranking__tab"
        :class="{ 'ranking__tab--on': tab.id === regionId }"
        :aria-pressed="tab.id === regionId"
        @click="$emit('pick', tab.id)"
      >
        {{ tab.label }}
      </button>
    </SlidingTabs>

    <ErrorState v-if="ranking.error.value" :message="ranking.error.value" @retry="ranking.load" />
    <LoadingState v-else-if="ranking.loading.value">
      <SkeletonBlock variant="rect" height="var(--size-rank-photo)" />
      <SkeletonBlock />
      <SkeletonBlock width="60%" />
    </LoadingState>
    <EmptyState v-else-if="!items.length" message="조건에 맞는 랭킹이 아직 없어요" />
    <template v-else>
      <ol class="ranking__top">
        <li
          v-for="(item, index) in top"
          :key="item.store.storeId"
          class="top"
          :class="switched ? 'motion-fade' : 'motion-rise'"
          :style="{ '--motion-index': index }"
        >
          <RouterLink :to="{ name: 'store-detail', params: { storeId: item.store.storeId } }" class="top__link">
            <span class="top__photo">
              <img v-if="item.store.thumbnailUrl" :src="item.store.thumbnailUrl" alt="" loading="lazy" />
              <span class="top__rank" :class="`top__rank--${item.rank}`">
                {{ item.rank }}<span class="top__unit">위</span>
              </span>
            </span>
            <b class="top__name">{{ item.store.name }}</b>
            <span class="top__meta">
              <RatingStar class="top__score" :value="scoreText(item.store.weightedScore)" />
              <span class="top__count">리뷰 {{ item.store.reviewCount }}</span>
              · {{ metaOf(item) }}
            </span>
          </RouterLink>
          <!-- 모바일에만 있다. 폐업 가게는 저장할 수 없어 저장해 둔 사람에게만 해제용으로 보인다 -->
          <BookmarkButton
            v-if="item.store.status !== 'CLOSED' || wishes.has(item.store.storeId)"
            class="top__bookmark"
            :on="wishes.has(item.store.storeId)"
            @click="toggleWish(item.store.storeId)"
          />
          <span v-if="wishFailed?.storeId === item.store.storeId" class="top__error" role="alert">
            {{ wishFailed.message }}
          </span>
        </li>
      </ol>

      <ol v-if="rest.length" class="ranking__rest motion-fade" start="4">
        <li v-for="item in rest" :key="item.store.storeId" class="row">
          <div class="row__line">
            <RouterLink :to="{ name: 'store-detail', params: { storeId: item.store.storeId } }" class="row__link">
              <span class="row__rank">{{ item.rank }}</span>
              <b class="row__name">{{ item.store.name }}</b>
              <span class="row__meta">{{ metaOf(item) }}</span>
              <span class="row__area">{{ areaOf(item) }}</span>
              <RatingStar class="row__score" :value="scoreText(item.store.weightedScore)" />
            </RouterLink>
            <button
              type="button"
              class="row__toggle"
              :class="{ 'row__toggle--open': openId === item.store.storeId }"
              :aria-expanded="openId === item.store.storeId"
              aria-label="자세히 보기"
              @click="openId = openId === item.store.storeId ? null : item.store.storeId"
            >
              ⌄
            </button>
          </div>
          <div v-if="openId === item.store.storeId" class="row__detail">
            <span>{{ metaOf(item) }}</span>
            <span
              >누적 리뷰 <b>{{ item.store.reviewCount }}</b>개</span
            >
            <RouterLink :to="{ name: 'store-detail', params: { storeId: item.store.storeId } }">
              가게 상세 보기 ›
            </RouterLink>
          </div>
        </li>
      </ol>
      <RouterLink :to="{ name: 'ranking' }" class="ranking__more">랭킹 더 보기</RouterLink>
      <!-- 사진은 1~3위에만 있다 -->
      <PhotoCredit v-if="hasTourPhoto(top.map((item) => item.store))" some />
    </template>
  </section>
</template>

<style scoped>
.ranking {
  display: flex;
  flex-direction: column;
  gap: var(--space-7);
}

.ranking__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-5);
}

.ranking__title {
  margin: 0;
  font-size: var(--font-size-section);
  letter-spacing: var(--letter-spacing-tight);
}

.ranking__all {
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-sub);
  text-decoration: none;
}

.ranking__tabs {
  display: flex;
  gap: var(--space-3);
  overflow-x: auto;
  border-bottom: 1px solid var(--color-border-sub);
  scrollbar-width: none;
}

.ranking__tab {
  flex: none;
  height: var(--size-filter-tab-height);
  padding: 0 var(--space-5);
  border: 0;
  background: transparent;
  font-size: var(--font-size-filter-tab);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-sub);
  cursor: pointer;
}

.ranking__tab--on {
  font-weight: var(--font-weight-bold);
  color: var(--color-brand);
}

.ranking__top,
.ranking__rest {
  margin: 0;
  padding: 0;
  list-style: none;
}

.ranking__top {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-8);
}

.top__link {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  color: var(--color-text);
  text-decoration: none;
}

.top__photo {
  position: relative;
  display: block;
  height: var(--size-rank-photo);
  overflow: hidden;
  border-radius: var(--radius-xl);
  background: var(--color-surface-sub);
}

.top__photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.top__rank {
  position: absolute;
  top: var(--space-4);
  left: var(--space-4);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  background: var(--color-rank-badge-bg);
  color: var(--color-text-inverse);
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-bold);
}

.top__name {
  font-size: var(--font-size-title);
}

.top__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--font-size-body-lg);
  color: var(--color-text-sub);
}

.top__score,
.row__score {
  color: var(--color-text);
  font-weight: var(--font-weight-semibold);
}

.top .top__bookmark,
.top__error,
.row__area,
.row__toggle,
.row__detail,
.ranking__more {
  display: none;
}

.ranking__rest {
  display: grid;
  grid-auto-flow: column;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: repeat(4, auto);
  column-gap: var(--space-7);
}

.row {
  min-width: 0;
}

.row__link {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--space-5);
  min-width: 0;
  padding: var(--space-5) var(--space-4);
  border-radius: var(--radius-lg);
  color: var(--color-text);
  text-decoration: none;
}

.row__link:hover {
  background: var(--color-surface-sub);
}

.row__rank {
  flex: none;
  width: var(--space-7);
  text-align: center;
  font-size: var(--font-size-title);
  font-weight: var(--font-weight-bold);
  color: var(--color-brand);
}

.row__name {
  overflow: hidden;
  font-size: var(--font-size-title-sm);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.row__meta,
.row__area {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: var(--font-size-body);
  color: var(--color-text-mute);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.row__score {
  flex: none;
  font-size: var(--font-size-body-lg);
}

/* 웹: 사진에 마우스를 올리면 살짝 커진다 */
@media (min-width: 768px) {
  .top__photo img {
    transition: transform var(--duration-reveal) var(--ease-out);
  }

  .top__link:hover .top__photo img {
    transform: scale(var(--scale-photo-hover));
  }
}

@media (max-width: 767px) {
  .ranking {
    gap: var(--space-4);
  }

  .ranking__all,
  .top__unit,
  .top__count,
  .row__meta {
    display: none;
  }

  .ranking__tabs {
    border-bottom: 0;
  }

  .ranking__tab {
    height: var(--size-chip-height);
    border-radius: var(--radius-full);
  }

  .ranking__tab--on {
    background: var(--color-surface-sub);
    color: var(--color-text);
  }

  .ranking__top {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-1);
  }

  .top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-4);
    padding: var(--space-3) 0;
  }

  .top__link {
    display: grid;
    flex: 1;
    grid-template-columns: var(--size-rank-thumb) minmax(0, 1fr);
    column-gap: var(--space-5);
    row-gap: var(--space-1);
    align-items: center;
    min-width: 0;
  }

  .top__photo {
    grid-row: 1 / span 2;
    width: var(--size-rank-thumb);
    height: var(--size-rank-thumb);
    overflow: visible;
    border-radius: var(--radius-lg);
  }

  .top__photo img {
    border-radius: inherit;
  }

  .top__rank {
    display: grid;
    place-items: center;
    top: calc(-1 * var(--space-1));
    left: calc(-1 * var(--space-1));
    width: var(--size-medal);
    height: var(--size-medal);
    padding: 0;
    border: 2px solid var(--color-surface);
    border-radius: var(--radius-full);
    font-size: var(--font-size-caption);
  }

  .top__rank--1 {
    background: var(--color-medal-gold);
  }

  .top__rank--2 {
    background: var(--color-medal-silver);
  }

  .top__rank--3 {
    background: var(--color-medal-bronze);
  }

  .top__name {
    align-self: end;
    font-size: var(--font-size-title-sm);
  }

  .top__meta {
    align-self: start;
    gap: var(--space-1);
    font-size: var(--font-size-body-sm);
    color: var(--color-text-mute);
  }

  .top .top__bookmark {
    --bookmark-size: var(--size-icon-button);
    --bookmark-icon-size: var(--icon-size-rail);

    display: grid;
    background: transparent;
  }

  .top__error {
    display: block;
    flex-basis: 100%;
    font-size: var(--font-size-body-sm);
    color: var(--color-danger);
  }

  .ranking__rest {
    display: block;
    border-top: 1px solid var(--color-border-sub);
  }

  .row {
    border-bottom: 1px solid var(--color-border-sub);
  }

  .row__line {
    display: flex;
    align-items: center;
  }

  .row__link {
    gap: var(--space-4);
    padding: var(--space-5) 0;
    border-radius: 0;
  }

  .row__rank {
    font-size: var(--font-size-body-lg);
    color: var(--color-text-mute);
  }

  .row__name {
    font-size: var(--font-size-body-lg);
  }

  .row__area {
    display: block;
    font-size: var(--font-size-small);
  }

  .row__score {
    font-size: var(--font-size-body);
  }

  .row__toggle {
    display: block;
    flex: none;
    width: var(--control-height-button);
    height: var(--control-height-button);
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--color-text-mute);
    font-size: var(--font-size-heading);
  }

  .row__toggle--open {
    transform: rotate(180deg);
  }

  .row__detail {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    margin: 0 0 var(--space-5) var(--space-9);
    padding: var(--space-5);
    border-radius: var(--radius-lg);
    background: var(--color-surface-sub);
    font-size: var(--font-size-body-sm);
    color: var(--color-text-sub);
  }

  .row__detail a {
    align-self: flex-start;
    font-weight: var(--font-weight-bold);
    color: var(--color-brand);
    text-decoration: none;
  }

  .ranking__more {
    display: block;
    padding-top: var(--space-4);
    text-align: center;
    font-size: var(--font-size-title-sm);
    font-weight: var(--font-weight-semibold);
    color: var(--color-brand);
    text-decoration: none;
  }
}
</style>
