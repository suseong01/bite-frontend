<script setup lang="ts">
// 팝업 (S05 순위 기준, S06 선정 기준, S09 수정·탈퇴). 와이어프레임에 없어 사람이 정한 모양이고 본문은 slot으로 넣는다.
// `blurred`면 뒷배경을 흐리게 한다 (S05 순위 기준, S06 선정 기준, S10 로그인·가입).
// <dialog>의 showModal()이 Esc 닫기와 포커스 가두기를 해 준다.
import { onMounted, ref, useTemplateRef, watch } from 'vue'

import { useDialogMotion } from '@/shared/utils/dialogMotion'

const props = defineProps<{ open: boolean; title: string; blurred?: boolean }>()
const emit = defineEmits<{ close: [] }>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const motion = useDialogMotion(dialog)

// 화면이 닫으면서 본문까지 비우는 경우가 많아, 닫기 효과가 끝날 때까지 마지막 본문을 그대로 둔다 (v-memo)
const closing = ref(false)
let bodyKey = {}
function currentBodyKey() {
  if (props.open || !closing.value) bodyKey = {}
  return bodyKey
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      closing.value = false
      motion.open()
      return
    }
    closing.value = true
    await motion.close()
    if (!props.open) closing.value = false
  },
)

// 처음부터 열린 채로 그려지는 경우(주소로 바로 들어온 때)
onMounted(() => {
  if (props.open) motion.open()
})

// 바깥(backdrop)을 누르면 target이 dialog 자신이다. 안쪽은 info-dialog__panel이 다 덮는다.
function closeOnBackdrop(event: MouseEvent) {
  if (event.target === dialog.value) void motion.close()
}
</script>

<template>
  <dialog
    ref="dialog"
    class="info-dialog motion-dialog"
    :class="{ 'info-dialog--blurred': blurred }"
    :aria-label="title"
    @click="closeOnBackdrop"
    @cancel="motion.onCancel"
    @close="emit('close')"
  >
    <div class="info-dialog__panel">
      <button type="button" class="info-dialog__close" aria-label="닫기" @click="motion.close()">
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <div v-if="$slots.default" v-memo="[currentBodyKey()]" class="info-dialog__body">
        <slot />
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.info-dialog {
  width: calc(100% - 2 * var(--space-5));
  max-width: var(--size-dialog-width);
  padding: 0;
  border: 0;
  border-radius: var(--radius-xl);
  background: var(--color-surface);
  box-shadow: var(--shadow-popover);
}

.info-dialog::backdrop {
  background: var(--color-overlay);
}

.info-dialog--blurred::backdrop {
  backdrop-filter: blur(var(--blur-backdrop));
}

.info-dialog--blurred .info-dialog__body {
  gap: var(--space-6);
  padding: 0 var(--space-6) var(--space-7);
}

.info-dialog__panel {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  min-height: var(--size-dialog-min-height);
  padding: var(--space-4);
}

.info-dialog__body {
  align-self: stretch;
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: 0 var(--space-3) var(--space-3);
}

.info-dialog__close {
  display: grid;
  place-items: center;
  width: var(--size-icon-button);
  height: var(--size-icon-button);
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--color-text-sub);
  cursor: pointer;
}

.info-dialog__close:hover {
  background: var(--color-surface-sub);
}

.info-dialog__close svg {
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
}
</style>
