// 서버 시각은 ISO 8601 +09:00이다 (docs/apis/conventions.md "ID·시각 형식").
// 한국 시간 그대로 보여 주려고 Date로 바꾸지 않고 문자열을 잘라 쓴다 (브라우저 시간대의 영향을 받지 않는다).

/** "2026-11-28T16:10:02+09:00" 또는 "2026-11-28" → "2026.11.28" */
export function formatDate(value: string): string {
  return value.slice(0, 10).replaceAll('-', '.')
}

// FUNC-STORE-008 평점 계산 시각. "2026-12-10T04:12:00+09:00" → "12월 10일 04:12 기준"
export function formatCalculatedAt(value: string): string {
  const month = Number(value.slice(5, 7))
  const day = Number(value.slice(8, 10))
  return `${month}월 ${day}일 ${value.slice(11, 16)} 기준`
}
