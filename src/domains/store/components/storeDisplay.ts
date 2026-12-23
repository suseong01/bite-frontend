// FUNC-STORE-008 가게 상세의 표시 문구. 화면에서 쓰는 값 변환만 하고 업무 판단은 하지 않는다.
import type { StoreBadges } from '@/shared/types'
import { formatCalculatedAt, formatDate } from '@/shared/utils/date'
import { shortRegionName, storeAreaLabel } from '@/shared/utils/regionName'

import type { StoreDetailResponse } from '../types/store'

export interface BadgeLabel {
  key: string
  text: string
  tone: 'ranking' | 'bite100' | 'michelin' | 'blueribbon'
}

export interface InfoRow {
  label: string
  value: string
}

const MICHELIN_GRADE: Record<string, string> = { '1': '1스타', '2': '2스타', '3': '3스타', BIB: '빕 구르망' }

// FUNC-RANKING-004 "{regionName} {categoryName} {rank}위", 전국·전체는 "전국 {rank}위". 시도는 "서울"처럼 짧게 쓴다
function rankingText(ranking: NonNullable<StoreBadges['ranking']>): string {
  const scope = [shortRegionName(ranking.regionName), ranking.categoryName === '전체' ? '' : ranking.categoryName]
  return `${scope.filter(Boolean).join(' ')} ${ranking.rank}위`
}

function awardText({ awardType, grade, awardYear }: StoreBadges['awards'][number]): string {
  if (awardType === 'MICHELIN') {
    const label = grade ? (MICHELIN_GRADE[grade] ?? '선정') : '선정'
    return `미쉐린 ${label} · ${awardYear}`
  }
  return `블루리본${grade ? ` ${grade}개` : ''} · ${awardYear}`
}

// FUNC-RANKING-004, FUNC-AWARD-003 배지. 받은 BITE 100 항목을 모두 문구로 만든다
export function badgeLabels({ ranking, bite100, awards }: StoreBadges): BadgeLabel[] {
  const labels: BadgeLabel[] = []
  if (ranking) labels.push({ key: 'ranking', text: rankingText(ranking), tone: 'ranking' })
  for (const award of bite100) {
    const streak = award.consecutiveYears >= 2 ? ` · ${award.consecutiveYears}년 연속` : ''
    labels.push({
      key: `bite100-${award.regionName}-${award.categoryName}`,
      text: `BITE 100 · ${shortRegionName(award.regionName)} ${award.categoryName} · ${award.year}${streak}`,
      tone: 'bite100',
    })
  }
  for (const award of awards) {
    labels.push({
      key: `${award.awardType}-${award.awardYear}`,
      text: awardText(award),
      tone: award.awardType === 'MICHELIN' ? 'michelin' : 'blueribbon',
    })
  }
  return labels
}

export function addressOf(store: Pick<StoreDetailResponse, 'roadAddress' | 'jibunAddress'>): string | null {
  return store.roadAddress ?? store.jibunAddress
}

// FUNC-COMMON-004 "서울 홍대", "부산 해운대". 상세의 regionName은 구 이름이라 시도는 주소 첫 단어에서 얻는다.
export function detailAreaLabel(
  store: Pick<StoreDetailResponse, 'regionName' | 'areaName' | 'roadAddress' | 'jibunAddress'>,
): string {
  const sido = addressOf(store)?.split(' ')[0]
  if (!store.areaName || !sido) return storeAreaLabel(store.regionName, store.areaName, false)
  return `${shortRegionName(sido)} ${store.areaName}`
}

/** 가게 이름 아래 줄. "일식 · 라멘 · 서울 홍대" */
export function metaLine(
  store: Pick<
    StoreDetailResponse,
    'categoryName' | 'specialtyName' | 'regionName' | 'areaName' | 'roadAddress' | 'jibunAddress'
  >,
): string {
  return [store.categoryName, store.specialtyName, detailAreaLabel(store)].filter(Boolean).join(' · ')
}

/** 평점은 소수 둘째 자리. 리뷰가 없으면 "-" */
export function scoreText(weightedScore: number | null): string {
  return weightedScore === null ? '-' : weightedScore.toFixed(2)
}

/** 내 주변 목록의 거리. "180m", 1km 이상은 "1.2km" (FUNC-STORE-007) */
export function distanceText(meters: number): string {
  return meters < 1000 ? `${Math.round(meters)}m` : `${(meters / 1000).toFixed(1)}km`
}

const STATUS_TEXT = { OPEN: '영업 중', SUSPENDED: '휴업 중', CLOSED: '폐업' } as const

function statusText({ status, closedAt }: Pick<StoreDetailResponse, 'status' | 'closedAt'>): string {
  const closed = status === 'CLOSED' && closedAt ? ` · ${formatDate(closedAt)}` : ''
  return `${STATUS_TEXT[status]}${closed} (공공데이터 인허가 기준)`
}

/** 정보 탭의 행. 값이 없는 행은 뺀다 */
export function infoRows(store: StoreDetailResponse): InfoRow[] {
  const { categoryName, specialtyName, phone, badges, score } = store
  const rows: [string, string | null][] = [
    ['주소', addressOf(store)],
    ['카테고리', specialtyName ? `${categoryName} (BITE 특화 카테고리: ${specialtyName})` : categoryName],
    ['전화', phone],
    ['영업 상태', statusText(store)],
    ['랭킹', badges.ranking ? rankingText(badges.ranking) : null],
    ['평점 갱신', score.calculatedAt ? formatCalculatedAt(score.calculatedAt) : null],
  ]
  return rows.flatMap(([label, value]) => (value ? [{ label, value }] : []))
}
