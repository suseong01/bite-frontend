import { describe, expect, it } from 'vitest'

import { snapIndex } from './dragScroll'

describe('snapIndex', () => {
  it('조금만 끌면 제자리로 돌아온다', () => {
    expect(snapIndex(2, 30, 390)).toBe(2)
    expect(snapIndex(2, -30, 390)).toBe(2)
  })

  it('한 장 폭의 15%를 넘기면 끈 방향의 다음 장으로 간다', () => {
    expect(snapIndex(2, 80, 390)).toBe(3)
    expect(snapIndex(2, -80, 390)).toBe(1)
  })

  it('여러 장을 끌면 그만큼 넘어간다', () => {
    expect(snapIndex(0, 800, 390)).toBe(2)
  })

  it('폭을 모르면 움직이지 않는다', () => {
    expect(snapIndex(1, 200, 0)).toBe(1)
  })
})
