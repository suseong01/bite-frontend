// 공통 내비게이션 메뉴 정의. 디자인 기준: docs/design/README.md "공통 내비게이션"
// 이동: 홈(S01) · 랭킹(S05) · 리뷰(S13) · 저장(미정) · MY(S09). 화면이 생기기 전까지는 임시 화면으로 연결한다.

export interface NavItem {
  label: string
  to: string
  /** 활성 표시를 같이 켜는 경로. 예: 검색(S02)과 검색 결과(S03)는 홈 메뉴를 활성으로 둔다(와이어프레임 기준) */
  alsoActiveOn?: string[]
  /** 24x24 viewBox의 SVG path `d` 값들 */
  iconPaths: string[]
}

export const navItems: NavItem[] = [
  {
    label: '홈',
    to: '/',
    alsoActiveOn: ['/search', '/explore'],
    iconPaths: ['M3 10.5L12 3l9 7.5', 'M5 9.5V21h5v-6h4v6h5V9.5'],
  },
  {
    label: '랭킹',
    to: '/ranking',
    alsoActiveOn: ['/award'],
    iconPaths: ['M8 21h8M12 17v4', 'M7 4h10v5a5 5 0 0 1-10 0z', 'M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3'],
  },
  {
    label: '리뷰',
    to: '/reviews',
    iconPaths: ['M4 20l1.5-4.5L16 5l3 3L8.5 18.5z', 'M14 7l3 3'],
  },
  {
    label: '저장',
    to: '/saved',
    iconPaths: ['M6 3h12v18l-6-4.5L6 21z'],
  },
  {
    label: 'MY',
    to: '/my',
    iconPaths: ['M8 8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0', 'M4 21a8 8 0 0 1 16 0'],
  },
]

function matches(base: string, path: string): boolean {
  if (base === '/') return path === '/'
  return path === base || path.startsWith(`${base}/`)
}

/** 현재 경로에서 이 메뉴를 활성으로 보여 줄지 판단한다. */
export function isNavActive(item: NavItem, currentPath: string): boolean {
  return matches(item.to, currentPath) || (item.alsoActiveOn ?? []).some((base) => matches(base, currentPath))
}
