// FUNC-AWARD-003 가게의 BITE 100 선정 중 화면에 보여 줄 항목. BITE 100 화면(FUNC-AWARD-002)에 명단이 있는 선정만 쓴다.
import type { StoreBadges, StoreCard } from '@/shared/types'

import { isSidoName, shortRegionName } from './regionName'

type Bite100 = StoreBadges['bite100'][number]

const COUNTRY_NAME = '전국'
const OVERALL_NAME = '전체'

/**
 * 전국 × 특화 카테고리와 시도 × 전체만 남긴다. 구 단위, 서울·라멘 같은 조합, 전국·전체, 기본 카테고리는 뺀다.
 * categoryName은 가게의 기본 카테고리다.
 */
export function visibleBite100(bite100: Bite100[], categoryName: string): Bite100[] {
  return bite100.filter((award) =>
    award.categoryName === OVERALL_NAME
      ? isSidoName(award.regionName)
      : award.regionName === COUNTRY_NAME && award.categoryName !== categoryName,
  )
}

/** 카드에 붙일 하나. 특화 카테고리를 먼저 쓰고 없으면 지역(전체) 선정을 쓴다. */
export function pickBite100(store: Pick<StoreCard, 'badges' | 'categoryName'>): Bite100 | null {
  const awards = visibleBite100(store.badges.bite100, store.categoryName)
  return awards.find((award) => award.categoryName !== OVERALL_NAME) ?? awards[0] ?? null
}

function toBadge(award: Bite100) {
  const overall = award.categoryName === OVERALL_NAME
  return { label: overall ? shortRegionName(award.regionName) : award.categoryName, year: award.year, dark: overall }
}

/** 원형 뱃지(AwardBadge)에 넘길 값 */
export function bite100Badge(store: Pick<StoreCard, 'badges' | 'categoryName'>) {
  const award = pickBite100(store)
  return award && toBadge(award)
}

/** 받은 뱃지 전부 (랭킹 뱃지의 작은 창) */
export function bite100Badges(store: Pick<StoreCard, 'badges' | 'categoryName'>) {
  return visibleBite100(store.badges.bite100, store.categoryName).map(toBadge)
}

/** 가게 상세의 가로형 뱃지(AwardLabel)에 넘길 값. 어느 명단인지 알 수 있게 지역도 이름에 넣는다. */
export function bite100Labels(store: Pick<StoreCard, 'badges' | 'categoryName'>) {
  return visibleBite100(store.badges.bite100, store.categoryName).map((award) => {
    const overall = award.categoryName === OVERALL_NAME
    const region = shortRegionName(award.regionName)
    const scope = overall ? region : `${region} ${award.categoryName}`
    const streak = award.consecutiveYears >= 2 ? ` · ${award.consecutiveYears}년 연속` : ''
    return { label: award.categoryName, name: `${scope}${streak}`, year: award.year, dark: overall }
  })
}
