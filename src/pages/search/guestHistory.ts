// FUNC-STORE-016 비회원의 최근 검색어·최근 본 가게. 서버 대신 localStorage에 둔다. 로그인해도 서버로 옮기지 않는다.
export const MAX_KEYWORDS = 10
export const MAX_STORES = 20

const KEYWORD_KEY = 'bite:recent-searches'
const STORE_KEY = 'bite:recent-stores'

export interface GuestStore {
  storeId: number
  name: string
  closed: boolean
}

/** 새 항목을 맨 앞에 둔다. 같은 항목은 하나만 남기고 최대 max개다. */
export function pushFront<T>(items: T[], item: T, keyOf: (item: T) => unknown, max: number): T[] {
  return [item, ...items.filter((other) => keyOf(other) !== keyOf(item))].slice(0, max)
}

// 저장소를 못 쓰거나 값이 깨져 있으면 기록 없이 동작한다.
function read<T>(key: string, isItem: (value: unknown) => value is T): T[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(value) ? value.filter(isItem) : []
  } catch {
    return []
  }
}

function write(key: string, items: unknown[]) {
  try {
    localStorage.setItem(key, JSON.stringify(items))
  } catch {
    // 기록은 없어도 검색은 된다
  }
}

const isKeyword = (value: unknown): value is string => typeof value === 'string' && value !== ''

function isStore(value: unknown): value is GuestStore {
  const store = value as Partial<GuestStore> | null
  return typeof store?.storeId === 'number' && typeof store.name === 'string'
}

export const loadGuestKeywords = () => read(KEYWORD_KEY, isKeyword)

export function saveGuestKeyword(keyword: string) {
  write(
    KEYWORD_KEY,
    pushFront(loadGuestKeywords(), keyword, (item) => item, MAX_KEYWORDS),
  )
}

export function removeGuestKeyword(keyword: string) {
  write(
    KEYWORD_KEY,
    loadGuestKeywords().filter((item) => item !== keyword),
  )
}

export const clearGuestKeywords = () => write(KEYWORD_KEY, [])

export const loadGuestStores = () => read(STORE_KEY, isStore)

export function saveGuestStore(store: GuestStore) {
  write(
    STORE_KEY,
    pushFront(loadGuestStores(), store, (item) => item.storeId, MAX_STORES),
  )
}
