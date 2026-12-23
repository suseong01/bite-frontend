<script setup lang="ts">
// S08 먹은 메뉴 입력 (FUNC-REVIEW-001). Enter로 하나씩 더한다. 선택 항목, 최대 10개.
// 디자인 기준: 와이어프레임 `리뷰 쓰기 · 웹`/`리뷰 쓰기 · 모바일 웹`
import { ref } from 'vue'

import { addMenu, MENU_LENGTH_MAX, MENU_MAX } from './reviewInput'

const menus = defineModel<string[]>({ required: true })
const text = ref('')

function add() {
  menus.value = addMenu(menus.value, text.value)
  text.value = ''
}

// 한글 조합을 끝내는 Enter는 메뉴를 더하지 않는다
function onEnter(event: KeyboardEvent) {
  if (!event.isComposing) add()
}
</script>

<template>
  <div class="menu-input">
    <ul v-if="menus.length" class="menu-input__list">
      <li v-for="menu in menus" :key="menu" class="menu-input__chip motion-grow">
        <span>{{ menu }}</span>
        <button type="button" :aria-label="`${menu} 빼기`" @click="menus = menus.filter((item) => item !== menu)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </li>
    </ul>
    <!-- 입력만 하고 Enter를 누르지 않은 메뉴도 잃지 않게 칸을 벗어날 때 더한다 -->
    <input
      v-model="text"
      class="menu-input__field"
      type="text"
      aria-label="먹은 메뉴 입력"
      placeholder="먹은 메뉴를 입력하고 Enter"
      :maxlength="MENU_LENGTH_MAX"
      :disabled="menus.length >= MENU_MAX"
      @keydown.enter.prevent="onEnter"
      @blur="add"
    />
  </div>
</template>

<style scoped>
.menu-input {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.menu-input__list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.menu-input__chip {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  min-width: 0;
  min-height: var(--size-filter-pill-height);
  padding: 0 var(--space-2) 0 var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--color-surface-sub);
  font-size: var(--font-size-body);
}

.menu-input__chip span {
  min-width: 0;
  overflow-wrap: anywhere;
}

.menu-input__chip button {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--size-remove-button);
  height: var(--size-remove-button);
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-sub);
  cursor: pointer;
}

.menu-input__chip svg {
  width: var(--icon-size-search);
  height: var(--icon-size-search);
  fill: none;
  stroke: currentcolor;
  stroke-width: 2.6;
  stroke-linecap: round;
}

.menu-input__field {
  width: 100%;
  height: var(--control-height-field);
  padding: 0 var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: transparent;
  font-size: var(--font-size-body-lg);
}

.menu-input__field::placeholder {
  color: var(--color-text-mute);
}

/* 아이폰은 16px보다 작은 입력창을 누르면 화면을 확대한다 */
@media (max-width: 767px) {
  .menu-input__field {
    font-size: var(--font-size-title-sm);
  }
}
</style>
