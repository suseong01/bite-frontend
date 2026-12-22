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

// FUNC-COMMON-004 가게 카드의 위치 표시. 전국 화면은 "서울 홍대", "부산 전포", 지역을 고른 화면은 동네 이름만.
// regionName은 서울이면 구 이름, 그 외는 시도 이름이다 (docs/apis/conventions.md storeCard).
export function storeAreaLabel(regionName: string, areaName: string | null, nationwide: boolean): string {
  if (!areaName) return regionName
  if (!nationwide) return areaName
  const sido = regionName.endsWith('구') ? '서울' : shortRegionName(regionName)
  return `${sido} ${areaName}`
}
