// FUNC-STORE-008 한국관광공사(TourAPI) 사진의 출처 표기 판단
import type { StoreCard } from '@/shared/types'

/** 화면에 보이는 가게 중 한국관광공사 사진이 하나라도 있는지 */
export function hasTourPhoto(stores: Pick<StoreCard, 'thumbnailSource'>[]): boolean {
  return stores.some((store) => store.thumbnailSource === 'TOUR_API')
}
