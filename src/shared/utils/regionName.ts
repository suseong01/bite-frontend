// 와이어프레임의 지역 탭은 "서울", "부산", "경기"처럼 짧은 이름이다. API 이름(서울특별시 등)을 화면용으로 줄인다.
const PROVINCE: Record<string, string> = {
  충청북도: '충북',
  충청남도: '충남',
  전북특별자치도: '전북',
  전라북도: '전북',
  전라남도: '전남',
  경상북도: '경북',
  경상남도: '경남',
}

export function shortRegionName(name: string): string {
  if (PROVINCE[name]) return PROVINCE[name]
  return name.replace(/(특별자치시|특별자치도|특별시|광역시|도)$/, '') || name
}

// API-COMMON-002는 가나다순이지만 화면은 큰 도시순으로 보여 준다. 광역시 먼저, 도는 뒤 (FUNC-COMMON-003).
const CITY_SIZE_ORDER = '서울 부산 인천 대구 대전 광주 울산 세종 경기 경남 경북 충남 전남 전북 충북 강원 제주'.split(
  ' ',
)

function cityRank(name: string): number {
  const rank = CITY_SIZE_ORDER.indexOf(shortRegionName(name))
  return rank === -1 ? CITY_SIZE_ORDER.length : rank
}

/** "서울특별시"처럼 시도 이름인지. 전국과 구·시·군은 아니다 */
export function isSidoName(name: string): boolean {
  return cityRank(name) < CITY_SIZE_ORDER.length
}

/** 시도 목록을 큰 도시순으로 정렬한 새 배열. 목록에 없는 이름은 받은 순서대로 뒤에 둔다. */
export function sortByCitySize<T>(items: readonly T[], nameOf: (item: T) => string): T[] {
  return [...items].sort((a, b) => cityRank(nameOf(a)) - cityRank(nameOf(b)))
}

// FUNC-COMMON-004 가게 카드의 위치 표시. 전국 화면은 "서울 홍대", "부산 전포", 지역을 고른 화면은 동네 이름만.
// regionName은 서울이면 구 이름, 그 외는 시도 이름이다 (docs/apis/conventions.md storeCard).
export function storeAreaLabel(regionName: string, areaName: string | null, nationwide: boolean): string {
  if (!areaName) return regionName
  if (!nationwide) return areaName
  const sido = regionName.endsWith('구') ? '서울' : shortRegionName(regionName)
  return `${sido} ${areaName}`
}
