import type { RouteLocationNormalized } from 'vue-router'
import { describe, expect, it } from 'vitest'

import { isSameScreen } from './scroll'

const My = {}
const Store = {}

function at(screen: object, params: Record<string, string> = {}) {
  return { matched: [{ components: { default: screen } }], params } as unknown as RouteLocationNormalized
}

describe('isSameScreen', () => {
  it('화면이 같으면 주소가 달라도 같은 화면이다 (MY 위에 뜨는 팔로우 팝업)', () => {
    expect(isSameScreen(at(My), at(My))).toBe(true)
  })

  it('다른 화면이면 아니다', () => {
    expect(isSameScreen(at(Store, { storeId: '1' }), at(My))).toBe(false)
  })

  it('같은 가게 상세라도 가게가 바뀌면 새 화면으로 본다', () => {
    expect(isSameScreen(at(Store, { storeId: '1' }), at(Store, { storeId: '2' }))).toBe(false)
  })

  it('처음 들어올 때는 앞 화면이 없다', () => {
    const start = { matched: [], params: {} } as unknown as RouteLocationNormalized
    expect(isSameScreen(at(My), start)).toBe(false)
  })
})
