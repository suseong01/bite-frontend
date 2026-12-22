import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  clearGuestKeywords,
  loadGuestKeywords,
  loadGuestStores,
  removeGuestKeyword,
  saveGuestKeyword,
  saveGuestStore,
} from './guestHistory'

let saved: Record<string, string>

beforeEach(() => {
  saved = {}
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => saved[key] ?? null,
    setItem: (key: string, value: string) => {
      saved[key] = value
    },
  })
})

afterEach(() => vi.unstubAllGlobals())

describe('비회원 최근 검색어', () => {
  it('같은 검색어는 하나만 남고 맨 앞으로 온다', () => {
    ;['라멘', '국밥', '라멘'].forEach(saveGuestKeyword)
    expect(loadGuestKeywords()).toEqual(['라멘', '국밥'])
  })

  it('11번째를 저장하면 가장 오래된 것이 지워진다', () => {
    for (let n = 1; n <= 11; n += 1) saveGuestKeyword(`검색어${n}`)
    expect(loadGuestKeywords()).toHaveLength(10)
    expect(loadGuestKeywords()).not.toContain('검색어1')
  })

  it('하나씩 또는 전체를 지운다', () => {
    ;['라멘', '국밥', '냉면'].forEach(saveGuestKeyword)
    removeGuestKeyword('국밥')
    expect(loadGuestKeywords()).toEqual(['냉면', '라멘'])
    clearGuestKeywords()
    expect(loadGuestKeywords()).toEqual([])
  })

  it('저장된 값이 깨졌거나 저장소를 못 쓰면 빈 목록이다', () => {
    saved['bite:recent-searches'] = '{깨짐'
    expect(loadGuestKeywords()).toEqual([])
    vi.stubGlobal('localStorage', undefined)
    expect(() => saveGuestKeyword('라멘')).not.toThrow()
    expect(loadGuestKeywords()).toEqual([])
  })
})

describe('비회원 최근 본 가게', () => {
  it('다시 본 가게는 앞으로 오고 최대 20개다', () => {
    for (let id = 1; id <= 21; id += 1) saveGuestStore({ storeId: id, name: `가게${id}`, closed: false })
    saveGuestStore({ storeId: 5, name: '가게5', closed: true })
    const stores = loadGuestStores()
    expect(stores).toHaveLength(20)
    expect(stores[0]).toEqual({ storeId: 5, name: '가게5', closed: true })
    expect(stores.filter((store) => store.storeId === 5)).toHaveLength(1)
  })
})
