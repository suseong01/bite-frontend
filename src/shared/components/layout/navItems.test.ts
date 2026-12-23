import { describe, expect, it } from 'vitest'

import { isNavActive, navItems } from './navItems'

const find = (label: string) => navItems.find((item) => item.label === label)!

describe('isNavActive', () => {
  it('홈은 / 에서만 활성이다', () => {
    expect(isNavActive(find('홈'), '/')).toBe(true)
    expect(isNavActive(find('홈'), '/ranking')).toBe(false)
  })

  it('검색·검색 결과 화면에서는 홈 메뉴가 활성이다', () => {
    expect(isNavActive(find('홈'), '/search')).toBe(true)
    expect(isNavActive(find('홈'), '/explore')).toBe(true)
    expect(isNavActive(find('랭킹'), '/search')).toBe(false)
  })

  it('BITE 100 화면에서는 랭킹 메뉴가 활성이다', () => {
    expect(isNavActive(find('랭킹'), '/award')).toBe(true)
  })

  it('하위 경로에서도 해당 메뉴가 활성이다', () => {
    expect(isNavActive(find('랭킹'), '/ranking')).toBe(true)
    expect(isNavActive(find('랭킹'), '/ranking/bite100')).toBe(true)
  })

  it('이름이 비슷한 다른 경로는 활성이 아니다', () => {
    expect(isNavActive(find('MY'), '/mypage')).toBe(false)
  })
})
