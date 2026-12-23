import { describe, expect, it } from 'vitest'

import { addMenu, clampRating, isContentValid, MENU_MAX, parseRating, photoFilesError } from './reviewInput'

describe('별점', () => {
  it('0.1 단위, 1.0~5.0으로 맞춘다', () => {
    expect(clampRating(4.26)).toBe(4.3)
    expect(clampRating(0.2)).toBe(1)
    expect(clampRating(7)).toBe(5)
  })

  it('쓸 수 없는 직접 입력은 null이다', () => {
    expect(parseRating('4.3')).toBe(4.3)
    for (const text of ['', '0', '5.1', '4.25', 'abc']) expect(parseRating(text)).toBeNull()
  })
})

describe('isContentValid', () => {
  it('앞뒤 공백을 빼고 1~1000자만 받는다', () => {
    expect(isContentValid('  \n ')).toBe(false)
    expect(isContentValid(' 맛 ')).toBe(true)
    expect(isContentValid('가'.repeat(1000))).toBe(true)
    expect(isContentValid('가'.repeat(1001))).toBe(false)
  })
})

describe('addMenu', () => {
  it('공백을 빼고 더하며 빈 값·중복·11번째는 무시한다', () => {
    expect(addMenu(['교자'], ' 시오라멘 ')).toEqual(['교자', '시오라멘'])
    expect(addMenu(['교자'], '교자 ')).toEqual(['교자'])
    expect(addMenu([], '  ')).toEqual([])
    const full = Array.from({ length: MENU_MAX }, (_, i) => `메뉴${i}`)
    expect(addMenu(full, '더')).toBe(full)
  })
})

describe('photoFilesError', () => {
  const jpg = { size: 1000, type: 'image/jpeg' }

  it('장수·형식·크기를 확인한다', () => {
    expect(photoFilesError([jpg], 1)).toBe('')
    expect(photoFilesError([jpg, jpg], 1)).toContain('10장')
    expect(photoFilesError([{ ...jpg, type: 'image/heic' }], 1)).toContain('webp')
    expect(photoFilesError([{ ...jpg, size: 10 * 1024 * 1024 }], 1)).toBe('')
    expect(photoFilesError([{ ...jpg, size: 10 * 1024 * 1024 + 1 }], 1)).toContain('10MB')
  })
})
