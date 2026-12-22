<script setup lang="ts">
// 웹 상단 헤더: 검색바(S02로 이동)와 회원가입·로그인 버튼. 와이어프레임 `메인 · 웹` 헤더
// 로그인·회원가입 동작은 S10 화면 이슈에서 연결한다(지금은 표시만).
import { headerSearchText } from './headerSearch'
</script>

<template>
  <header class="web-header">
    <div class="web-header__inner page-container">
      <RouterLink to="/search" class="web-header__search">
        <svg
          class="web-header__search-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <span :class="{ 'web-header__search-text--filled': headerSearchText }">
          {{ headerSearchText || '가게 이름, 지역, 메뉴로 검색' }}
        </span>
      </RouterLink>
      <div class="web-header__actions">
        <button type="button" class="web-header__button">회원가입</button>
        <button type="button" class="web-header__button web-header__button--primary">로그인</button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.web-header__inner {
  padding: var(--space-5) 0;
  display: flex;
  align-items: center;
  gap: var(--space-7);
}

.web-header__search {
  flex: 1;
  height: var(--control-height-field);
  padding: 0 var(--space-5);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-surface-sub);
  color: var(--color-text-mute);
  font-size: var(--font-size-title-sm);
  text-decoration: none;
}

.web-header__search:hover {
  background: var(--color-surface-hover);
}

.web-header__search-icon {
  width: var(--icon-size-search);
  height: var(--icon-size-search);
  flex: none;
}

.web-header__search-text--filled {
  color: var(--color-text-sub);
}

.web-header__actions {
  display: flex;
  gap: var(--space-3);
}

.web-header__button {
  height: var(--control-height-button);
  padding: 0 var(--space-5);
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-sub);
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
}

.web-header__button:hover {
  background: var(--color-surface-sub);
}

.web-header__button--primary,
.web-header__button--primary:hover {
  background: var(--color-brand);
  color: var(--color-text-inverse);
}

.web-header__button--primary:hover {
  filter: var(--filter-hover);
}
</style>
