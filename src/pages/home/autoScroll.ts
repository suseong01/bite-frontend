// 저절로 흐르면서 손으로도 넘길 수 있는 가로 줄 (S01 방금 올라온 리뷰, 모바일). 같은 묶음을 세 벌 그려 끝없이 돈다.
import { onBeforeUnmount, onMounted, type Ref } from 'vue'

import { loopPosition } from './loopScroll'

// 손을 뗀 뒤 이만큼 가만히 있으면 다시 흐른다
const RESUME_MS = 1500
// 탭이 가려졌다 돌아오면 시간이 크게 벌어진다. 한 번에 건너뛰지 않게 막는다
const FRAME_MAX_MS = 50

/** 다음 위치. 묶음 하나(setWidth)에 카드 count장이 있고 한 장이 지나가는 데 itemMs가 걸린다 */
export function nextPosition(left: number, elapsed: number, setWidth: number, count: number, itemMs: number): number {
  if (setWidth <= 0 || count <= 0 || itemMs <= 0) return left
  return loopPosition(left + (setWidth / (count * itemMs)) * Math.min(elapsed, FRAME_MAX_MS), setWidth)
}

/** element 안의 묶음(ul)들이 이어져 있어야 한다. count는 묶음 하나의 카드 수 */
export function useAutoScroll(element: Readonly<Ref<HTMLElement | null>>, count: () => number) {
  const mobile = window.matchMedia('(max-width: 767px)')
  const still = window.matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  let lastFrame = 0
  let lastTouched = -RESUME_MS
  let held = false
  // 우리가 마지막으로 놓은 위치. 실제 위치가 이와 다르면 사람이 넘긴 것이다
  let position: number | null = null

  function setWidth(target: HTMLElement): number {
    const [first, second] = target.querySelectorAll('ul')
    return first && second ? second.offsetLeft - first.offsetLeft : 0
  }

  function step(now: number) {
    frame = requestAnimationFrame(step)
    const elapsed = now - lastFrame
    lastFrame = now
    const target = element.value
    if (!target) return void (position = null)
    if (!mobile.matches || still.matches) {
      // 웹은 CSS로 흐르므로 넘겨 둔 위치를 되돌린다
      if (position !== null) target.scrollLeft = 0
      position = null
      return
    }
    if (position !== null && Math.abs(target.scrollLeft - position) > 2) lastTouched = now
    if (held || now - lastTouched < RESUME_MS || target.querySelector('[aria-expanded="true"], :focus-visible')) {
      position = target.scrollLeft
      return
    }
    const itemMs = parseFloat(getComputedStyle(target).getPropertyValue('--duration-marquee-item')) * 1000
    position = nextPosition(position ?? target.scrollLeft, elapsed, setWidth(target), count(), itemMs)
    target.scrollLeft = position
  }

  function hold(event: Event) {
    held = element.value?.contains(event.target as Node) ?? false
  }
  function release() {
    if (held) lastTouched = performance.now()
    held = false
  }

  // 브라우저가 스크롤을 시작하면 pointercancel이 먼저 와서, 터치는 touch 이벤트로 손을 뗐는지 본다
  onMounted(() => {
    window.addEventListener('mousedown', hold)
    window.addEventListener('pointerup', release)
    window.addEventListener('touchstart', hold, { passive: true })
    window.addEventListener('touchend', release)
    window.addEventListener('touchcancel', release)
    frame = requestAnimationFrame(step)
  })
  onBeforeUnmount(() => {
    cancelAnimationFrame(frame)
    window.removeEventListener('mousedown', hold)
    window.removeEventListener('pointerup', release)
    window.removeEventListener('touchstart', hold)
    window.removeEventListener('touchend', release)
    window.removeEventListener('touchcancel', release)
  })
}
