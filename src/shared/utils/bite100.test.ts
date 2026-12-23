import { describe, expect, it } from 'vitest'

import { bite100Badge, bite100Badges, bite100Labels, visibleBite100 } from './bite100'

const award = (regionName: string, categoryName: string) => ({
  year: 2026,
  regionName,
  categoryName,
  consecutiveYears: 1,
})
const store = (...bite100: ReturnType<typeof award>[]) => ({
  categoryName: '일식',
  badges: { ranking: null, bite100, awards: [] },
})

describe('bite100Badge', () => {
  it('넓은 분야가 먼저 와도 특화 카테고리를 고른다', () => {
    const badge = bite100Badge(store(award('전국', '전체'), award('전국', '일식'), award('전국', '라멘')))
    expect(badge).toEqual({ label: '라멘', year: 2026, dark: false })
  })

  it('특화가 없으면 지역 선정을 쓴다', () => {
    const badge = bite100Badge(store(award('서울특별시', '전체'), award('서울특별시', '일식')))
    expect(badge).toEqual({ label: '서울', year: 2026, dark: true })
  })

  it('기본 카테고리 선정만 있거나 선정이 없으면 뱃지가 없다', () => {
    expect(bite100Badge(store(award('전국', '일식')))).toBeNull()
    expect(bite100Badge(store())).toBeNull()
  })
})

describe('bite100Badges', () => {
  it('받은 뱃지를 모두 원형 뱃지 값으로 만든다', () => {
    const badges = bite100Badges(store(award('전국', '라멘'), award('서울특별시', '전체'), award('마포구', '전체')))
    expect(badges).toEqual([
      { label: '라멘', year: 2026, dark: false },
      { label: '서울', year: 2026, dark: true },
    ])
  })
})

describe('visibleBite100', () => {
  it('BITE 100 화면에 명단이 있는 전국 × 특화, 시도 × 전체만 남긴다', () => {
    const shown = [award('전국', '라멘'), award('서울특별시', '전체'), award('경상남도', '전체')]
    const hidden = [
      award('전국', '전체'),
      award('전국', '일식'),
      award('서울특별시', '라멘'),
      award('금천구', '전체'),
      award('금천구', '라멘'),
      award('광주시', '전체'),
      award('고성군', '전체'),
    ]
    expect(visibleBite100([...hidden, ...shown], '일식')).toEqual(shown)
  })
})

describe('bite100Labels', () => {
  it('지역과 연속 선정을 이름에 담고 기본 카테고리는 뺀다', () => {
    const labels = bite100Labels(
      store(award('서울특별시', '전체'), award('전국', '일식'), { ...award('전국', '라멘'), consecutiveYears: 2 }),
    )
    expect(labels).toEqual([
      { label: '전체', name: '서울', year: 2026, dark: true },
      { label: '라멘', name: '전국 라멘 · 2년 연속', year: 2026, dark: false },
    ])
  })
})
