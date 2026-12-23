import { describe, expect, it } from 'vitest'

import { formatCalculatedAt, formatDate, formatTimeAgo } from './date'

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

describe('formatTimeAgo', () => {
  const now = Date.parse('2026-12-23T12:00:00+09:00')

  it('지난 시간을 분·시간·일 단위로 보여 준다', () => {
    expect(formatTimeAgo('2026-12-23T11:59:30+09:00', now)).toBe('방금 전')
    expect(formatTimeAgo('2026-12-23T11:58:00+09:00', now)).toBe('2분 전')
    expect(formatTimeAgo('2026-12-23T09:00:00+09:00', now)).toBe('3시간 전')
    expect(formatTimeAgo('2026-12-20T12:00:00+09:00', now)).toBe('3일 전')
  })

  it('30일이 넘으면 날짜를 보여 준다', () => {
    expect(formatTimeAgo('2026-10-01T12:00:00+09:00', now)).toBe('2026.10.01')
  })
})
