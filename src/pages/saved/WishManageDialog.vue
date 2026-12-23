<script setup lang="ts">
// 저장한 가게 관리 창 (FUNC-MYP-002 메모 수정·저장 해제, FUNC-MYP-012 목록에 담기)
// 쓰는 API: API-MYP-003, API-MYP-004, API-MYP-018
// 와이어프레임에 없는 창이라 사용자가 승인한 모양이다. 저장 해제는 확인 없이 바로 처리한다.
import { ref, watch } from 'vue'

import {
  addStoreToWishList,
  deleteWish,
  type ManagedWish,
  updateWishMemo,
  WishListPicker,
  type WishListSummary,
  WishMemoForm,
} from '@/domains/myp'
import InfoDialog from '@/shared/components/InfoDialog.vue'

import { useAction } from '../useAction'

const props = defineProps<{
  /** null이면 닫힘 */
  wish: ManagedWish | null
  /** 메모 줄을 눌러 열면 바로 메모 입력 */
  initialView: 'menu' | 'memo'
  lists: WishListSummary[] | null
  listsLoading: boolean
  listsError: string
}>()
const emit = defineEmits<{
  close: []
  memoSaved: []
  removed: []
  added: []
  /** 다른 곳에서 이미 바뀌어 다시 불러와야 한다 */
  stale: []
  createList: []
  retryLists: []
}>()

const view = ref<'menu' | 'memo' | 'picker'>('menu')
const action = useAction()
const { busy, error } = action

watch(
  () => props.wish?.wishId,
  () => {
    view.value = props.initialView
    action.reset()
  },
)

function show(next: typeof view.value) {
  action.reset()
  view.value = next
}

async function run(request: () => Promise<unknown>, done: () => void) {
  const code = await action.run(request)
  if (code === null) done()
  else if (code === 'WISH_NOT_FOUND' || code === 'WISH_LIST_NOT_FOUND') emit('stale')
}

function saveMemo(reason: string | null) {
  const { wishId } = props.wish!
  return run(
    () => updateWishMemo(wishId, reason),
    () => emit('memoSaved'),
  )
}

function unsave() {
  const { wishId } = props.wish!
  return run(
    () => deleteWish(wishId),
    () => emit('removed'),
  )
}

function addTo({ listId }: WishListSummary) {
  const { storeId } = props.wish!
  return run(
    () => addStoreToWishList(listId, storeId),
    () => emit('added'),
  )
}
</script>

<template>
  <!-- 메모 입력은 키보드에 가리지 않게 모바일에서도 가운데 창으로 둔다 -->
  <InfoDialog
    :open="wish !== null"
    :title="view === 'picker' ? '목록에 담기' : (wish?.name ?? '저장한 가게')"
    :sheet="view !== 'memo'"
    @close="emit('close')"
  >
    <template v-if="wish">
      <template v-if="view === 'menu'">
        <div class="manage__menu">
          <button type="button" class="manage__item" @click="show('memo')">
            {{ wish.reason ? '메모 수정' : '메모 남기기' }}
          </button>
          <button type="button" class="manage__item" @click="show('picker')">목록에 담기</button>
          <button type="button" class="manage__item manage__item--danger" :disabled="busy" @click="unsave">
            저장 해제
          </button>
        </div>
        <p v-if="error" class="manage__error" role="alert">{{ error }}</p>
      </template>
      <template v-else-if="view === 'memo'">
        <WishMemoForm
          :key="wish.wishId"
          :memo="wish.reason"
          :busy="busy"
          :error="error"
          :secondary-label="wish.reason ? '메모 삭제' : '취소'"
          @submit="saveMemo"
          @secondary="wish.reason ? saveMemo(null) : show('menu')"
        />
      </template>
      <WishListPicker
        v-else
        :lists="lists"
        :loading="listsLoading"
        :load-error="listsError"
        :busy="busy"
        :error="error"
        @pick="addTo"
        @create="emit('createList')"
        @retry="emit('retryLists')"
      />
    </template>
  </InfoDialog>
</template>

<style scoped>
.manage__menu {
  display: flex;
  flex-direction: column;
}

.manage__item {
  min-height: var(--control-height-cta);
  padding: 0;
  border: 0;
  background: transparent;
  font-size: var(--font-size-body-lg);
  font-weight: var(--font-weight-semibold);
  text-align: left;
  color: var(--color-text);
  cursor: pointer;
}

.manage__item + .manage__item {
  border-top: 1px solid var(--color-border-sub);
}

.manage__item--danger {
  color: var(--color-danger);
}

.manage__item:disabled {
  opacity: 0.5;
  cursor: default;
}

.manage__error {
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  background: var(--color-danger-soft);
  font-size: var(--font-size-body-sm);
}
</style>
