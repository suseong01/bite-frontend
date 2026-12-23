import { describe, expect, it } from 'vitest'

import { HIDE_DAYS, isDismissed, isIosBrowser } from './install'

const DAY = 24 * 60 * 60 * 1000
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Safari/604.1'

describe('isDismissed', () => {
  it('닫은 뒤 정해진 날까지만 숨긴다', () => {
    const now = 1000 * DAY
    expect(isDismissed(String(now - (HIDE_DAYS - 1) * DAY), now)).toBe(true)
    expect(isDismissed(String(now - HIDE_DAYS * DAY), now)).toBe(false)
  })

  it('기록이 없거나 깨졌으면 보여 준다', () => {
    expect(isDismissed(null, DAY)).toBe(false)
    expect(isDismissed('x', DAY)).toBe(false)
  })
})

describe('isIosBrowser', () => {
  it('아이폰 브라우저만 직접 추가하는 방법을 안내한다', () => {
    expect(isIosBrowser(IPHONE)).toBe(true)
    expect(isIosBrowser('Mozilla/5.0 (Linux; Android 15) Chrome/140 Mobile Safari/537.36')).toBe(false)
  })

  it('카카오톡 같은 앱 안의 브라우저는 뺀다', () => {
    expect(isIosBrowser(`${IPHONE} KAKAOTALK 25.1.0`)).toBe(false)
  })
})
