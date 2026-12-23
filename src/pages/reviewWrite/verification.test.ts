import { describe, expect, it } from 'vitest'

import { distanceMeters, handOver, isNearStore, takeOver } from './verification'

const STORE = { lat: 37.5843834, lng: 127.0011681 }

describe('거리', () => {
  it('Haversine으로 계산한다', () => {
    expect(distanceMeters(STORE, STORE)).toBe(0)
    // 위도 0.01도 = 약 1,112m
    expect(distanceMeters(STORE, { ...STORE, lat: STORE.lat + 0.01 })).toBeCloseTo(1111.9, 0)
  })

  it('500m까지 가까운 것으로 본다', () => {
    expect(isNearStore(500)).toBe(true)
    expect(isNearStore(500.1)).toBe(false)
  })
})

describe('인증 결과 넘기기', () => {
  const verification = { location: STORE, photos: [] }

  it('같은 가게에서 한 번만 꺼낼 수 있다', () => {
    handOver(1, verification)
    expect(takeOver(1)).toEqual(verification)
    expect(takeOver(1)).toBeNull()
  })

  it('다른 가게면 버린다', () => {
    handOver(1, verification)
    expect(takeOver(2)).toBeNull()
    expect(takeOver(1)).toBeNull()
  })
})
