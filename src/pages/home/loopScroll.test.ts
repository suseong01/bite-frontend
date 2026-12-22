import { describe, expect, it } from 'vitest'

import { loopPosition } from './loopScroll'

describe('loopPosition', () => {
  it('두 번째 묶음 안에 있으면 그대로 둔다', () => {
    expect(loopPosition(1000, 1000)).toBe(1000)
    expect(loopPosition(1999, 1000)).toBe(1999)
  })

  it('앞뒤로 벗어나면 똑같이 보이는 위치로 옮긴다', () => {
    expect(loopPosition(2000, 1000)).toBe(1000)
    expect(loopPosition(700, 1000)).toBe(1700)
    expect(loopPosition(-1300, 1000)).toBe(1700)
  })

  it('폭을 아직 모르면 옮기지 않는다', () => {
    expect(loopPosition(300, 0)).toBe(300)
  })
})
