// BITE 100 뱃지 안의 선 그림(28×28 좌표). 특화 카테고리 이름은 FUNC-COMMON-002 허용표를 따른다.
const BOWL = 'M4 12h20a10 9 0 0 1-6 8.6V23h-8v-2.4A10 9 0 0 1 4 12z'

const SPECIALTY_ICON: Record<string, string> = {
  라멘: `${BOWL}M8 12c0-4 4-4 4 0M12 12c0-4 4-4 4 0M17 11 25 3M14.5 8.5 22 1.5`,
  냉면: `${BOWL}M7 12c0-5 14-5 14 0M10 12c0-2.5 8-2.5 8 0M14 8V3.5M11.5 5h5`,
  국밥: 'M3 12h22M5 12l1.5 9.5h15L23 12M1.5 14.5H5M23 14.5h3.5M10 8.5c-2-2 2-3 0-5.5M14 8.5c-2-2 2-3 0-5.5M18 8.5c-2-2 2-3 0-5.5',
  오마카세:
    'M3 12c1-6 8-7 13-6 4 .8 8 3 9 7-5-2-14-2-22 1zM5 13.5V18a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-5M10 6.5l2 5M15.5 6l2 5.5',
  돈카츠: 'M4 15C3 8 9 4 15 5s10 5 9 10-7 7-12 6-7.5-2-8-6zM10 6.5 8.5 20M15 5l-1 16M20 7l-1 13',
  수제버거:
    'M4 11c0-5 5-7 10-7s10 2 10 7zM3 14.5c2 2 3.5 2 5.5 0s3.5-2 5.5 0 3.5 2 5.5 0 3.5-2 5.5 0M4 18.5h20c0 3-2 4-4 4H8c-2 0-4-1-4-4zM10 7.5h.1M15 7h.1M19 8.5h.1',
  '스페셜티 커피':
    'M5 9h15v7a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6zM20 11h2a3 3 0 0 1 0 6h-2.2M10 6c-1.5-1.5 1.5-2.5 0-4M15 6c-1.5-1.5 1.5-2.5 0-4',
}
const REGION_ICON =
  'M14 24s8-7.5 8-13.5a8 8 0 0 0-16 0C6 16.5 14 24 14 24zM11.2 10.5a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0-5.6 0z'
/** 그림이 없는 새 특화 카테고리에 쓰는 포크와 나이프 */
const DEFAULT_ICON = 'M7 4v5a3 3 0 0 0 6 0V4M10 4v20M20 24V4c-3 2-4 5-4 10h4'

// 뱃지 안에서만 줄여 쓰는 이름
const SHORT_LABEL: Record<string, string> = { '스페셜티 커피': '커피' }

export function awardIconPath(label: string, region = false): string {
  return region ? REGION_ICON : (SPECIALTY_ICON[label] ?? DEFAULT_ICON)
}

export function awardShortLabel(label: string): string {
  return SHORT_LABEL[label] ?? label
}
