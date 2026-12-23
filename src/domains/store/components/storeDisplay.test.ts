import { describe, expect, it } from 'vitest'

import type { StoreDetailResponse } from '../types/store'
import { badgeLabels, infoRows, metaLine, scoreText } from './storeDisplay'

const store: StoreDetailResponse = {
  storeId: 1024,
  name: '멘야하나비 홍대점',
  categoryName: '일식',
  specialtyName: '라멘',
  regionName: '마포구',
  areaName: '홍대',
  roadAddress: '서울 마포구 와우산로 00',
  jibunAddress: '서울 마포구 서교동 000',
  phone: '02-000-0000',
  kakaoPlaceUrl: null,
  status: 'OPEN',
  closedAt: null,
  lat: null,
  lng: null,
  photos: [],
  imageUrl: null,
  imageSource: null,
  score: { weightedScore: 4.312, reviewCount: 57, reviewerCount: 57, calculatedAt: '2026-12-10T04:12:00+09:00' },
  badges: { ranking: { regionName: '마포구', categoryName: '일식', rank: 2 }, bite100: [], awards: [] },
  my: null,
}

describe('badgeLabels', () => {
  it('랭킹·BITE 100·수상 순서로 명세의 문구를 만든다', () => {
    const labels = badgeLabels({
      ranking: { regionName: '마포구', categoryName: '일식', rank: 2 },
      bite100: [
        { year: 2026, regionName: '서울특별시', categoryName: '일식', consecutiveYears: 2 },
        { year: 2026, regionName: '마포구', categoryName: '라멘', consecutiveYears: 1 },
      ],
      awards: [
        { awardType: 'MICHELIN', grade: '1', awardYear: 2026 },
        { awardType: 'MICHELIN', grade: 'BIB', awardYear: 2025 },
        { awardType: 'BLUE_RIBBON', grade: '2', awardYear: 2026 },
      ],
    })

    expect(labels.map((l) => l.text)).toEqual([
      '마포구 일식 2위',
      'BITE 100 · 서울 일식 · 2026 · 2년 연속',
      'BITE 100 · 마포구 라멘 · 2026',
      '미쉐린 1스타 · 2026',
      '미쉐린 빕 구르망 · 2025',
      '블루리본 2개 · 2026',
    ])
    expect(new Set(labels.map((l) => l.key)).size).toBe(labels.length)
  })

  it('시도 이름은 짧게 쓴다', () => {
    const ranking = { regionName: '서울특별시', categoryName: '한식', rank: 1 }
    expect(badgeLabels({ ranking, bite100: [], awards: [] })[0]?.text).toBe('서울 한식 1위')
    const rows = infoRows({ ...store, badges: { ranking, bite100: [], awards: [] } })
    expect(rows.find((r) => r.label === '랭킹')?.value).toBe('서울 한식 1위')
  })

  it('전국·전체 랭킹은 "전국 n위"로 줄인다', () => {
    const [label] = badgeLabels({
      ranking: { regionName: '전국', categoryName: '전체', rank: 7 },
      bite100: [],
      awards: [],
    })
    expect(label?.text).toBe('전국 7위')
  })
})

describe('metaLine', () => {
  it('음식 종류·특화·지역 순서이고 시도를 붙인다', () => {
    expect(metaLine(store)).toBe('일식 · 라멘 · 서울 홍대')
  })

  it('서울 밖의 구는 주소의 시도를 쓴다', () => {
    const busan = {
      ...store,
      specialtyName: null,
      regionName: '해운대구',
      areaName: '해운대',
      roadAddress: '부산광역시 해운대구 구남로 00',
    }
    expect(metaLine(busan)).toBe('일식 · 부산 해운대')
  })

  it('동네 이름이 없으면 구 이름을 쓴다', () => {
    expect(metaLine({ ...store, specialtyName: null, areaName: null })).toBe('일식 · 마포구')
  })
})

describe('infoRows', () => {
  it('값이 없는 행은 뺀다', () => {
    const rows = infoRows({
      ...store,
      phone: null,
      badges: { ranking: null, bite100: [], awards: [] },
      score: { ...store.score, calculatedAt: null },
    })
    expect(rows.map((r) => r.label)).toEqual(['주소', '카테고리', '영업 상태'])
  })

  it('카테고리와 영업 상태는 덧붙이는 말 없이 보여 준다', () => {
    const rows = infoRows(store)
    expect(rows.find((r) => r.label === '카테고리')?.value).toBe('일식')
    expect(rows.find((r) => r.label === '영업 상태')?.value).toBe('영업 중')
  })

  it('폐업 가게는 폐업일을 함께 보여 준다', () => {
    const rows = infoRows({ ...store, status: 'CLOSED', closedAt: '2026-11-30' })
    expect(rows.find((r) => r.label === '영업 상태')?.value).toBe('폐업 · 2026.11.30')
  })
})

describe('scoreText', () => {
  it('소수 둘째 자리로 보여 주고 없으면 "-"', () => {
    expect(scoreText(4.312)).toBe('4.31')
    expect(scoreText(null)).toBe('-')
  })
})
