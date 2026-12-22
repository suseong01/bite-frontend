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
  <InfoDialog :open="kind !== null" :title="FILTER_TITLE[shown]" @close="emit('close')">
    <h2 class="filter-dialog__title">{{ FILTER_TITLE[shown] }}</h2>
    <ErrorState v-if="pending && error" :message="error" @retry="emit('retry')" />
    <LoadingState v-else-if="pending" />
    <div v-for="group in groups" v-else :key="group.key" class="filter-dialog__group">
      <button
        v-for="option in group.options"
        :key="option.key"
        type="button"
        class="filter-dialog__option"
        :class="{ 'filter-dialog__option--on': option.on }"
        :aria-pressed="option.on"
        @click="pick(option)"
      >
        {{ option.label }}
      </button>
    </div>
  </InfoDialog>
</template>

<style scoped>
.filter-dialog__title {
  margin: 0;
  font-size: var(--font-size-title);
}

.filter-dialog__group {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.filter-dialog__group + .filter-dialog__group {
  padding-top: var(--space-5);
  border-top: 1px solid var(--color-border-sub);
}

.filter-dialog__option {
  height: var(--size-filter-pill-height);
  padding: 0 var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  font-size: var(--font-size-body-sm);
  color: var(--color-text);
  cursor: pointer;
}

.filter-dialog__option--on {
  border-color: var(--color-text);
  background: var(--color-text);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-inverse);
}
</style>
