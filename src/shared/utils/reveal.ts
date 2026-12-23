// 스크롤해서 보이기 시작할 때 한 번 떠오르게 한다 (v-reveal). 모양은 global.css의 `[data-reveal]`이 정한다.
// 처음부터 화면에 보이는 요소, 모바일 폭, 동작 줄이기 설정에서는 아무것도 하지 않는다.
import type { ObjectDirective } from 'vue'

const SKIP_QUERY = '(max-width: 767px), (prefers-reduced-motion: reduce)'
const observers = new WeakMap<HTMLElement, IntersectionObserver>()

export const vReveal: ObjectDirective<HTMLElement> = {
  mounted(element) {
    if (!('IntersectionObserver' in window) || window.matchMedia(SKIP_QUERY).matches) return
    if (element.getBoundingClientRect().top < window.innerHeight) return

    element.dataset.reveal = 'wait'
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        element.dataset.reveal = 'in'
        observer.disconnect()
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    observer.observe(element)
    observers.set(element, observer)
  },
  unmounted(element) {
    observers.get(element)?.disconnect()
  },
}
