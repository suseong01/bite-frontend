import { describe, expect, it } from 'vitest'

import { shortRegionName, sortByCitySize, storeAreaLabel } from './regionName'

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

describe('sortByCitySize', () => {
  it('가나다순 시도를 큰 도시순으로 바꾼다', () => {
    const names = ['강원특별자치도', '경기도', '광주광역시', '대전광역시', '부산광역시', '서울특별시']
    const sorted = sortByCitySize(names, (name) => name).map(shortRegionName)
    expect(sorted).toEqual(['서울', '부산', '대전', '광주', '경기', '강원'])
  })

  it('모르는 이름은 뒤에 두고 원본은 바꾸지 않는다', () => {
    const names = ['새지역', '서울특별시']
    expect(sortByCitySize(names, (name) => name)).toEqual(['서울특별시', '새지역'])
    expect(names).toEqual(['새지역', '서울특별시'])
  })
})

describe('storeAreaLabel', () => {
  it('전국 화면은 시도 약칭을 붙인다', () => {
    expect(storeAreaLabel('마포구', '홍대', true)).toBe('서울 홍대')
    expect(storeAreaLabel('부산광역시', '전포', true)).toBe('부산 전포')
    expect(storeAreaLabel('경기도', '인계', true)).toBe('경기 인계')
  })

  it('지역을 고른 화면은 동네 이름만 보여 준다', () => {
    expect(storeAreaLabel('마포구', '합정', false)).toBe('합정')
    expect(storeAreaLabel('부산광역시', '전포', false)).toBe('전포')
  })

  it('동네 이름이 없으면 지역 이름을 그대로 보여 준다', () => {
    expect(storeAreaLabel('마포구', null, true)).toBe('마포구')
    expect(storeAreaLabel('부산광역시', null, false)).toBe('부산광역시')
  })
})
