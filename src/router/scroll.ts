// 화면을 옮길 때의 스크롤 위치. 새 화면은 맨 위에서, 뒤로 가면 보던 자리에서 시작한다.
import type { RouteLocationNormalized, RouterScrollBehavior } from 'vue-router'

// 목록을 다시 받는 동안 기다리는 시간. 넘으면 갈 수 있는 데까지만 내린다
const RESTORE_TIMEOUT_MS = 2000
const USER_EVENTS = ['touchstart', 'wheel', 'keydown', 'pointerdown'] as const

type Location = Pick<RouteLocationNormalized, 'matched' | 'params'>

/** 필터나 팝업처럼 주소만 바뀌고 화면은 그대로인 이동 (예: /my ↔ /my/follow) */
export function isSameScreen(to: Location, from: Location): boolean {
  const screenOf = (location: Location) => location.matched.at(-1)?.components?.default
  const screen = screenOf(to)
  return screen !== undefined && screen === screenOf(from) && JSON.stringify(to.params) === JSON.stringify(from.params)
}

/** 화면이 그 위치까지 내려갈 만큼 길어지기를 기다린다. 그사이 사용자가 움직이면 false */
function waitForHeight(top: number): Promise<boolean> {
  return new Promise((resolve) => {
    const start = performance.now()
    let touched = false
    const onUser = () => (touched = true)
    USER_EVENTS.forEach((name) => window.addEventListener(name, onUser, { passive: true }))

    function check() {
      const ready = document.documentElement.scrollHeight - window.innerHeight >= top
      if (!touched && !ready && performance.now() - start < RESTORE_TIMEOUT_MS) {
        requestAnimationFrame(check)
        return
      }
      USER_EVENTS.forEach((name) => window.removeEventListener(name, onUser))
      resolve(!touched)
    }
    requestAnimationFrame(check)
  })
}

export const scrollBehavior: RouterScrollBehavior = async (to, from, saved) => {
  if (isSameScreen(to, from)) return false
  if (!saved?.top) return { left: 0, top: 0 }
  window.scrollTo(0, 0)
  return (await waitForHeight(saved.top)) ? saved : false
}
