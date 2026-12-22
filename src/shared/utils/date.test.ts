import { describe, expect, it } from 'vitest'

import { formatCalculatedAt, formatDate } from './date'

describe('formatDate', () => {
  it('시각과 날짜를 같은 형식으로 보여 준다', () => {
    expect(formatDate('2026-11-28T16:10:02+09:00')).toBe('2026.11.28')
    expect(formatDate('2026-11-30')).toBe('2026.11.30')
  })
})

describe('formatCalculatedAt', () => {
  it('한국 시간 그대로 월·일·시·분을 보여 준다', () => {
    expect(formatCalculatedAt('2026-12-10T04:12:00+09:00')).toBe('12월 10일 04:12 기준')
    expect(formatCalculatedAt('2027-01-05T00:05:00+09:00')).toBe('1월 5일 00:05 기준')
  })
})
