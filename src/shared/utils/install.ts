// 웹앱 설치. 안드로이드 Chrome은 설치 창을 띄울 수 있고, 아이폰은 공유 메뉴에서 직접 추가해야 한다.
import { computed, ref } from 'vue'

/** Chrome 계열만 보내는 이벤트라 표준 타입에 없다 */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISSED_KEY = 'bite:install-dismissed'
export const HIDE_DAYS = 30
const DAY_MS = 24 * 60 * 60 * 1000

// 앱 안의 브라우저에는 "홈 화면에 추가"가 없거나 다른 곳에 있다
const IN_APP = /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\//i

export const isIosBrowser = (userAgent: string) => /iPhone|iPod|iPad/.test(userAgent) && !IN_APP.test(userAgent)

/** 닫은 지 HIDE_DAYS일이 안 지났으면 true */
export function isDismissed(stored: string | null, now: number): boolean {
  const at = Number(stored)
  return at > 0 && now - at < HIDE_DAYS * DAY_MS
}

export function isInstalled(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

const promptEvent = ref<InstallPromptEvent | null>(null)
const hidden = ref(true)

/** 설치 이벤트는 화면이 뜨기 전에 올 수 있어 앱이 시작할 때 부른다 */
export function watchInstall() {
  try {
    hidden.value = isInstalled() || isDismissed(localStorage.getItem(DISMISSED_KEY), Date.now())
  } catch {
    hidden.value = isInstalled()
  }
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault() // 브라우저가 띄우는 안내 대신 홈의 안내를 쓴다
    promptEvent.value = event as InstallPromptEvent
  })
  window.addEventListener('appinstalled', () => (hidden.value = true))
}

/** prompt: 설치 창을 띄울 수 있음, guide: 방법을 알려 줘야 함(아이폰), null: 안내하지 않음 */
export const installMode = computed(() => {
  if (hidden.value) return null
  if (promptEvent.value) return 'prompt'
  return isIosBrowser(navigator.userAgent) ? 'guide' : null
})

export async function promptInstall() {
  const event = promptEvent.value
  if (!event) return
  const { outcome } = await event.prompt()
  promptEvent.value = null // 한 이벤트로 한 번만 띄울 수 있다
  if (outcome === 'dismissed') dismissInstall()
}

export function dismissInstall() {
  hidden.value = true
  try {
    localStorage.setItem(DISMISSED_KEY, String(Date.now()))
  } catch {
    // 저장하지 못하면 다음에 다시 보일 뿐이다
  }
}
