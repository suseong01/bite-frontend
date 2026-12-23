<script setup lang="ts">
// S01 홈. 디자인 기준: 와이어프레임 `메인 · 웹`/`메인 · 모바일 웹`
import { computed, onMounted, ref } from 'vue'

import { fetchRegions } from '@/domains/common'
import { vReveal } from '@/shared/utils/reveal'
import { shortRegionName, sortByCitySize } from '@/shared/utils/regionName'

import HomeHero from './home/HomeHero.vue'
import HomeLiveReviews from './home/HomeLiveReviews.vue'
import HomeRanking from './home/HomeRanking.vue'
import HomeStats from './home/HomeStats.vue'
import HomeTrend from './home/HomeTrend.vue'
import { useLoad } from './useLoad'

// 전국. API-RANKING-001·002의 regionId 기본값과 같다.
const NATION_ID = 1

const regionId = ref(NATION_ID)
// API-COMMON-002. 지역 탭 목록. 실패해도 전국 랭킹·트렌드는 보인다.
const regions = useLoad(fetchRegions)

const tabs = computed(() => {
  const root = regions.data.value?.[0]
  if (!root) return []
  return [root, ...sortByCitySize(root.children, (sido) => sido.name)].map((region) => ({
    id: region.regionId,
    label: shortRegionName(region.name),
  }))
})
const regionLabel = computed(() => tabs.value.find((tab) => tab.id === regionId.value)?.label ?? '전국')

onMounted(regions.load)
</script>

<template>
  <div class="home-page">
    <div class="home-page__search">
      <RouterLink to="/search" class="home-page__search-link">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" stroke-linecap="round" />
        </svg>
        가게 이름으로 검색
      </RouterLink>
    </div>

    <HomeHero />

    <div class="home-page__sections page-container">
      <HomeStats class="home-page__stats" />
      <HomeRanking
        v-reveal
        class="home-page__card"
        :region-id="regionId"
        :region-label="regionLabel"
        :tabs="tabs"
        :tabs-error="regions.error.value"
        @pick="regionId = $event"
        @retry-tabs="regions.load"
      />
      <HomeTrend v-reveal class="home-page__card home-page__trend" :region-id="regionId" :region-label="regionLabel" />
      <HomeLiveReviews v-reveal class="home-page__card" />
    </div>
  </div>
</template>

<style scoped>
.home-page {
  padding-bottom: var(--space-home-bottom);
}

.home-page__search,
.home-page__stats {
  display: none;
}

.home-page__sections {
  display: flex;
  flex-direction: column;
  gap: var(--space-section);
  padding-top: var(--space-8);
}

.home-page__trend {
  padding: var(--space-9) var(--space-8);
  border-radius: var(--radius-section);
  background: var(--color-trend-bg);
}

@media (max-width: 767px) {
  /* 홈 모바일은 회색 바탕 위에 흰 카드가 놓인다 */
  :global(.app-layout__main:has(.home-page)) {
    background: var(--color-surface-sub);
  }

  .home-page__search {
    display: block;
    padding: var(--space-1) var(--space-6) 0;
  }

  .home-page__search-link {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    height: var(--control-height-button);
    padding: 0 var(--space-4);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    color: var(--color-text-mute);
    text-decoration: none;
  }

  .home-page__search-link svg {
    width: var(--icon-size-search);
    height: var(--icon-size-search);
    flex: none;
  }

  .home-page__stats {
    display: grid;
  }

  .home-page__sections {
    padding-top: var(--space-6);
  }

  .home-page__card {
    min-width: 0;
    padding: var(--space-7) var(--space-6);
    overflow: hidden;
    border-radius: var(--radius-section);
    background: var(--color-surface);
  }

  .home-page__trend {
    background: var(--color-trend-bg);
  }
}
</style>
