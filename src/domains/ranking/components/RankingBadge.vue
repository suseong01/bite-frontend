<script setup lang="ts">
// FUNC-AWARD-003 랭킹 행의 BITE 100 뱃지. 하나만 보여 주고, 둘 이상 받은 가게는 나머지 개수(+1)를 붙이고 마우스를 올리거나 누르면 작은 창에 모두 보여 준다.
import { computed, ref } from 'vue'

import AwardBadge from '@/shared/components/AwardBadge.vue'
import type { StoreCard } from '@/shared/types'
import { bite100Badge, bite100Badges } from '@/shared/utils/bite100'

const props = defineProps<{ store: StoreCard }>()

const badge = computed(() => bite100Badge(props.store))
const awards = computed(() => bite100Badges(props.store))
const open = ref(false)
</script>

<template>
  <div
    v-if="badge && awards.length > 1"
    class="ranking-badge"
    @mouseenter="open = true"
    @mouseleave="open = false"
    @focusin="open = true"
    @focusout="open = false"
    @keydown.esc="open = false"
  >
    <button type="button" class="ranking-badge__button" :aria-expanded="open" @click="open = true">
      <AwardBadge v-bind="badge" size="row" />
      <span class="ranking-badge__more">+{{ awards.length - 1 }}</span>
    </button>
    <div v-if="open" class="ranking-badge__popover">
      <ul class="ranking-badge__list" aria-label="받은 BITE 100 뱃지">
        <li v-for="award in awards" :key="award.label">
          <AwardBadge v-bind="award" size="popover" />
        </li>
      </ul>
    </div>
  </div>
  <AwardBadge v-else-if="badge" v-bind="badge" size="row" />
</template>

<style scoped>
.ranking-badge {
  position: relative;
}

.ranking-badge__button {
  display: block;
  padding: 0;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  cursor: pointer;
}

/* 보여 주지 않은 뱃지 수. 뱃지 오른쪽 위에 걸친다 */
.ranking-badge__more {
  position: absolute;
  top: calc(-1 * var(--space-1));
  right: calc(-1 * var(--space-3));
  padding: 0 var(--space-1);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-sub);
}

/* 뱃지와 창 사이가 비면 마우스를 옮기는 동안 닫히므로 간격을 안쪽 여백으로 둔다 */
.ranking-badge__popover {
  position: absolute;
  top: 100%;
  left: 50%;
  z-index: 1;
  width: max-content; /* 뱃지 폭에 맞춰 좁아지지 않게 한다 */
  padding-top: var(--space-2);
  transform: translateX(-50%);
}

.ranking-badge__list {
  display: flex;
  gap: var(--space-4);
  margin: 0;
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-popover);
  list-style: none;
}
</style>
