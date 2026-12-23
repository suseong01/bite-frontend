import { describe, expect, it } from 'vitest'

import { settleStage } from './sheetDrag'

// S03 시트의 단계: 낮음 76%, 중간 50%, 높음 14%
const TOPS = [0.76, 0.5, 0.14]

describe('settleStage', () => {
  it('천천히 놓으면 가장 가까운 단계에 멈춘다', () => {
    expect(settleStage(0.7, 0, TOPS)).toBe(0)
    expect(settleStage(0.45, 0.1, TOPS)).toBe(1)
    expect(settleStage(0.2, -0.1, TOPS)).toBe(2)
  })

  it('빠르게 튕기면 조금만 움직여도 그 방향의 다음 단계로 간다', () => {
    expect(settleStage(0.43, -1, TOPS)).toBe(2)
    expect(settleStage(0.57, 1, TOPS)).toBe(0)
  })

  it('단계 바로 옆에서 놓으면 튕겨도 그 단계에 멈춘다', () => {
    expect(settleStage(0.49, -1, TOPS)).toBe(1)
  })

  it('더 갈 단계가 없으면 끝 단계에 머문다', () => {
    expect(settleStage(0.14, -1, TOPS)).toBe(2)
    expect(settleStage(0.76, 1, TOPS)).toBe(0)
  })
})
