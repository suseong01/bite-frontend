// 마우스로 끌어 가로로 넘긴다. 터치·펜은 브라우저의 기본 스크롤을 그대로 쓴다.
import { ref, type Ref } from 'vue'

// 이만큼 움직이기 전에는 클릭으로 본다.
const DRAG_THRESHOLD = 5

// wrap: 끝없이 도는 줄에서 가려는 위치를 똑같이 보이는 위치로 바꾼다.
export function useDragScroll(
  element: Readonly<Ref<HTMLElement | null>>,
  wrap: (left: number) => number = (left) => left,
) {
  const dragging = ref(false)
  let pressed = false
  let moved = false
  let startX = 0
  let startLeft = 0

  function onPointerDown(event: PointerEvent) {
    moved = false
    if (event.pointerType !== 'mouse' || event.button !== 0 || !element.value) return
    pressed = true
    startX = event.clientX
    startLeft = element.value.scrollLeft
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
    }
    target.scrollLeft = wrap(startLeft - distance)
  }

  function end() {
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
