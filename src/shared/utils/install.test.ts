import { describe, expect, it } from 'vitest'

import { isIosBrowser } from './install'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Safari/604.1'

describe('isIosBrowser', () => {
  it('아이폰 브라우저만 직접 추가하는 방법을 안내한다', () => {
    expect(isIosBrowser(IPHONE)).toBe(true)
    expect(isIosBrowser('Mozilla/5.0 (Linux; Android 15) Chrome/140 Mobile Safari/537.36')).toBe(false)
  })

  it('카카오톡 같은 앱 안의 브라우저는 뺀다', () => {
    expect(isIosBrowser(`${IPHONE} KAKAOTALK 25.1.0`)).toBe(false)
  })
})
