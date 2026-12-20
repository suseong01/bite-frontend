import { describe, expect, it } from 'vitest'

import { shortRegionName } from './regionName'

describe('shortRegionName', () => {
  it('특별시·광역시·도를 줄인다', () => {
    expect(shortRegionName('서울특별시')).toBe('서울')
    expect(shortRegionName('부산광역시')).toBe('부산')
    expect(shortRegionName('경기도')).toBe('경기')
    expect(shortRegionName('강원특별자치도')).toBe('강원')
    expect(shortRegionName('제주특별자치도')).toBe('제주')
    expect(shortRegionName('세종특별자치시')).toBe('세종')
  })
  it('충청·전라·경상은 두 글자로 줄인다', () => {
    expect(shortRegionName('충청북도')).toBe('충북')
    expect(shortRegionName('경상남도')).toBe('경남')
    expect(shortRegionName('전북특별자치도')).toBe('전북')
  })
  it('전국과 시군구는 그대로 둔다', () => {
    expect(shortRegionName('전국')).toBe('전국')
    expect(shortRegionName('마포구')).toBe('마포구')
  })
})
