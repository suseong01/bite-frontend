import { describe, expect, it } from 'vitest'

import { findStacks, isSamePoint } from './mapStacks'

const a = { id: 1, lat: 37.5679225, lng: 126.9820552 }
const b = { id: 2, lat: 37.5679225, lng: 126.9820552 }
const c = { id: 3, lat: 37.5689225, lng: 126.9820552 }

describe('findStacks', () => {
  it('같은 자리의 핀끼리만 묶는다', () => {
    const stacks = findStacks([a, c, b])
    expect(stacks.get(1)).toEqual([1, 2])
    expect(stacks.get(2)).toEqual([1, 2])
    expect(stacks.has(3)).toBe(false)
  })

  it('핀이 없으면 비어 있다', () => {
    expect(findStacks([]).size).toBe(0)
  })
})

describe('isSamePoint', () => {
  it('모두 같은 자리일 때만 true다', () => {
    expect(isSamePoint([a, b])).toBe(true)
    expect(isSamePoint([a, b, c])).toBe(false)
    expect(isSamePoint([])).toBe(false)
  })
})
