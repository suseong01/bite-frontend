<script setup lang="ts">
// S01 앱 설치 안내(모바일). 보드에 없어 사람이 맡긴 모양이다. 설치하지 않았으면 홈에 올 때마다 나온다.
import { ref } from 'vue'

import InfoDialog from '@/shared/components/InfoDialog.vue'
import { installMode, promptInstall } from '@/shared/utils/install'

const guideOpen = ref(false)
// 저장하지 않는다. 닫아도 홈에 다시 들어오면 보인다(사람이 정함)
const closed = ref(false)

async function install() {
  if (installMode.value === 'guide') {
    guideOpen.value = true
    return
  }
  await promptInstall()
  closed.value = true
}
</script>

<template>
  <section v-if="installMode && !closed" class="install" aria-label="앱 설치">
    <img class="install__icon" src="/favicon.svg" alt="" />
    <p class="install__text">
      <b>BITE를 앱으로 써 보세요</b>
      <span>홈 화면에서 바로 열려요</span>
    </p>
    <button type="button" class="install__button" @click="install">설치</button>
    <button type="button" class="install__close" aria-label="앱 설치 안내 닫기" @click="closed = true">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
    </button>

    <InfoDialog :open="guideOpen" title="홈 화면에 추가하기" sheet @close="guideOpen = false">
      <ol class="install__steps">
        <li>브라우저의 <b>공유</b> 버튼을 눌러요. 안 보이면 <b>···</b> 메뉴 안에 있어요.</li>
        <li><b>홈 화면에 추가</b>를 선택해요.</li>
        <li>오른쪽 위의 <b>추가</b>를 누르면 끝나요.</li>
      </ol>
    </InfoDialog>
  </section>
</template>

<style scoped>
.install {
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-3) var(--space-4) var(--space-5);
  border-radius: var(--radius-xl);
  background: var(--color-surface);
}

.install__icon {
  flex: none;
  width: var(--control-height-button);
  height: var(--control-height-button);
}

.install__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
  margin: 0;
  font-size: var(--font-size-small);
  color: var(--color-text-sub);
  word-break: keep-all;
}

.install__text b {
  font-size: var(--font-size-body);
  color: var(--color-text);
}

.install__button {
  flex: none;
  height: var(--size-filter-pill-height);
  padding: 0 var(--space-5);
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-brand);
  font-size: var(--font-size-body-sm);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-inverse);
  cursor: pointer;
}

.install__close {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--space-8);
  height: var(--size-icon-button);
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-mute);
  cursor: pointer;
}

.install__close svg {
  width: var(--icon-size-search);
  height: var(--icon-size-search);
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
}

.install__steps {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin: 0;
  padding-left: var(--space-6);
  font-size: var(--font-size-body-lg);
  line-height: 1.6;
  color: var(--color-text-sub);
}

.install__steps b {
  color: var(--color-text);
}
</style>
