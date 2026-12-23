import { describe, expect, it, vi } from 'vitest'
import { shallowRef } from 'vue'

import { useDialogMotion } from './dialogMotion'

function setup() {
  const dialog = { open: true, dataset: {}, getAnimations: () => [], close: vi.fn() }
  const { backdrop } = useDialogMotion(shallowRef(dialog as unknown as HTMLDialogElement))
  const press = (target: unknown) => backdrop.pointerdown({ target } as Event)
  const click = async (target: unknown) => {
    backdrop.click({ target } as Event)
    await new Promise((resolve) => setTimeout(resolve))
  }
  return { dialog, press, click }
}

describe('팝업 바깥 클릭', () => {
  it('바깥을 누르면 닫는다', async () => {
    const { dialog, press, click } = setup()
    press(dialog)
    await click(dialog)
    expect(dialog.close).toHaveBeenCalledOnce()
  })

  it('안에서 누르기 시작해 바깥에서 떼면 닫지 않는다', async () => {
    const { dialog, press, click } = setup()
    press({})
    await click(dialog)
    expect(dialog.close).not.toHaveBeenCalled()
  })

  it('안쪽을 누르면 닫지 않는다', async () => {
    const { dialog, press, click } = setup()
    press({})
    await click({})
    expect(dialog.close).not.toHaveBeenCalled()
  })
})
