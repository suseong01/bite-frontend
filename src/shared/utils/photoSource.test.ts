import { describe, expect, it } from 'vitest'

import { hasTourPhoto } from './photoSource'

describe('hasTourPhoto', () => {
  it('한국관광공사 사진이 하나라도 있으면 참이다', () => {
    expect(hasTourPhoto([{ thumbnailSource: 'REVIEW' }, { thumbnailSource: 'TOUR_API' }])).toBe(true)
  })

  it('리뷰 사진이거나 사진이 없으면 거짓이다', () => {
    expect(hasTourPhoto([{ thumbnailSource: 'REVIEW' }, { thumbnailSource: null }])).toBe(false)
    expect(hasTourPhoto([])).toBe(false)
  })
})
