// 팝업(<dialog>)을 부드럽게 열고 닫는다. 모양은 global.css의 `motion-dialog`가 정한다.
// 닫기 효과가 끝난 뒤에 진짜로 닫으므로, close 이벤트에서 팝업을 지우는 화면도 효과가 끝까지 보인다.
import type { Ref } from 'vue'

export function useDialogMotion(dialog: Readonly<Ref<HTMLDialogElement | null>>) {
  // 닫히는 도중에 다시 열면 앞선 닫기를 취소한다
  let seq = 0

  function open() {
    const target = dialog.value
    if (!target) return
    seq += 1
    delete target.dataset.closing
    if (!target.open) target.showModal()
  }

  async function close() {
    const target = dialog.value
    if (!target?.open || target.dataset.closing !== undefined) return
    const current = ++seq
    target.dataset.closing = ''
    // 안쪽 요소의 효과(끝없이 도는 스켈레톤 등)는 기다리지 않는다
    await Promise.allSettled(target.getAnimations().map((animation) => animation.finished))
    if (current !== seq) return
    target.close()
    delete target.dataset.closing
  }

  /** Esc. 브라우저가 바로 닫지 않게 막고 효과와 함께 닫는다 */
  function onCancel(event: Event) {
    if (event.target !== dialog.value) return // 안쪽 파일 선택 창의 취소도 cancel로 올라온다
    event.preventDefault()
    void close()
  }

  // 바깥(backdrop)은 target이 dialog 자신이다. 안쪽은 패널이 다 덮는다.
  // 안에서 누르기 시작해 밖에서 떼도(글자 선택) click은 dialog로 오므로, 누르기 시작한 곳도 본다
  let pressedOutside = false
  const backdrop = {
    pointerdown(event: Event) {
      pressedOutside = event.target === dialog.value
    },
    click(event: Event) {
      if (pressedOutside && event.target === dialog.value) void close()
    },
  }

  return { open, close, onCancel, backdrop }
}
