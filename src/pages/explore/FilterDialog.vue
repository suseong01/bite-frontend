<script setup lang="ts">
// S03 필터 선택 창. 와이어프레임에는 필터 칩만 있어 사람이 승인한 모양이다.
import { computed, ref, watch } from 'vue'

import type { CategoryNode, RegionNode } from '@/domains/common'
import InfoDialog from '@/shared/components/InfoDialog.vue'
import { ErrorState, LoadingState } from '@/shared/components/state'

import type { ExploreFilter } from './exploreFilter'
import { FILTER_TITLE, filterGroups, type FilterKind, type FilterOption } from './filterOptions'

const props = defineProps<{
  /** 열려 있는 필터. null이면 닫힘 */
  kind: FilterKind | null
  filter: ExploreFilter
  regionRoot: RegionNode | null
  categories: CategoryNode[]
  /** 지역·음식 종류 목록을 못 불러왔을 때의 문구 */
  error: string
}>()
const emit = defineEmits<{ close: []; retry: []; pick: [patch: Partial<ExploreFilter>] }>()

// 닫히는 동안에도 제목이 남아 있게 마지막 종류를 기억한다.
const shown = ref<FilterKind>('sort')
watch(
  () => props.kind,
  (kind) => {
    if (kind) shown.value = kind
  },
  { immediate: true },
)

const groups = computed(() => filterGroups(shown.value, props.filter, props.regionRoot, props.categories))
// 몇 개 안 되는 선택지는 한 줄에 하나씩, 많은 지역·음식 종류는 격자로 보여 준다
const asList = computed(() => shown.value !== 'region' && shown.value !== 'category')
const pending = computed(
  () =>
    (shown.value === 'region' && !props.regionRoot) || (shown.value === 'category' && props.categories.length === 0),
)

function pick(option: FilterOption) {
  emit('pick', option.patch)
  if (!option.keepOpen) emit('close')
}
</script>

<template>
  <InfoDialog :open="kind !== null" :title="FILTER_TITLE[shown]" sheet @close="emit('close')">
    <ErrorState v-if="pending && error" :message="error" @retry="emit('retry')" />
    <LoadingState v-else-if="pending" />
    <div
      v-for="group in groups"
      v-else
      :key="group.key"
      :class="asList ? 'filter-dialog__list' : 'filter-dialog__grid'"
    >
      <button
        v-for="option in group.options"
        :key="option.key"
        type="button"
        :class="[asList ? 'filter-dialog__row' : 'filter-dialog__chip', { 'is-on': option.on }]"
        :aria-pressed="option.on"
        @click="pick(option)"
      >
        {{ option.label }}
        <svg v-if="asList && option.on" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      </button>
    </div>
  </InfoDialog>
</template>

<style scoped>
.filter-dialog__list {
  display: flex;
  flex-direction: column;
}

.filter-dialog__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: var(--control-height-cta);
  padding: 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-title-sm);
  color: var(--color-text);
  cursor: pointer;
}

.filter-dialog__row + .filter-dialog__row {
  border-top: 1px solid var(--color-border-sub);
}

.filter-dialog__row:hover,
.filter-dialog__row.is-on {
  color: var(--color-brand);
}

.filter-dialog__row.is-on {
  font-weight: var(--font-weight-bold);
}

.filter-dialog__row svg {
  width: var(--icon-size-rail);
  height: var(--icon-size-rail);
  fill: none;
  stroke: currentcolor;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.filter-dialog__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-3);
}

.filter-dialog__grid + .filter-dialog__grid {
  padding-top: var(--space-5);
  border-top: 1px solid var(--color-border-sub);
}

.filter-dialog__chip {
  min-height: var(--control-height-button);
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  font-size: var(--font-size-body);
  color: var(--color-text);
  word-break: keep-all;
  cursor: pointer;
}

.filter-dialog__chip:hover {
  background: var(--color-surface-sub);
}

.filter-dialog__chip.is-on {
  border-color: var(--color-text);
  background: var(--color-text);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-inverse);
}
</style>
