import { describe, expect, it } from 'vitest'

import { isPullingDown, pullProgress } from './pullRefresh'

describe('pullProgress', () => {
  it('120px 이상 당기면 1이다', () => {
    expect(pullProgress(60)).toBe(0.5)
    expect(pullProgress(120)).toBe(1)
    expect(pullProgress(300)).toBe(1)
  })

  it('시작한 곳보다 위로 올리면 0이다', () => {
    expect(pullProgress(-30)).toBe(0)
  })
})

describe('isPullingDown', () => {
  it('조금만 움직이면 아직 정하지 않는다', () => {
    expect(isPullingDown(2, 5)).toBeNull()
  })

  it('아래로 당길 때만 true다', () => {
    expect(isPullingDown(3, 20)).toBe(true)
    expect(isPullingDown(0, -20)).toBe(false)
    expect(isPullingDown(20, 5)).toBe(false)
  })
})
