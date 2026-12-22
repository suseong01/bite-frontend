<script setup lang="ts">
// FUNC-RANKING-003 순위 기준 팝업 (S05). 와이어프레임에 없어 사람이 정한 모양이고 본문은 아직 비어 있다.
// <dialog>의 showModal()이 Esc 닫기와 포커스 가두기를 해 준다.
import { useTemplateRef, watch } from 'vue'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')

watch(
  () => props.open,
  (open) => {
    if (open) dialog.value?.showModal()
    else dialog.value?.close()
  },
)

// 바깥(backdrop)을 누르면 target이 dialog 자신이다. 안쪽은 ranking-guide__panel이 다 덮는다.
function closeOnBackdrop(event: MouseEvent) {
  if (event.target === dialog.value) dialog.value?.close()
}
</script>

<template>
  <dialog
    ref="dialog"
    class="ranking-guide"
    aria-label="랭킹은 어떻게 정해지나요?"
    @click="closeOnBackdrop"
    @close="emit('close')"
  >
    <div class="ranking-guide__panel">
      <button type="button" class="ranking-guide__close" aria-label="닫기" @click="dialog?.close()">
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>
  </dialog>
</template>

<style scoped>
.ranking-guide {
  width: calc(100% - 2 * var(--space-5));
  max-width: var(--size-dialog-width);
  padding: 0;
  border: 0;
  border-radius: var(--radius-xl);
  background: var(--color-surface);
  box-shadow: var(--shadow-popover);
}

.ranking-guide::backdrop {
  background: var(--color-overlay);
}

.ranking-guide__panel {
  display: flex;
  justify-content: flex-end;
  align-items: flex-start;
  min-height: var(--size-dialog-min-height);
  padding: var(--space-4);
}

.ranking-guide__close {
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

.ranking-guide__close:hover {
  background: var(--color-surface-sub);
}

.ranking-guide__close svg {
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
}
</style>
