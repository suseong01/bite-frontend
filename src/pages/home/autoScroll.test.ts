import { describe, expect, it } from 'vitest'

import { nextPosition } from './autoScroll'

describe('nextPosition', () => {
  it('카드 한 장 폭을 itemMs 동안 지나간다', () => {
    // 100px 카드 10장, 한 장에 1초 → 1ms에 0.1px
    expect(nextPosition(1000, 20, 1000, 10, 1000)).toBeCloseTo(1002)
  })

  it('묶음 끝에 닿으면 똑같이 보이는 앞자리로 돌아간다', () => {
    expect(nextPosition(1999, 20, 1000, 10, 1000)).toBeCloseTo(1001)
  })

  it('화면이 오래 멈췄다 돌아와도 크게 건너뛰지 않는다', () => {
    expect(nextPosition(1000, 60_000, 1000, 10, 1000)).toBeCloseTo(1005)
  })

  it('폭을 아직 모르면 움직이지 않는다', () => {
    expect(nextPosition(30, 16, 0, 10, 1000)).toBe(30)
  })
})
