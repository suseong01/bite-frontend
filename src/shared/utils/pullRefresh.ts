// 아이폰에 설치한 앱의 당겨서 새로고침. 브라우저와 안드로이드 앱은 기본 기능이 있지만 아이폰 앱에는 없다.
import { onBeforeUnmount, onMounted, ref } from 'vue'

// 손가락을 이만큼(px) 내리고 놓으면 새로고침한다
const PULL_DISTANCE = 120
// 이만큼(px) 움직인 뒤에 세로로 당기는지 가로로 넘기는지 정한다
const DIRECTION_DISTANCE = 8

/** 당긴 정도. 0(시작)~1(놓으면 새로고침) */
export const pullProgress = (distance: number) => Math.min(1, Math.max(0, distance / PULL_DISTANCE))

/** 아래로 당기면 true, 위로 올리거나 가로로 넘기면 false, 아직 모르면 null */
export function isPullingDown(dx: number, dy: number): boolean | null {
  if (Math.hypot(dx, dy) < DIRECTION_DISTANCE) return null
  return dy > Math.abs(dx)
}

/** navigator.standalone은 아이폰·아이패드에만 있고, 홈 화면에서 연 앱이면 true다 */
const isIosApp = () => (navigator as Navigator & { standalone?: boolean }).standalone === true

/** 지도, 끌어서 옮기는 시트, 따로 스크롤되는 목록에서 시작하면 당기기로 보지 않는다 */
function hasOwnGesture(target: Element): boolean {
  if (target.closest('.kakao-map')) return true
  for (let element: Element | null = target; element && element !== document.body; element = element.parentElement) {
    const { overflowY, touchAction } = getComputedStyle(element)
    if (touchAction === 'none') return true
    if (/auto|scroll/.test(overflowY) && element.scrollHeight > element.clientHeight) return true
  }
  return false
}

export function usePullRefresh(isBlocked: () => boolean) {
  const progress = ref(0)
  const refreshing = ref(false)
  let start: { x: number; y: number } | null = null
  let pulling = false

  function reset() {
    start = null
    pulling = false
    progress.value = 0
  }

  function onStart(event: TouchEvent) {
    if (refreshing.value) return
    reset()
    const touch = event.touches[0]
    if (!touch || event.touches.length > 1 || window.scrollY > 0 || isBlocked()) return
    if (document.querySelector('dialog[open]') || hasOwnGesture(event.target as Element)) return
    start = { x: touch.clientX, y: touch.clientY }
  }

  function onMove(event: TouchEvent) {
    const touch = event.touches[0]
    if (!start || !touch || refreshing.value) return
    if (event.touches.length > 1 || window.scrollY > 0) return reset()
    const dy = touch.clientY - start.y
    if (!pulling) {
      const down = isPullingDown(touch.clientX - start.x, dy)
      if (down === null) return
      if (!down) return reset()
      pulling = true
    }
    progress.value = pullProgress(dy)
  }

  function onEnd() {
    if (refreshing.value) return
    if (progress.value < 1) return reset()
    refreshing.value = true
    window.location.reload()
  }

  onMounted(() => {
    if (!isIosApp()) return
    document.addEventListener('touchstart', onStart, { passive: true })
    document.addEventListener('touchmove', onMove, { passive: true })
    document.addEventListener('touchend', onEnd)
    document.addEventListener('touchcancel', reset)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('touchstart', onStart)
    document.removeEventListener('touchmove', onMove)
    document.removeEventListener('touchend', onEnd)
    document.removeEventListener('touchcancel', reset)
  })

  return { progress, refreshing }
}
