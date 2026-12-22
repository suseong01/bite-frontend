import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

interface FakeScript {
  src: string
  onload?: () => void
  onerror?: () => void
  remove: () => void
}

let scripts: FakeScript[]
const maps = { load: (callback: () => void) => callback() }

// 로더는 결과를 모듈에 기억하므로 테스트마다 새로 불러온다.
async function freshLoader() {
  vi.resetModules()
  return (await import('./kakaoMap')).loadKakaoMap
}

beforeEach(() => {
  scripts = []
  vi.stubGlobal('window', { kakao: { maps } })
  vi.stubGlobal('document', {
    createElement: () => ({ src: '', remove: vi.fn() }),
    head: { appendChild: (script: FakeScript) => scripts.push(script) },
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('loadKakaoMap', () => {
  it('키가 없으면 스크립트를 넣지 않고 실패한다', async () => {
    const load = await freshLoader()
    await expect(load('')).rejects.toThrow('VITE_KAKAO_MAP_JS_KEY')
    expect(scripts).toHaveLength(0)
  })

  it('여러 번 불러도 스크립트는 한 번만 넣는다', async () => {
    const load = await freshLoader()
    const first = load('key')
    const second = load('key')
    scripts[0]?.onload?.()

    await expect(first).resolves.toBe(maps)
    await expect(second).resolves.toBe(maps)
    expect(scripts).toHaveLength(1)
    expect(scripts[0]?.src).toContain('appkey=key&autoload=false')
  })

  it('실패하면 스크립트를 지우고 다음 호출에서 다시 시도한다', async () => {
    const load = await freshLoader()
    const first = load('key')
    scripts[0]?.onerror?.()
    await expect(first).rejects.toThrow()
    expect(scripts[0]?.remove).toHaveBeenCalled()

    const second = load('key')
    scripts[1]?.onload?.()
    await expect(second).resolves.toBe(maps)
  })

  it('응답이 없으면 시간 초과로 실패한다', async () => {
    vi.useFakeTimers()
    const load = await freshLoader()
    const result = expect(load('key')).rejects.toThrow()
    await vi.advanceTimersByTimeAsync(10_000)
    await result
  })
})
