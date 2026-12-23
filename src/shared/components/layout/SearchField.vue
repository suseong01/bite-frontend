<script setup lang="ts">
// S02 검색 입력창. 웹 헤더와 모바일 검색 화면이 같이 쓴다. 디자인 기준: 와이어프레임 `검색 · 웹`/`검색 · 모바일 웹`
import { onMounted, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'

import { KEYWORD_MAX, searchInput, searchResultLocation } from './headerSearch'

const router = useRouter()
const input = useTemplateRef<HTMLInputElement>('input')

// v-model은 한글을 조합하는 동안 값이 바뀌지 않아 미리보기가 늦다. 입력할 때마다 직접 넣는다.
function onInput(event: Event) {
  searchInput.value = (event.target as HTMLInputElement).value
}

function submit() {
  const to = searchResultLocation(searchInput.value)
  if (to) router.push(to)
}

function clear() {
  searchInput.value = ''
  input.value?.focus()
}

onMounted(() => input.value?.focus())
</script>

<template>
  <form class="search-field" role="search" @submit.prevent="submit">
    <svg class="search-field__icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
    <input
      ref="input"
      class="search-field__input"
      type="search"
      enterkeyhint="search"
      autocomplete="off"
      aria-label="맛집 검색"
      placeholder="가게 이름으로 검색 (예: 라멘)"
      :maxlength="KEYWORD_MAX"
      :value="searchInput"
      @input="onInput"
    />
    <button v-if="searchInput" type="button" class="search-field__clear" aria-label="검색어 지우기" @click="clear">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
    </button>
  </form>
</template>

<style scoped>
.search-field {
  flex: 1;
  min-width: 0;
  height: var(--control-height-field);
  padding: 0 var(--space-5);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-surface-sub);
}

.search-field svg {
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
}

.search-field__icon {
  width: var(--icon-size-search);
  height: var(--icon-size-search);
  flex: none;
  color: var(--color-text-sub);
}

.search-field__input {
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  font-size: var(--font-size-title-sm);
}

.search-field:focus-within {
  outline: 2px solid var(--color-brand);
}

.search-field__input::placeholder {
  color: var(--color-text-mute);
}

.search-field__input::-webkit-search-cancel-button {
  display: none;
}

.search-field__clear {
  display: grid;
  place-items: center;
  width: var(--space-8);
  height: var(--space-8);
  flex: none;
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-border-sub);
  color: var(--color-text-sub);
  cursor: pointer;
}

.search-field__clear svg {
  width: var(--icon-size-search);
  height: var(--icon-size-search);
}

/* 모바일은 회색 바탕 위의 흰 입력창이고 돋보기가 없다 */
@media (max-width: 767px) {
  .search-field {
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    box-shadow: var(--shadow-card);
  }

  .search-field__icon {
    display: none;
  }
}
</style>
