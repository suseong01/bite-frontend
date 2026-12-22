// FUNC-MYP-011 별점 분포 그래프의 계산
import type { RatingBucket } from '../types/myp'

export const RATING_TICKS = [1, 2, 3, 4, 5]

/** 별점 1.0~5.0의 가로 위치(%) */
export function ratingPosition(rating: number): number {
  return ((rating - 1) / 4) * 100
}

/** 가장 많은 구간을 100%로 한 막대 높이(%). 0개인 구간도 눌러 볼 수 있게 4%는 남긴다 */
export function barHeights(distribution: RatingBucket[]): { bucket: RatingBucket; height: number; top: boolean }[] {
  const max = Math.max(0, ...distribution.map((bucket) => bucket.count))
  return distribution.map((bucket) => ({
    bucket,
    height: max ? Math.max(4, Math.round((bucket.count / max) * 100)) : 4,
    top: max > 0 && bucket.count === max,
  }))
}

/** "1.3점 낮게" 처럼 강조할 부분. diff는 내 평균 − BITE 평균 */
export function diffText(diff: number): string {
  const amount = Math.abs(diff).toFixed(1)
  if (amount === '0.0') return 'BITE 평균과 비슷하게'
  return `${amount}점 ${diff < 0 ? '낮게' : '높게'}`
}

/** `2026-12-10T04:00:00+09:00` → `12월 10일 기준`. 서버가 준 +09:00 날짜를 그대로 쓴다 */
export function calculatedLabel(calculatedAt: string): string {
  const [, month, day] = calculatedAt.slice(0, 10).split('-')
  return `${Number(month)}월 ${Number(day)}일 기준`
}
