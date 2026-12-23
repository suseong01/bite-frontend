// 모바일 아래 시트 팝업의 손잡이 줄을 끌어내려 닫는다. 덜 내리고 놓으면 제자리로 돌아간다.
import type { Ref } from 'vue'

import { MOBILE_QUERY } from './sheetDrag'

// 시트 높이의 이만큼 내리면 닫는다
const CLOSE_RATIO = 0.3
// 이보다 빠르게(px/ms) 아래로 튕기면 조금만 내려도 닫는다
const FLICK_SPEED = 0.5
const FLICK_MIN_DISTANCE = 24

/** distance: 내린 거리(px), speed: 놓을 때 속도(px/ms, 아래쪽이 +) */
export function shouldDismiss(distance: number, speed: number, height: number): boolean {
  if (distance >= height * CLOSE_RATIO) return true
  return speed >= FLICK_SPEED && distance >= FLICK_MIN_DISTANCE
}

export function useSheetDismiss(dialog: Readonly<Ref<HTMLDialogElement | null>>, close: () => Promise<void>) {
  let pressed = false
  let startY = 0
  let distance = 0
  let speed = 0
  let last = { y: 0, time: 0 }

  function release(dismiss: boolean) {
    const target = dialog.value
    if (!pressed || !target) return
    pressed = false
    if (dismiss) {
      // 닫기 효과는 지금 끌어 놓은 자리에서 이어진다
      void close().then(() => (target.style.transform = ''))
      return
    }
    target.style.transition = 'transform var(--duration-hover) var(--ease-out)'
    target.style.transform = ''
  }

  return {
    pointerdown(event: PointerEvent) {
      if (event.button !== 0 || !window.matchMedia(MOBILE_QUERY).matches) return
      if ((event.target as Element).closest('button')) return
      pressed = true
      startY = event.clientY
      distance = 0
      speed = 0
      last = { y: event.clientY, time: event.timeStamp }
      ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
    },
    pointermove(event: PointerEvent) {
      const target = dialog.value
      if (!pressed || !target) return
      distance = Math.max(0, event.clientY - startY)
      const elapsed = event.timeStamp - last.time
      if (elapsed > 0) speed = (event.clientY - last.y) / elapsed
      last = { y: event.clientY, time: event.timeStamp }
      target.style.transition = 'none'
      target.style.transform = `translateY(${distance}px)`
    },
    pointerup() {
      release(shouldDismiss(distance, speed, dialog.value?.offsetHeight ?? 0))
    },
    pointercancel() {
      release(false)
    },
  }
}
