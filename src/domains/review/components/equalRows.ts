// 리뷰 카드 격자에서 같은 줄 카드의 글·사진 시작 위치와 카드 높이를 맞추는 디렉티브 (v-equal-rows).
// 먹은 메뉴가 없거나 글이 짧은 카드는 그만큼 자리를 비운다. 한 줄에 카드가 하나면(모바일) 비우지 않는다.
// "더보기"로 펼친 만큼은 빼고 맞춰서, 펼친 카드만 늘어나고 옆 카드는 그대로 있다.
// 격자는 align-items: start여야 카드의 원래 높이를 잴 수 있다.
import type { ObjectDirective } from 'vue'

/** ReviewText가 접혔을 때의 줄 수 */
const COLLAPSED_LINES = 3

/** 펼친 글이 접혔을 때보다 더 차지하는 높이 */
function expandedExtra(card: HTMLElement): number {
  const text = card.querySelector<HTMLElement>('.review-text--expanded .review-text__content')
  if (!text) return 0
  return Math.max(0, text.offsetHeight - parseFloat(getComputedStyle(text).lineHeight) * COLLAPSED_LINES)
}

/** 카드 위쪽에서 part까지의 거리. 글 아래에 있으면 글을 펼친 만큼은 뺀다 */
function topIn(card: HTMLElement, part: HTMLElement): number {
  const text = card.querySelector('.review-text')
  const top = part.getBoundingClientRect().top
  const belowText = text !== null && text !== part && top >= text.getBoundingClientRect().bottom
  return top - card.getBoundingClientRect().top - (belowText ? expandedExtra(card) : 0)
}

/** 같은 줄에서 selector가 가장 아래에서 시작하는 카드에 나머지를 맞춘다 */
function alignTops(rows: HTMLElement[][], selector: string) {
  const moves = rows.flatMap((row) => {
    const parts = row.flatMap((card) => {
      const part = card.querySelector<HTMLElement>(selector)
      return part ? [{ part, top: topIn(card, part) }] : []
    })
    const lowest = Math.max(...parts.map(({ top }) => top))
    return parts.map(({ part, top }) => ({ part, gap: lowest - top }))
  })
  moves.forEach(({ part, gap }) => (part.style.marginTop = gap > 0 ? `${gap}px` : ''))
}

function equalize(grid: HTMLElement) {
  const cards = [...grid.children] as HTMLElement[]
  cards.forEach((card) => (card.style.minHeight = ''))
  grid.querySelectorAll<HTMLElement>('.review-text, .review-photos').forEach((part) => (part.style.marginTop = ''))

  const byTop = new Map<number, HTMLElement[]>()
  cards.forEach((card) => byTop.set(card.offsetTop, [...(byTop.get(card.offsetTop) ?? []), card]))
  const rows = [...byTop.values()].filter((row) => row.length > 1)

  // 글을 내리면 사진도 내려가므로 순서대로 맞춘다
  alignTops(rows, '.review-text')
  alignTops(rows, '.review-photos')
  const heights = rows.map((row) =>
    Math.max(...row.map((card) => card.getBoundingClientRect().height - expandedExtra(card))),
  )
  rows.forEach((row, i) => row.forEach((card) => (card.style.minHeight = `${heights[i]}px`)))
}

const observers = new WeakMap<HTMLElement, ResizeObserver>()

export const vEqualRows: ObjectDirective<HTMLElement> = {
  // 폭이 바뀌거나, 카드가 늘거나, 글을 펼치고 접으면 격자 크기가 바뀐다
  mounted(grid) {
    const observer = new ResizeObserver(() => equalize(grid))
    observer.observe(grid)
    observers.set(grid, observer)
  },
  updated: equalize,
  beforeUnmount(grid) {
    observers.get(grid)?.disconnect()
  },
}
