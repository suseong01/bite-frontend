import { describe, expect, it } from 'vitest'

import { splitByKeyword } from './highlight'

const matched = (name: string, keyword: string) =>
  splitByKeyword(name, keyword)
    .map((part) => (part.match ? `[${part.text}]` : part.text))
    .join('')

describe('splitByKeyword', () => {
  it('일치하는 부분을 모두 나눈다', () => {
    expect(matched('라멘신주쿠 라멘', '라멘')).toBe('[라멘]신주쿠 [라멘]')
    expect(matched('멘야하나비', '하나')).toBe('멘야[하나]비')
  })

  it('영문 대소문자를 가리지 않고 원래 글자를 유지한다', () => {
    expect(matched('Pho 02', 'pho')).toBe('[Pho] 02')
  })

  it('일치하지 않거나 검색어가 비면 이름 그대로다', () => {
    expect(matched('국밥집', '라멘')).toBe('국밥집')
    expect(matched('국밥집', ' ')).toBe('국밥집')
  })
})
