// 마우스로 끌어 가로로 넘긴다. 터치·펜은 브라우저의 기본 스크롤을 그대로 쓴다.
// 화살표나 끝없이 도는 줄은 useDragScroll을, 끌기만 필요한 줄은 v-drag-scroll을 쓴다.
import { type ObjectDirective, ref, type Ref, shallowRef } from 'vue'

// 이만큼 움직이기 전에는 클릭으로 본다.
const DRAG_THRESHOLD = 5
// 한 장씩 멈추는 줄(scroll-snap)은 한 장 폭의 이만큼 끌면 다음 장으로 넘어간다.
const SNAP_RATIO = 0.15
const SNAP_SETTLE_MS = 500

function canScroll(target: HTMLElement): boolean {
  return target.scrollWidth > target.clientWidth && /auto|scroll/.test(getComputedStyle(target).overflowX)
}

/** 한 장씩 멈추는 줄에서 손을 뗐을 때 멈출 장. from은 끌기 시작한 장, moved는 넘긴 거리(px, 다음 쪽이 +) */
export function snapIndex(from: number, moved: number, pitch: number): number {
  if (pitch <= 0) return from
  const pages = Math.abs(moved) / pitch
  const steps = Math.floor(pages) + (pages % 1 > SNAP_RATIO ? 1 : 0)
  return from + Math.sign(moved) * steps
}

// wrap: 끝없이 도는 줄에서 가려는 위치를 똑같이 보이는 위치로 바꾼다.
export function useDragScroll(
  element: Readonly<Ref<HTMLElement | null>>,
  wrap: (left: number) => number = (left) => left,
) {
  const dragging = ref(false)
  let pressed = false
  let moved = false
  let snaps = false
  let startX = 0
  let startLeft = 0
  let snapTimer: ReturnType<typeof setTimeout> | undefined

  function onPointerDown(event: PointerEvent) {
    moved = false
    const target = element.value
    if (event.pointerType !== 'mouse' || event.button !== 0 || !target || !canScroll(target)) return
    pressed = true
    startX = event.clientX
    startLeft = target.scrollLeft
  }

  function onPointerMove(event: PointerEvent) {
    const target = element.value
    if (!pressed || !target) return
    // 영역 밖에서 버튼을 뗀 경우
    if ((event.buttons & 1) === 0) return end()

    const distance = event.clientX - startX
    if (!moved && Math.abs(distance) < DRAG_THRESHOLD) return
    if (!moved) {
      moved = true
      dragging.value = true
      target.setPointerCapture(event.pointerId)
      // 끄는 동안 스냅이 켜져 있으면 손을 따라오지 않는다
      clearTimeout(snapTimer)
      target.style.scrollSnapType = ''
      snaps = getComputedStyle(target).scrollSnapType !== 'none'
      if (snaps) target.style.scrollSnapType = 'none'
    }
    target.scrollLeft = wrap(startLeft - distance)
  }

  function settle(target: HTMLElement) {
    const [first, second] = target.children as unknown as HTMLElement[]
    const pitch = first && second ? second.offsetLeft - first.offsetLeft : 0
    if (pitch > 0) {
      const index = snapIndex(Math.round(startLeft / pitch), target.scrollLeft - startLeft, pitch)
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      target.scrollTo({ left: index * pitch, behavior: still ? 'instant' : 'smooth' })
    }
    // 다 넘어간 뒤에 스냅을 되돌려야 중간에 튀지 않는다
    snapTimer = setTimeout(() => (target.style.scrollSnapType = ''), SNAP_SETTLE_MS)
  }

  function end() {
    if (dragging.value && snaps && element.value) settle(element.value)
    pressed = false
    dragging.value = false
  }

  // 끌고 난 뒤의 클릭으로 카드가 열리지 않게 한다. 키보드 클릭(detail 0)은 막지 않는다.
  function onClick(event: MouseEvent) {
    if (!moved || event.detail === 0) return
    event.preventDefault()
    event.stopPropagation()
  }

  // 화살표 버튼: 카드 하나(폭 + 간격)만큼 넘긴다.
  function scrollByCard(direction: 1 | -1) {
    const target = element.value
    const card = target?.firstElementChild
    if (!target || !card) return
    const gap = parseFloat(getComputedStyle(target).columnGap) || 0
    target.scrollLeft = wrap(target.scrollLeft)
    target.scrollBy({ left: direction * (card.clientWidth + gap), behavior: 'smooth' })
  }

  return { scrollByCard, dragging, onPointerDown, onPointerMove, onPointerEnd: end, onClick }
}

/** 가로로 넘치는 줄을 마우스로도 끌 수 있게 한다. 넘치지 않으면 아무것도 하지 않는다 */
export const vDragScroll: ObjectDirective<HTMLElement> = {
  mounted(element) {
    const drag = useDragScroll(shallowRef(element))
    element.dataset.dragScroll = ''
    element.addEventListener('pointerdown', drag.onPointerDown)
    element.addEventListener('pointermove', drag.onPointerMove)
    element.addEventListener('pointerup', drag.onPointerEnd)
    element.addEventListener('pointercancel', drag.onPointerEnd)
    element.addEventListener('click', drag.onClick, true)
    // 사진·링크가 브라우저의 기본 끌기로 따라오지 않게 한다
    element.addEventListener('dragstart', (event) => event.preventDefault())
  },
}
