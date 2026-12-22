// FUNC-STORE-011 카카오 지도 SDK 로더. 지도 화면은 모두 이 함수로 SDK를 불러온다.
import type { KakaoMaps } from '../types/kakaoMap'

const SDK_URL = 'https://dapi.kakao.com/v2/maps/sdk.js'
const LOAD_TIMEOUT_MS = 10_000

type KakaoWindow = Window & { kakao?: { maps: KakaoMaps } }

let pending: Promise<KakaoMaps> | null = null

/** SDK를 한 번만 불러온다. 실패하면 다음 호출에서 처음부터 다시 시도한다. */
export function loadKakaoMap(appKey: string | undefined = import.meta.env.VITE_KAKAO_MAP_JS_KEY): Promise<KakaoMaps> {
  if (!appKey) return Promise.reject(new Error('VITE_KAKAO_MAP_JS_KEY가 없습니다.'))
  pending ??= inject(appKey).catch((error: unknown) => {
    pending = null
    throw error
  })
  return pending
}

function inject(appKey: string): Promise<KakaoMaps> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const fail = () => {
      clearTimeout(timer)
      script.remove()
      reject(new Error('카카오 지도 SDK를 불러오지 못했습니다.'))
    }
    const timer = setTimeout(fail, LOAD_TIMEOUT_MS)

    script.src = `${SDK_URL}?appkey=${encodeURIComponent(appKey)}&autoload=false&libraries=clusterer`
    script.onerror = fail
    script.onload = () => {
      const maps = (window as KakaoWindow).kakao?.maps
      if (!maps) return fail()
      maps.load(() => {
        clearTimeout(timer)
        resolve(maps)
      })
    }
    document.head.appendChild(script)
  })
}
