<script setup lang="ts">
// 저장 화면과 "전체 저장" 지도가 같이 쓰는 저장 관리: 관리 창, 새 목록 창, 알림 (FUNC-MYP-002, FUNC-MYP-012)
// 쓰는 API: API-MYP-013 (관리 창이 쓰는 API는 WishManageDialog에 적는다)
import { onBeforeUnmount, ref } from 'vue'

import {
  createWishList,
  type ManagedWish,
  type WishListCreateRequest,
  WishListFormDialog,
  type WishListSummary,
} from '@/domains/myp'

import { useAction } from '../useAction'
import WishManageDialog from './WishManageDialog.vue'

const TOAST_MS = 2500

defineProps<{ lists: WishListSummary[] | null; listsLoading: boolean; listsError: string }>()
const emit = defineEmits<{
  /** 저장한 가게가 바뀌었다 (다시 불러온다) */
  changed: []
  listCreated: []
  retryLists: []
}>()

const toast = ref('')
// 사라지는 동안에도 글자가 남아 있게 표시 여부를 따로 둔다
const toastOn = ref(false)
let toastTimer: ReturnType<typeof setTimeout> | undefined

function showToast(message: string) {
  clearTimeout(toastTimer)
  toast.value = message
  toastOn.value = true
  toastTimer = setTimeout(() => (toastOn.value = false), TOAST_MS)
}

const managing = ref<ManagedWish | null>(null)
const manageView = ref<'menu' | 'memo'>('menu')

function manage(wish: ManagedWish, view: 'menu' | 'memo' = 'menu') {
  manageView.value = view
  managing.value = wish
}

function done(message = '') {
  managing.value = null
  if (message) showToast(message)
  emit('changed')
}

const createOpen = ref(false)
const creating = useAction()

function openCreate() {
  creating.reset()
  createOpen.value = true
}

async function create(values: WishListCreateRequest) {
  const code = await creating.run(() => createWishList(values))
  if (code !== null) return
  createOpen.value = false
  emit('listCreated')
}

onBeforeUnmount(() => clearTimeout(toastTimer))

defineExpose({ manage, openCreate })
</script>

<template>
  <p class="toast" :class="{ 'toast--on': toastOn }" role="status">{{ toast }}</p>

  <WishManageDialog
    :wish="managing"
    :initial-view="manageView"
    :lists="lists"
    :lists-loading="listsLoading"
    :lists-error="listsError"
    @close="managing = null"
    @memo-saved="done()"
    @removed="done('저장을 해제했어요')"
    @added="done('담았어요')"
    @stale="done()"
    @create-list="openCreate"
    @retry-lists="emit('retryLists')"
  />
  <WishListFormDialog
    :open="createOpen"
    title="새 목록 만들기"
    :busy="creating.busy.value"
    :error="creating.error.value"
    @submit="create"
    @close="createOpen = false"
  />
</template>

<style scoped>
.toast {
  position: fixed;
  bottom: var(--space-8);
  left: 50%;
  z-index: 10;
  margin: 0;
  padding: var(--space-4) var(--space-6);
  border-radius: var(--radius-full);
  background: var(--color-text);
  box-shadow: var(--shadow-popover);
  font-size: var(--font-size-body);
  color: var(--color-text-inverse);
  white-space: nowrap;
  opacity: 0;
  transform: translate(-50%, var(--motion-distance));
  visibility: hidden;
  transition:
    opacity var(--duration-dialog) var(--ease-out),
    transform var(--duration-dialog) var(--ease-out),
    visibility var(--duration-dialog);
}

.toast--on {
  opacity: 1;
  transform: translate(-50%, 0);
  visibility: visible;
}

@media (max-width: 767px) {
  .toast {
    bottom: calc(var(--tabbar-height) + var(--space-4));
  }
}
</style>
