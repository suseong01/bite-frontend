// FUNC-REVIEW-001, FUNC-REVIEW-002 리뷰 입력 규칙. 서버가 다시 검증하고, 여기서는 보내기 전에 미리 알려 주기만 한다.
export const RATING_MIN = 1
export const RATING_MAX = 5
export const CONTENT_MAX = 1000
export const MENU_MAX = 10
export const MENU_LENGTH_MAX = 50
export const PHOTO_MAX = 10
const PHOTO_BYTES_MAX = 10 * 1024 * 1024
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const PHOTO_ACCEPT = PHOTO_TYPES.join(',')

/** 0.1 단위로 맞추고 1.0~5.0 안으로 넣는다 */
export function clampRating(value: number): number {
  return Math.min(RATING_MAX, Math.max(RATING_MIN, Math.round(value * 10) / 10))
}

/** 직접 입력한 글자가 그대로 쓸 수 있는 별점이면 숫자로, 아니면 null */
export function parseRating(text: string): number | null {
  const value = Number(text)
  return text.trim() !== '' && clampRating(value) === value ? value : null
}

export function isContentValid(content: string): boolean {
  const { length } = content.trim()
  return length >= 1 && length <= CONTENT_MAX
}

/** 메뉴를 더한 목록. 빈 값·중복·개수 초과면 그대로 돌려준다 */
export function addMenu(menus: string[], text: string): string[] {
  const menu = text.trim().slice(0, MENU_LENGTH_MAX)
  return !menu || menus.includes(menu) || menus.length >= MENU_MAX ? menus : [...menus, menu]
}

/** 올릴 수 없는 파일이 있으면 안내 문구. room은 더 올릴 수 있는 장수 */
export function photoFilesError(files: Pick<File, 'size' | 'type'>[], room: number): string {
  if (files.length > room) return `사진은 리뷰당 최대 ${PHOTO_MAX}장까지 올릴 수 있습니다.`
  if (files.some(({ type }) => !PHOTO_TYPES.includes(type))) return 'jpg, png, webp 사진만 올릴 수 있습니다.'
  if (files.some(({ size }) => size > PHOTO_BYTES_MAX)) return '사진은 한 장에 10MB까지 올릴 수 있습니다.'
  return ''
}
