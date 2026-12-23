<script setup lang="ts">
// 기준을 설명하는 팝업 (S05 랭킹, S06 BITE 100). 문구는 쓰는 화면이 넘긴다.
import InfoDialog from './InfoDialog.vue'

export interface GuideSection {
  title: string
  items: string[]
}

defineProps<{ open: boolean; title: string; sections: GuideSection[] }>()
defineEmits<{ close: [] }>()
</script>

<template>
  <InfoDialog :open="open" :title="title" blurred class="guide-dialog" @close="$emit('close')">
    <h2 class="guide__title">{{ title }}</h2>
    <section v-for="section in sections" :key="section.title" class="guide__section">
      <h3 class="guide__heading">{{ section.title }}</h3>
      <ul class="guide__list">
        <li v-for="item in section.items" :key="item">{{ item }}</li>
      </ul>
    </section>
  </InfoDialog>
</template>

<style scoped>
.guide-dialog {
  max-width: var(--size-guide-dialog);
  color: var(--color-text);
  word-break: keep-all;
}

.guide__title {
  margin: 0;
  font-size: var(--font-size-heading);
}

.guide__section {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.guide__heading {
  margin: 0;
  font-size: var(--font-size-body-lg);
}

.guide__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
  padding-left: var(--space-5);
  font-size: var(--font-size-body);
  line-height: 1.6;
  color: var(--color-text-sub);
}
</style>
