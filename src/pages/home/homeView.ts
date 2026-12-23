// S01 홈의 순수 로직: 소개 카드 목록, 순위 변동 표시, 리뷰 띠 합치기.
import type { RouteLocationRaw } from 'vue-router'

import type { CategoryNode } from '@/domains/common'

/** 리뷰 띠에 남기는 최대 개수 (FUNC-REVIEW-008) */
export const LIVE_MAX = 50

export type CollectionKey = 'bite100' | 'michelin' | 'blueribbon' | 'new' | 'ramen'

export interface CollectionCard {
  key: CollectionKey
  kicker: string
  title: string
  sub: string
  /** tokens.css의 색 변수 */
  background: string
  /** 밝은 배경이라 어두운 글자를 쓴다 */
  light: boolean
  large?: boolean
  to: RouteLocationRaw
}

export function findSpecialtyId(categories: CategoryNode[], name: string): number | null {
  const found = categories.flatMap((category) => category.children).find((child) => child.name === name)
  return found?.categoryId ?? null
}

// FUNC-STORE-014, FUNC-STORE-015. 순서는 와이어프레임 `메인 · 웹` 소개 카드와 같다.
export function collectionCards(year: number | null, ramenId: number | null): CollectionCard[] {
  const cards: CollectionCard[] = [
    {
      key: 'bite100',
      kicker: 'BITE 선정',
      title: 'BITE 100',
      sub: year === null ? '' : `${year} 선정 가게 보기`,
      background: 'var(--color-brand)',
      light: false,
      large: true,
      to: { name: 'award' },
    },
    {
      key: 'michelin',
      kicker: '수상 가게',
      title: '미슐랭 가이드',
      sub: '스타 · 빕구르망 선정 가게',
      background: 'var(--color-badge-michelin)',
      light: false,
      to: { name: 'explore', query: { award: 'MICHELIN' } },
    },
    {
      key: 'blueribbon',
      kicker: '수상 가게',
      title: '블루리본',
      sub: '리본 받은 가게',
      background: 'var(--color-badge-blueribbon)',
      light: false,
      to: { name: 'explore', query: { award: 'BLUE_RIBBON' } },
    },
    {
      key: 'new',
      kicker: 'NEW',
      title: '신상 오픈',
      sub: '',
      background: 'var(--color-card-new)',
      light: true,
      to: { name: 'explore', query: { sort: 'createdAt,desc' } },
    },
  ]
  if (ramenId !== null) {
    cards.push({
      key: 'ramen',
      kicker: '특화 카테고리',
      title: '라멘',
      sub: '라멘 Top 10 · 이번 주 순위',
      background: 'var(--color-text)',
      light: false,
      to: { name: 'explore', query: { specialtyId: ramenId } },
    })
  }
  return cards
}

export interface Move {
  text: string
  kind: 'new' | 'up' | 'down'
}

/** 변동이 없거나 비교할 순위가 없으면 null */
export function moveOf(item: { isNew: boolean; rankChange: number | null }): Move | null {
  if (item.isNew) return { text: 'NEW', kind: 'new' }
  if (!item.rankChange) return null
  return item.rankChange > 0
    ? { text: `▲ ${item.rankChange}`, kind: 'up' }
    : { text: `▼ ${-item.rankChange}`, kind: 'down' }
}

/** 새로 받은 리뷰를 앞에 붙인다. 같은 리뷰는 한 번만 남기고 최대 LIVE_MAX개다. */
export function mergeLive<T extends { reviewId: number }>(current: T[], incoming: T[]): T[] {
  const fresh = new Set(incoming.map((review) => review.reviewId))
  return [...incoming, ...current.filter((review) => !fresh.has(review.reviewId))].slice(0, LIVE_MAX)
}

export function scoreText(score: number | null): string {
  return score === null ? '-' : score.toFixed(2)
}
