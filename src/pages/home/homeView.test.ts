import { describe, expect, it } from 'vitest'

import { collectionCards, findSpecialtyId, LIVE_MAX, mergeLive, moveOf, scoreText } from './homeView'

describe('findSpecialtyId', () => {
  const categories = [{ categoryId: 3, name: '일식', children: [{ categoryId: 21, name: '라멘' }] }]

  it('특화 카테고리를 이름으로 찾는다', () => {
    expect(findSpecialtyId(categories, '라멘')).toBe(21)
    expect(findSpecialtyId(categories, '스시')).toBeNull()
  })
})

describe('collectionCards', () => {
  it('연도·라멘이 없으면 문구를 비우고 라멘 카드를 뺀다', () => {
    const cards = collectionCards(null, null)
    expect(cards.map((card) => card.key)).toEqual(['bite100', 'michelin', 'blueribbon', 'new'])
    expect(cards[0]!.sub).toBe('')
  })

  it('연도와 라멘이 있으면 문구를 채우고 라멘 카드를 마지막에 붙인다', () => {
    const cards = collectionCards(2026, 21)
    expect(cards[0]!.sub).toBe('2026 선정 가게 보기')
    expect(cards.at(-1)!.key).toBe('ramen')
  })
})

describe('moveOf', () => {
  it('신규·상승·하락을 나누고 변동이 없으면 표시하지 않는다', () => {
    expect(moveOf({ isNew: true, rankChange: null })?.text).toBe('NEW')
    expect(moveOf({ isNew: false, rankChange: 3 })?.text).toBe('▲ 3')
    expect(moveOf({ isNew: false, rankChange: -2 })?.text).toBe('▼ 2')
    expect(moveOf({ isNew: false, rankChange: 0 })).toBeNull()
    expect(moveOf({ isNew: false, rankChange: null })).toBeNull()
  })
})

describe('mergeLive', () => {
  const review = (reviewId: number) => ({ reviewId })

  it('새 리뷰를 앞에 붙이고 중복을 없앤다', () => {
    expect(mergeLive([review(2), review(1)], [review(3), review(2)])).toEqual([review(3), review(2), review(1)])
  })

  it('최대 개수까지만 남긴다', () => {
    const current = Array.from({ length: LIVE_MAX }, (_, i) => review(LIVE_MAX - i))
    const merged = mergeLive(current, [review(LIVE_MAX + 1)])
    expect(merged).toHaveLength(LIVE_MAX)
    expect(merged.at(-1)).toEqual(review(2))
  })
})

describe('scoreText', () => {
  it('평점이 없으면 -', () => {
    expect(scoreText(4.312)).toBe('4.31')
    expect(scoreText(null)).toBe('-')
  })
})
