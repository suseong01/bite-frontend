import { describe, expect, it } from 'vitest'

import { barHeights, calculatedLabel, diffText, ratingPosition } from './ratingChart'

describe('ratingChart', () => {
  it('별점을 가로 위치로 바꾼다', () => {
    expect(ratingPosition(1)).toBe(0)
    expect(ratingPosition(3)).toBe(50)
    expect(ratingPosition(5)).toBe(100)
  })

  it('가장 많은 구간을 100%로 하고 0개 구간도 4%는 남긴다', () => {
    const bars = barHeights([
      { from: 1, to: 1.4, count: 0 },
      { from: 1.5, to: 1.9, count: 5 },
      { from: 2, to: 2.4, count: 10 },
    ])
    expect(bars.map((bar) => bar.height)).toEqual([4, 50, 100])
    expect(bars.map((bar) => bar.top)).toEqual([false, false, true])
  })

  it('모두 0개면 강조하지 않는다', () => {
    expect(barHeights([{ from: 1, to: 1.4, count: 0 }])[0]).toMatchObject({ height: 4, top: false })
  })

  it('평균과의 차이를 문구로 만든다', () => {
    expect(diffText(-0.3)).toBe('0.3점 낮게')
    expect(diffText(0.56)).toBe('0.6점 높게')
    expect(diffText(-0.04)).toBe('BITE 평균과 비슷하게')
  })

  it('계산 시각을 날짜로 보여 준다', () => {
    expect(calculatedLabel('2026-12-10T04:00:00+09:00')).toBe('12월 10일 기준')
  })
})
