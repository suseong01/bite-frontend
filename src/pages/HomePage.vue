<script setup lang="ts">
// S01 홈. 디자인 기준: 와이어프레임 `메인 · 웹`/`메인 · 모바일 웹`
import HomeHero from './home/HomeHero.vue'
import HomeStats from './home/HomeStats.vue'
</script>

<template>
  <div class="home-page">
    <div class="home-page__search">
      <RouterLink to="/search" class="home-page__search-link">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" stroke-linecap="round" />
        </svg>
        가게 이름, 지역, 메뉴로 검색
      </RouterLink>
    </div>

    <HomeHero />

    <div class="home-page__sections page-container">
      <HomeStats class="home-page__stats" />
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
