// FUNC-REVIEW-011 위치 인증 결과와 거리 계산. 최종 판정은 리뷰 등록 때 서버가 한다.
// 현재 위치가 들어 있어 메모리에만 두고, 저장하거나 주소·로그에 남기지 않는다.
import { shallowRef } from 'vue'

import type { ReviewPhoto } from '@/domains/review'
import type { Position } from '@/shared/utils/geolocation'

export interface Verification {
  /** 현재 위치로 인증했을 때만 있다 */
  location: Position | null
  /** 인증하면서 올린 사진. 리뷰 쓰기 화면에 그대로 이어진다 */
  photos: ReviewPhoto[]
}

const RADIUS_METERS = 500
const EARTH_RADIUS_METERS = 6_371_000 // 백엔드 GeoUtils와 같은 값

/** 두 좌표 사이 거리(m, Haversine) */
export function distanceMeters(a: Position, b: Position): number {
  const rad = (degree: number) => (degree * Math.PI) / 180
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(h))
}

export function isNearStore(meters: number): boolean {
  return meters <= RADIUS_METERS
}

// 가게 상세 → 리뷰 쓰기로 한 번 넘겨주는 값
const handoff = shallowRef<{ storeId: number; verification: Verification } | null>(null)

export function handOver(storeId: number, verification: Verification) {
  handoff.value = { storeId, verification }
}

/** 이 가게의 인증 결과를 꺼내고 비운다. 새로고침했거나 다른 가게면 null */
export function takeOver(storeId: number): Verification | null {
  const current = handoff.value
  handoff.value = null
  return current?.storeId === storeId ? current.verification : null
}
