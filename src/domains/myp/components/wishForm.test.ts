import { describe, expect, it } from 'vitest'

import { listPatch, listValues, memoValue } from './wishForm'

describe('wishForm', () => {
  it('메모는 앞뒤 공백을 빼고, 비었으면 null이다', () => {
    expect(memoValue('  점심에  ')).toBe('점심에')
    expect(memoValue('   ')).toBeNull()
  })

  it('목록 이름과 메모를 다듬는다', () => {
    expect(listValues(' 브런치 ', '')).toEqual({ name: '브런치', memo: null })
  })

  it('목록 편집은 바뀐 항목만 보낸다', () => {
    const before = { name: '브런치', memo: '홍대' }
    expect(listPatch(before, { name: '브런치', memo: null })).toEqual({ memo: null })
    expect(listPatch(before, { name: '주말', memo: '홍대' })).toEqual({ name: '주말' })
    expect(listPatch(before, { ...before })).toBeNull()
  })
})
