import { describe, expect, it } from 'vitest'

import { shouldDismiss } from './sheetDismiss'

describe('shouldDismiss', () => {
  it('시트 높이의 30% 이상 내리면 닫는다', () => {
    expect(shouldDismiss(120, 0, 400)).toBe(true)
    expect(shouldDismiss(119, 0, 400)).toBe(false)
  })

  it('아래로 빠르게 튕기면 조금만 내려도 닫는다', () => {
    expect(shouldDismiss(30, 0.8, 400)).toBe(true)
  })

  it('살짝 건드리거나 위로 튕기면 닫지 않는다', () => {
    expect(shouldDismiss(5, 2, 400)).toBe(false)
    expect(shouldDismiss(60, -1, 400)).toBe(false)
  })
})
