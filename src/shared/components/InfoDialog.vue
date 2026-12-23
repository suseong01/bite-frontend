<script setup lang="ts">
// 팝업의 공통 틀. 와이어프레임에 없어 사람이 정한 모양이고 본문은 slot으로 넣는다.
// 제목 줄(제목 + X)은 고정되고 본문만 스크롤된다. `sheet`면 모바일에서 아래에서 올라오는 시트가 된다(고르기·확인).
// <dialog>의 showModal()이 Esc 닫기와 포커스 가두기를 해 준다.
import { onMounted, ref, useTemplateRef, watch } from 'vue'

import { useDialogMotion } from '@/shared/utils/dialogMotion'
import { useSheetDismiss } from '@/shared/utils/sheetDismiss'

const props = defineProps<{ open: boolean; title: string; sheet?: boolean; hideTitle?: boolean }>()
const emit = defineEmits<{ close: [] }>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const motion = useDialogMotion(dialog)
const dismiss = useSheetDismiss(dialog, motion.close)

// 화면이 닫으면서 본문까지 비우는 경우가 많아, 닫기 효과가 끝날 때까지 마지막 제목과 본문을 그대로 둔다 (v-memo)
const closing = ref(false)
let panelKey = {}
function currentPanelKey() {
  if (props.open || !closing.value) panelKey = {}
  return panelKey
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
    :class="{ 'info-dialog--sheet': sheet }"
    :aria-label="title"
    @click="closeOnBackdrop"
    @cancel="motion.onCancel"
    @close="emit('close')"
  >
    <div v-memo="[currentPanelKey()]" class="info-dialog__panel">
      <div class="info-dialog__top" v-on="sheet ? dismiss : {}">
        <span v-if="sheet" class="info-dialog__handle" aria-hidden="true" />
        <div class="info-dialog__head">
          <h2 v-if="!hideTitle" class="info-dialog__title">
            <slot name="title">{{ title }}</slot>
          </h2>
          <button type="button" class="info-dialog__close" aria-label="닫기" @click="motion.close()">
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      </div>
      <div v-if="$slots.default" class="info-dialog__body">
        <slot />
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.info-dialog {
  width: calc(100% - 2 * var(--space-5));
  max-width: var(--size-dialog-width);
  max-height: none;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: var(--radius-xl);
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-popover);
  letter-spacing: var(--letter-spacing-tight);
  word-break: keep-all;
}

.info-dialog::backdrop {
  background: var(--color-overlay);
  backdrop-filter: blur(var(--blur-backdrop));
}

.info-dialog__panel {
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - 2 * var(--space-7));
}

.info-dialog__top {
  flex: none;
}

.info-dialog__handle {
  display: none;
}

.info-dialog__head {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-5) var(--space-5) var(--space-3) var(--space-7);
}

/* 제목이 두 줄이 되어도 첫 줄이 X와 나란하다 */
.info-dialog__title {
  flex: 1;
  min-width: 0;
  margin: 0;
  padding: var(--space-3) 0;
  font-size: var(--font-size-heading);
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.info-dialog__body {
  display: flex;
  flex: 0 1 auto;
  flex-direction: column;
  gap: var(--space-5);
  min-height: 0;
  padding: var(--space-1) var(--space-7) var(--space-7);
  overflow-y: auto;
  overscroll-behavior: contain;
}

/* 스크롤되는 본문 안에서 버튼·목록이 눌려 줄어들지 않게 한다 */
.info-dialog__body > :slotted(*) {
  flex-shrink: 0;
}

.info-dialog__close {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--size-icon-button);
  height: var(--size-icon-button);
  margin-left: auto;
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

@media (max-width: 767px) {
  .info-dialog--sheet {
    --motion-dialog-from: translateY(100%);

    width: 100%;
    max-width: none;
    margin: auto 0 0;
    border-radius: var(--radius-section) var(--radius-section) 0 0;
  }

  /* 이 줄을 끌어내려 닫는다 (shared/utils/sheetDismiss.ts) */
  .info-dialog--sheet .info-dialog__top {
    touch-action: none;
    user-select: none;
  }

  .info-dialog--sheet .info-dialog__handle {
    display: block;
    width: var(--control-height-button);
    height: var(--space-1);
    margin: var(--space-4) auto 0;
    border-radius: var(--radius-full);
    background: var(--color-border);
  }

  .info-dialog--sheet .info-dialog__head {
    padding-top: var(--space-3);
  }

  .info-dialog--sheet .info-dialog__body {
    padding-bottom: calc(var(--space-7) + env(safe-area-inset-bottom, 0px));
  }
}
</style>
