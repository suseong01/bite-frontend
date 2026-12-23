<script setup lang="ts">
// 웹 상단 헤더: 검색바(S02로 이동, S02에서는 입력창)와 회원가입·로그인 버튼. 와이어프레임 `메인 · 웹` 헤더
// 로그인하면 `actions` 슬롯(계정 표시)이 버튼 자리를 대신한다. shared는 도메인을 모르므로 pages가 넣어 준다.
import { useRoute } from 'vue-router'

import { headerSearchText } from './headerSearch'
import SearchField from './SearchField.vue'

const route = useRoute()
</script>

<template>
  <header class="web-header">
    <div class="web-header__inner page-container">
      <SearchField v-if="route.name === 'search'" />
      <RouterLink v-else to="/search" class="web-header__search">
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
          {{ headerSearchText || '가게 이름으로 검색' }}
        </span>
      </RouterLink>
      <div class="web-header__actions">
        <slot name="actions">
          <RouterLink :to="{ query: { ...route.query, auth: 'signup' } }" class="web-header__button">
            회원가입
          </RouterLink>
          <RouterLink
            :to="{ query: { ...route.query, auth: 'login' } }"
            class="web-header__button web-header__button--primary"
          >
            로그인
          </RouterLink>
        </slot>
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
  display: inline-flex;
  align-items: center;
  text-decoration: none;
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
