import { describe, expect, it, vi } from 'vitest'

import { ApiError } from '@/shared/api'

import { useListMembers, type ListMembersDeps } from './listMembers'

function setup(overrides: Partial<ListMembersDeps> = {}) {
  const deps: ListMembersDeps = {
    fetchIds: vi.fn().mockResolvedValue([1]),
    add: vi.fn().mockResolvedValue(null),
    remove: vi.fn().mockResolvedValue(null),
    ...overrides,
  }
  return { deps, list: useListMembers(deps) }
}

describe('useListMembers', () => {
  it('담기지 않은 가게는 담고 담긴 가게는 뺀다', async () => {
    const { deps, list } = setup()
    await list.load()
    expect(list.changed.value).toBe(false)
    await list.toggle(2)
    await list.toggle(1)
    expect(deps.add).toHaveBeenCalledWith(2)
    expect(deps.remove).toHaveBeenCalledWith(1)
    expect([...list.members.value!]).toEqual([2])
    expect(list.changed.value).toBe(true)
  })

  it('담긴 가게를 모르는 동안과 처리 중인 가게는 다시 보내지 않는다', async () => {
    let finish = () => {}
    const add = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)))
    const { list } = setup({ add })
    await list.toggle(2)
    expect(add).not.toHaveBeenCalled()

    await list.load()
    const first = list.toggle(2)
    await list.toggle(2)
    expect(add).toHaveBeenCalledTimes(1)
    finish()
    await first
    expect(list.busy.value.size).toBe(0)
  })

  it('실패하면 그대로 두고 이유를 알리며, 지워진 목록은 lost로 나눈다', async () => {
    const add = vi.fn().mockRejectedValueOnce(new ApiError('WISH_NOT_FOUND', '저장하지 않은 가게입니다.'))
    const { list } = setup({ add })
    await list.load()
    await list.toggle(2)
    expect(list.error.value).toBe('저장하지 않은 가게입니다.')
    expect([...list.members.value!]).toEqual([1])

    add.mockRejectedValueOnce(new ApiError('WISH_LIST_NOT_FOUND', ''))
    await list.toggle(2)
    expect(list.lost.value).toBe(true)
  })
})
