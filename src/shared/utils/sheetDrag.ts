// 모바일 아래 시트(S03 결과, 저장목록 지도)를 손잡이로 끌어 올리고 내린다. 손을 떼면 가까운 단계에 멈춘다.
// 시트 위치는 화면 틀의 --sheet-top이 정한다. 끄는 동안에만 `top`을 인라인으로 넣어 단계 값을 덮는다.
import { ref, type Ref } from 'vue'

const DRAG_THRESHOLD = 5
// 이보다 빠르게(px/ms) 튕기면 거리와 상관없이 그 방향의 다음 단계로 간다
const FLICK_SPEED = 0.5
// 단계와 이만큼(화면 높이 비율) 가까우면 튕겨도 그 단계에 멈춘다
const NEAR_RATIO = 0.05
export const MOBILE_QUERY = '(max-width: 767px)'

/** 손을 뗀 위치(ratio, 화면 높이 비율)와 속도(아래쪽이 +)로 멈출 단계를 고른다. tops는 단계별 위쪽 위치 */
export function settleStage(ratio: number, speed: number, tops: number[]): number {
  const stages = tops.map((top, index) => ({ top, index }))
  const nearest = (pool: typeof stages) =>
    pool.reduce((best, item) => (Math.abs(item.top - ratio) < Math.abs(best.top - ratio) ? item : best))
  const closest = nearest(stages)
  if (Math.abs(speed) < FLICK_SPEED || Math.abs(closest.top - ratio) <= NEAR_RATIO) return closest.index
  const ahead = stages.filter(({ top }) => (speed > 0 ? top > ratio : top < ratio))
  return ahead.length ? nearest(ahead).index : closest.index
}

/** topVars: 단계 순서대로 위쪽 위치(%)를 담은 CSS 변수 이름 */
export function useSheetDrag(root: Readonly<Ref<HTMLElement | null>>, stage: Ref<number>, topVars: readonly string[]) {
  /** 끄는 동안의 시트 위치(px). 끌지 않으면 null */
  const top = ref<number | null>(null)
  let pressed = false
  let moved = false
  let startY = 0
  let startTop = 0
  let height = 0
  let tops: number[] = []
  let last = { y: 0, time: 0 }
  let speed = 0

  function onPointerDown(event: PointerEvent) {
    moved = false
    const target = root.value
    if (event.button !== 0 || !target || !window.matchMedia(MOBILE_QUERY).matches) return
    const style = getComputedStyle(target)
    tops = topVars.map((name) => parseFloat(style.getPropertyValue(name)) / 100)
    height = target.clientHeight
    startY = event.clientY
    startTop = (tops[stage.value] ?? 0) * height
    last = { y: event.clientY, time: event.timeStamp }
    speed = 0
    pressed = true
    // 손잡이가 얇아 빠르게 끌면 벗어나므로 누른 순간부터 잡아 둔다
    ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  }

  function onPointerMove(event: PointerEvent) {
    if (!pressed) return
    if ((event.buttons & 1) === 0) return cancel()
    const distance = event.clientY - startY
    if (!moved && Math.abs(distance) < DRAG_THRESHOLD) return
    moved = true
    const elapsed = event.timeStamp - last.time
    if (elapsed > 0) speed = (event.clientY - last.y) / elapsed
    last = { y: event.clientY, time: event.timeStamp }
    top.value = Math.min(Math.max(startTop + distance, Math.min(...tops) * height), Math.max(...tops) * height)
  }

  function onPointerUp(event: PointerEvent) {
    if (pressed && top.value !== null) {
      // 끌다가 멈춘 채로 뗀 것은 튕긴 것이 아니다
      const flick = event.timeStamp - last.time > 100 ? 0 : speed
      stage.value = settleStage(top.value / height, flick, tops)
    }
    cancel()
  }

  function cancel() {
    pressed = false
    top.value = null
  }

  // 끌고 난 뒤의 클릭으로 단계가 한 번 더 바뀌지 않게 한다. 키보드 클릭(detail 0)은 막지 않는다.
  function onClick(event: MouseEvent) {
    if (!moved || event.detail === 0) return
    event.preventDefault()
    event.stopImmediatePropagation()
  }

  /** 손잡이에 v-on으로 한 번에 붙인다 */
  const handlers = {
    pointerdown: onPointerDown,
    pointermove: onPointerMove,
    pointerup: onPointerUp,
    pointercancel: cancel,
  }

  return { top, handlers, onClick }
}
